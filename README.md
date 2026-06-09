# cd-run

A minimal CLI that lets you browse to a directory via TUI, then runs whatever command you pass. One job: **pick CWD, run command there.**

## Install

```bash
git clone <repo-url>
cd cd-run
chmod +x cd-run.js
```

## Usage

```bash
node cd-run.js <command> [--] [additional args...]
```

### Examples

```bash
# Pick dir, then ssh into remote machine and run codex
node cd-run.js ssh user@remotemachine -- codex --model opus

# Pick dir, then launch claude locally
node cd-run.js claude --model sonnet

# Pick dir, then run a local script
node cd-run.js ./scripts/deploy.sh --env=prod

# Quick test — pick dir and list its contents
node cd-run.js ls -la
```

## TUI Controls

| Key | Action |
|-----|--------|
| `↑` / `k` | Move cursor up |
| `↓` / `j` | Move cursor down |
| `Enter` | Select directory and run command |
| `h` / `←` | Go up one directory level |
| `l` / `→` | Enter highlighted directory |
| `q` / `Ctrl+C` | Cancel (exit 0) |

## Why

Current shells have no interactive "browse → confirm → execute." You either type the full path or `cd` first. This tool fills that gap without becoming a file manager.

## Design

- **Single file** — no build step, no abstraction layers
- **Zero dependencies** — Node.js stdlib only (readline + ANSI escape codes)
- **No config** — whatever you type on the command line is what runs
- **Starts at `~`** — home directory as the broadest starting point
