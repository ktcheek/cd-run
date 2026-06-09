#!/usr/bin/env node
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ── Args ────────────────────────────────────────────────────────────────
const rawArgs = process.argv.slice(2);
const cmdIndex = rawArgs.indexOf('--');
const command = cmdIndex === -1 ? rawArgs : rawArgs.slice(0, cmdIndex);
const extraArgs = cmdIndex === -1 ? [] : rawArgs.slice(cmdIndex + 1);

if (command.length === 0) {
  console.error('Usage: cd-run <command> [--] [additional args...]');
  process.exit(1);
}

if (!process.stdin.isTTY) {
  console.error('cd-run requires a terminal (TTY).');
  process.exit(1);
}

// ── State ───────────────────────────────────────────────────────────────
let currentDir = path.resolve(process.env.HOME || '/');
let items = [];        // selectable entries: ['→ .', '..', subdir1, ...]
let cursor = 0;

// ── Helpers ─────────────────────────────────────────────────────────────
function homeShort(p) {
  const home = process.env.HOME || '/';
  return p.startsWith(home) ? p.replace(home, '~') : p;
}

function buildItems(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const subdirs = entries
      .filter(e => e.isDirectory())
      .map(e => e.name)
      .sort((a, b) => a.localeCompare(b));
    // First item is the current dir itself (press Enter here to confirm).
    // Second item is '..' to go up.
    const isRoot = dir === path.resolve(path.dirname(dir));
    return isRoot ? ['→ .', ...subdirs] : ['→ .', '..', ...subdirs];
  } catch {
    return ['→ .'];
  }
}

function render() {
  items = buildItems(currentDir);

  process.stdout.write('\x1b[H\x1b[2J\x1b[?7l');

  console.log(`\n cd-run — choose a directory`);
  console.log(` ${homeShort(currentDir)}\n`);

  if (items.length === 0) {
    console.log('   (empty)\n');
    process.stdout.write('\x1b[?7h');
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const marker = i === cursor ? '\x1b[7m' : '  ';
    const reset = i === cursor ? '\x1b[m' : '';
    process.stdout.write(`  ${marker} ${items[i]}${reset}\n`);
  }

  console.log('\n Press Enter to select, q to cancel\n');
  process.stdout.write('\x1b[?7h');
}

// ── Key handler ─────────────────────────────────────────────────────────
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');

process.stdin.on('data', key => {
  // Ctrl+C or q — cancel
  if (key === '' || key === 'q') {
    process.stdout.write('\x1b[2J\x1b[H\n');
    process.exit(0);
  }

  // Up arrow or k
  if (key === '[A' || key === 'k') {
    cursor = cursor > 0 ? cursor - 1 : items.length - 1;
    render();
  }

  // Down arrow or j
  if (key === '[B' || key === 'j') {
    cursor = cursor < items.length - 1 ? cursor + 1 : 0;
    render();
  }

  // Enter — confirm or navigate
  if (key === '\r') {
    const chosen = items[cursor];

    if (chosen === '→ .') {
      // Confirm: run command in current directory
      spawnCommand(currentDir);
    } else if (chosen === '..') {
      const parent = path.dirname(currentDir);
      if (parent !== currentDir) {
        currentDir = parent;
        cursor = 0;
        render();
      }
    } else {
      // Drill into subdirectory
      currentDir = path.resolve(currentDir, chosen);
      cursor = 0;
      render();
    }
  }
});

// ── Spawn command ───────────────────────────────────────────────────────
function spawnCommand(cwd) {
  process.stdout.write('\x1b[2J\x1b[H\n');
  console.log(`Running in: ${cwd}\n`);

  const child = spawn(command[0], [...command.slice(1), ...extraArgs], {
    cwd,
    stdio: 'inherit',
    shell: true,
  });

  child.on('close', code => process.exit(code || 0));
}

// ── Start ───────────────────────────────────────────────────────────────
render();
