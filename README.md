# cd-run

A minimal CLI that lets you browse to a directory via TUI, then runs whatever command you pass. One job: **pick CWD, run command there.**

Also usable as a library — `require('cd-run')` exports `{ listSubdirs, browse }` for embedding the directory browser in your own tools.

## Install

```bash
git clone <repo-url>
cd cd-run
npm install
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

## As a library

```javascript
const { browse, listSubdirs } = require('cd-run');

// Interactive directory browser (returns chosen path)
const dir = await browse();

// List subdirectories of a path
const dirs = listSubdirs('/some/path');
```

Or install via npm from GitHub:

```bash
npm install github:ktcheek/cd-run#main
```

## TUI Controls

| Key | Action |
|-----|--------|
| `↑` / `k` | Move cursor up |
| `↓` / `j` | Move cursor down |
| Type    | Filter directory list |
| `Enter` | Select directory and run command |
| `h` / `←` | Go up one directory level |
| `l` / `→` | Enter highlighted directory |
| `q` / `Ctrl+C` | Cancel (exit 0) |

## Why

Current shells have no interactive "browse → confirm → execute." You either type the full path or `cd` first. This tool fills that gap without becoming a file manager.

## Design

- **Single file** — `cd-run.js` exports functions AND runs as CLI (main guard pattern)
- **One dependency** — enquirer for the TUI autocomplete widget
- **No config** — whatever you type on the command line is what runs
- **Starts at `~`** — home directory as the broadest starting point
