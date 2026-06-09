# cd-run — Specification

## One-liner

A minimal CLI that lets you browse to a directory via TUI, then runs whatever command you pass. One job: **pick CWD, run command there.**

## Why

Current shell has no interactive "browse → confirm → execute." You either type the full path or `cd` first. This tool fills that gap without becoming a file manager.

## Usage

```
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

## Behavior

1. **Start** — show TUI directory browser at `~` (home dir)
2. **Browse** — navigate subdirectories with up/down + Enter, `..` to go up
3. **Confirm** — press Enter on the target directory
4. **Run** — spawn `<command> [args]` in that directory, inheriting stdio so the spawned tool takes over the terminal

## Design Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Entry point | Single `.js` file | No build step, no imports beyond `node_modules/` |
| Dependency | `enquirer` (or minimal alternative) | Already proven, battle-tested TUI library. If keeping deps tiny is a goal, consider writing the select loop with raw readline + ANSI — ~40 lines of stdlib only. |
| Platform | Node.js | Cross-platform by default: macOS, Windows, Linux. No compilation step for the sole user. |
| Config | None at launch time | No config file. The command and its args are everything. Keep it stupid simple. |
| CWD default | `~` (home dir) | Broadest starting point. Rarely need to start from `/`. |
| Cancel behavior | `Ctrl+C` — do nothing, exit 0 | Harmless abort. |

## What It Is Not

- **Not a file manager** — no copy/move/delete/preview. Browse and confirm only.
- **Not a launcher registry** — no profiles, no saved commands, no "recent tools." Whatever you type on the command line is what runs.
- **Not platform-specific** — uses Node.js stdlib + minimal deps. Works wherever Node runs (including Windows).

## File Structure

```
cd-run/
├── cd-run.js          # everything — entry point, browser, spawner
├── package.json       # name, dep on enquirer (or none)
└── README.md          # usage examples
```

One file. No `lib/`, no `profiles/`, no abstraction layers. If it grows beyond ~200 lines, reconsider — but for this scope, a single script is the right call.

## Future Considerations (Only When Pain Exists)

- Default CWD starts from current dir instead of `~` → add `--start-here` flag.
- Multiple commands to pick between → stop YAGNI-ing, start building a launcher registry.
- Persist last-used directory → write to `~/.cd-run-last-dir`.
- Shell wrapper / alias for convenience → one-liner in `~/.zshrc` or PowerShell profile.
