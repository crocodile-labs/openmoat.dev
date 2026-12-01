"""Record real terminal sessions of the `openmoat` binary as asciicast v2 files.

Each demo runs in a throwaway HOME under --root, with its own copy of the binary in
~/.cargo/bin, where the shell installer puts it. The root must not be under /tmp or $TMPDIR: `openmoat init` refuses to
set up hooks for a binary in a temp directory, where an agent could replace it. The
recorder writes
two kinds of bytes into a cast, and nothing else:

- the prompt and the command line it types (`$ openmoat demo`), and lines it marks
  as its own narration (`# ...`, dim), at a steady typing speed;
- the bytes the command really printed, read from a pseudo-terminal, at the times
  they arrived. A reply a demo types to a question goes to the program, and what
  the cast shows of it is the program's own echo.

Times are real: the clock runs while the recorder types, waits and reads, so a
cast plays back as long as the recording took. Output is never edited.
`Session.write()` refuses to save a cast that holds the real user's name, home
folder or host name.
"""
import fcntl
import getpass
import json
import os
import pty
import re
import select
import shutil
import signal
import socket
import struct
import subprocess
import tempfile
import termios
import threading
import time

COLS, ROWS = 100, 28
TYPE_DELAY = 0.03  # seconds per typed character
PROMPT = '\x1b[38;5;108m$\x1b[0m '
NOTE = '\x1b[2m'  # narration lines are dim
RESET = '\x1b[0m'

# what must never appear in a published cast
_FORBIDDEN = {s for s in (os.path.expanduser('~'), getpass.getuser(), socket.gethostname()) if s and len(s) > 3}


class Proc:
    """A program in a pseudo-terminal whose output goes into the cast as it arrives."""

    def __init__(self, session, cmd):
        self.s, self.out, self.status = session, '', None
        self.pipe = session.pipe
        if not self.pipe:
            self.pid, self.fd = pty.fork()
            if self.pid == 0:
                os.chdir(session.cwd)
                os.execve('/bin/sh', ['/bin/sh', '-c', cmd], session.env)
            fcntl.ioctl(self.fd, termios.TIOCSWINSZ, struct.pack('HHHH', session.rows, session.cols, 0, 0))
            return
        # No pseudo-terminal (--pipe): the program writes to a pipe, so it sees no
        # terminal and prints no colours. A terminal's driver turns each newline the
        # program writes into a carriage return and a newline (ONLCR); pump() does
        # the same, so the cast plays back as the terminal would have shown it.
        r, w = os.pipe()
        ri, wi = os.pipe()
        self.pid = os.fork()
        if self.pid == 0:
            os.chdir(session.cwd)
            os.dup2(ri, 0)
            os.dup2(w, 1)
            os.dup2(w, 2)
            for fd in (r, w, ri, wi):
                os.close(fd)
            env = dict(session.env, COLUMNS=str(session.cols), LINES=str(session.rows))
            os.execve('/bin/sh', ['/bin/sh', '-c', cmd], env)
        os.close(w)
        os.close(ri)
        self.fd, self.stdin = r, wi

    def pump(self, wait=0.05):
        """Read what the program printed; False once it closed its terminal."""
        r, _, _ = select.select([self.fd], [], [], wait)
        if not r:
            return True
        try:
            data = os.read(self.fd, 65536)
        except OSError:
            data = b''
        if not data:
            return False
        text = data.decode('utf-8', 'replace')
        self.out += text
        self.s._emit(text.replace('\r\n', '\n').replace('\n', '\r\n') if self.pipe else text)
        return True

    def send(self, text):
        if self.pipe:  # no terminal to echo the reply: show what was typed
            for ch in text:
                self.s._emit(ch)
                time.sleep(0.09)
            self.s._emit('\r\n')
            os.write(self.stdin, text.encode() + b'\n')
            return
        for ch in text:
            os.write(self.fd, ch.encode())
            time.sleep(0.09)
        os.write(self.fd, b'\r')

    def finish(self):
        while self.pump(0.1):
            pass
        if self.status is None:
            _, self.status = os.waitpid(self.pid, 0)
        os.close(self.fd)
        if self.pipe:
            os.close(self.stdin)
        return os.waitstatus_to_exitcode(self.status)


class Session:
    """One recording: a throwaway home, a clock and the cast's events."""

    def __init__(self, name, title, binary, root, cols=COLS, rows=ROWS, pipe=False):
        self.name, self.title, self.cols, self.rows, self.pipe = name, title, cols, rows, pipe
        os.makedirs(root, exist_ok=True)
        self.root = tempfile.mkdtemp(prefix='om-', dir=root)
        self.home = os.path.join(self.root, 'home')
        self.project = os.path.join(self.home, 'project')
        for d in (self.home, self.project):
            os.makedirs(d, exist_ok=True)
        # where the shell installer puts it; a command sandbox that denies writing
        # `bin/openmoat` (OpenMoat's own) gets ~/tools instead
        for self.bindir in (os.path.join(self.home, '.cargo', 'bin'), os.path.join(self.home, 'tools')):
            try:
                os.makedirs(self.bindir, exist_ok=True)
                shutil.copy2(binary, os.path.join(self.bindir, 'openmoat'))
                break
            except PermissionError:
                continue
        else:
            raise RuntimeError('could not copy the binary into the throwaway home')
        self.env = {
            'HOME': self.home,
            'PATH': f'{self.bindir}:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
            'TERM': 'xterm-256color',
            'LANG': 'en_US.UTF-8',
            'USER': 'dev',
            'LOGNAME': 'dev',
            'SHELL': '/bin/sh',
            'TMPDIR': os.path.join(self.root, 'tmp'),
            'EDITOR': 'true',
            'GIT_AUTHOR_NAME': 'Dev',
            'GIT_AUTHOR_EMAIL': 'dev@example.com',
            'GIT_COMMITTER_NAME': 'Dev',
            'GIT_COMMITTER_EMAIL': 'dev@example.com',
            'GIT_CONFIG_NOSYSTEM': '1',
        }
        os.makedirs(self.env['TMPDIR'], exist_ok=True)
        self.cwd = self.project
        self.events = []
        self._lock = threading.Lock()
        self._bg = []
        self.start = time.monotonic()

    # --- what the viewer sees -------------------------------------------------

    def _emit(self, data):
        if data:
            with self._lock:
                self.events.append([round(time.monotonic() - self.start, 4), 'o', data])

    def pause(self, seconds):
        self.drain(seconds)

    def drain(self, seconds):
        """Wait, while background programs keep printing into the cast."""
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            if self._bg:
                for p in self._bg:
                    p.pump(0.02)
            else:
                time.sleep(min(0.05, max(0, end - time.monotonic())))

    def _type(self, prefix, text, suffix=''):
        self._emit(prefix)
        for ch in text:
            self.drain(TYPE_DELAY)
            self._emit(ch)
        self._emit(suffix)

    def note(self, text):
        """A narration line, written by the recorder and shown dim with a leading #."""
        self._type(f'{NOTE}# ', text, RESET)
        self._emit('\r\n')
        self.pause(0.7)

    def prompt(self, cmd):
        self._type(PROMPT, cmd)
        self.pause(0.3)
        self._emit('\r\n')

    # --- running things -------------------------------------------------------

    def hidden(self, cmd, stdin=None, check=True):
        """A setup step the cast does not show (making a file, a git commit)."""
        r = subprocess.run(['/bin/sh', '-c', cmd], cwd=self.cwd, env=self.env,
                           input=stdin, capture_output=True, text=True)
        if check and r.returncode != 0:
            raise RuntimeError(f'{self.name}: setup step failed: {cmd}\n{r.stdout}{r.stderr}')
        return r.stdout

    def write_file(self, rel, text):
        path = rel if os.path.isabs(rel) else os.path.join(self.home, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w') as f:
            f.write(text)
        return path

    def run(self, cmd, show=None, respond=None, during=(), timeout=60, until=None, after=1.4):
        """Type `show` (default: cmd) at the prompt and run cmd in a pseudo-terminal.

        respond: called with the program's output since the last answer; when it
        returns a reply (a question was asked), the recorder waits as a person would
        and types it.
        during: (seconds, callable) pairs called while the program runs, for example
        an agent's hook call made by another process while `openmoat watch` is open.
        until: stop the program after this many seconds, as Ctrl-C does.
        Returns the exit code and keeps the program's output in self.last.
        """
        self.prompt(show if show is not None else cmd)
        p = Proc(self, cmd)
        begin = time.monotonic()
        during = sorted(during, key=lambda d: d[0])
        mark = 0
        while True:
            now = time.monotonic() - begin
            if during and now >= during[0][0]:
                during.pop(0)[1]()
                continue
            if until is not None and now >= until:
                os.kill(p.pid, signal.SIGINT)
                until = None
            if now > timeout:
                os.kill(p.pid, signal.SIGKILL)
                raise RuntimeError(f'{self.name}: timed out: {cmd}\n{p.out[-2000:]}')
            for b in self._bg:
                b.pump(0)
            if not p.pump(0.05):
                break
            reply = respond(p.out[mark:]) if respond else None
            if reply is not None:
                mark = len(p.out)
                self.drain(1.2)  # a person reads the question
                p.send(reply)
            done, st = os.waitpid(p.pid, os.WNOHANG)
            if done:
                p.status = st
                break
        code = p.finish()
        self.last = p.out
        self.pause(after)
        return code

    def background(self, cmd, show=None, wait_for=None, timeout=20):
        """Start a program the way `cmd &` would; its output keeps going into the cast."""
        self.prompt((show if show is not None else cmd) + ' &')
        p = Proc(self, cmd)
        self._bg.append(p)
        end = time.monotonic() + timeout
        while wait_for and not re.search(wait_for, p.out):
            if time.monotonic() > end:
                raise RuntimeError(f'{self.name}: {cmd} never printed {wait_for!r}:\n{p.out}')
            p.pump(0.05)
        self.pause(0.8)
        return p

    def stop(self, p):
        os.kill(p.pid, signal.SIGINT)
        self._bg.remove(p)
        p.finish()

    def spawn(self, cmd, stdin=None):
        """A program the cast does not show, run now and waited for (an agent's hook call)."""
        return subprocess.run(['/bin/sh', '-c', cmd], cwd=self.cwd, env=self.env,
                              input=stdin, capture_output=True, text=True)

    # --- saving ---------------------------------------------------------------

    def write(self, out_dir):
        for p in list(self._bg):
            self.stop(p)
        body = ''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in self.events)
        for bad in _FORBIDDEN:
            if bad in body:
                raise RuntimeError(f'{self.name}: the cast holds {bad!r}; not saved')
        header = {'version': 2, 'width': self.cols, 'height': self.rows,
                  'title': self.title, 'env': {'TERM': 'xterm-256color', 'SHELL': '/bin/sh'}}
        os.makedirs(out_dir, exist_ok=True)
        path = os.path.join(out_dir, f'{self.name}.cast')
        with open(path, 'w') as f:
            f.write(json.dumps(header) + '\n' + body)
        return path, round(self.events[-1][0] if self.events else 0, 1)

    def cleanup(self):
        shutil.rmtree(self.root, ignore_errors=True)
