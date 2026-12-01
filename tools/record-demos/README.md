# Feature demos: real terminal recordings

`record.py` runs each demo's commands with a real `openmoat` binary in a throwaway home
and saves what the terminal showed as an asciicast v2 file, `public/demos/<name>.cast`.
The site's `Demo` component (`src/components/Demo.astro`) plays it back as text, with
play and pause, and prints the run's text under "Text of this demo".

## Record

In your own terminal, not from inside an agent (most demos run `openmoat init` in their
throwaway home, and OpenMoat denies agents `openmoat init`):

```bash
# a release build of the version the site describes
git -C ~/src/openmoat checkout v0.30.0
cargo build --release --manifest-path ~/src/openmoat/Cargo.toml -p openmoat

python3 tools/record-demos/record.py --list            # the demos, in the order to record them
python3 tools/record-demos/record.py \
  --bin ~/src/openmoat/target/release/openmoat \
  --repo ~/src/openmoat \
  --root /Users/Shared/openmoat-demos                  # Linux: /var/tmp/openmoat-demos
python3 tools/record-demos/record.py ... --only init,watch   # some of them
```

- `--root` must not be under `/tmp` or `$TMPDIR`: `openmoat init` refuses to set up hooks
  for a binary in a temp directory. Pick a path without your user name, since some output
  prints full paths; the recorder refuses to save a cast that holds your user name, home
  folder or host name.
- `run`, `secret`, `print-boundary` and `scrub-env` start `openmoat run`, which needs
  macOS 13 or later, or Linux.
- `bench-calls` needs a binary built from main (the next release); the others record
  the release you built.
- Each run prints each demo's length; aim for 20 to 40 seconds.

## What a cast holds

- **The program's real output**, read from a pseudo-terminal, at the times it arrived.
  Nothing is edited afterwards.
- **What the recorder typed**: the prompt and command line (`$ openmoat demo`), replies
  to questions (shown through the program's own echo), and narration lines marked `#`
  and shown dim.
- Where a feature needs an agent, the recorder sends `openmoat guard` the same JSON an
  agent's hook sends, from the agent's fixtures in the OpenMoat repository
  (`crates/openmoat-hosts/src/host/*/fixtures/`), with this home's paths. The demo's
  caption says so.
- Setup steps the cast does not show (writing a file, a git commit, `openmoat init --yes`
  before a demo that needs it) are in each demo's function in `record.py`.

A demo whose cast is missing is left out of its page, and `npm run build` lists it.
