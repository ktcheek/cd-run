#!/usr/bin/env node
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { autocomplete } = require('enquirer');

// ── Directory browser ───────────────────────────────────────────────────

function listSubdirs(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter(e => e.isDirectory() && !e.name.startsWith('.'))
      .map(e => e.name)
      .sort();
  } catch {
    return [];
  }
}

/**
 * Browse directories starting at home. Returns the chosen path.
 * Uses enquirer autocomplete — type to filter, then Enter to confirm.
 */
async function browse(startDir = process.cwd()) {
  let current = startDir;

  while (true) {
    const subdirs = listSubdirs(current);
    const display = current === process.env.HOME ? '~' : current;

    // First choice: confirm current dir.  Second: go up.  Rest: subdirs.
    const choices = [
      { name: '.', message: '→ ' + display },
    ];
    if (current !== path.resolve(path.dirname(current))) {
      choices.push({ name: '..', message: '..' });
    }
    choices.push(...subdirs.map(d => ({ name: d, message: d })));

    try {
      const pick = await autocomplete({
        name: 'dir',
        message: 'Select a working directory (type to filter, up/down, Enter to confirm):',
        choices,
        initial: 0,
      });

      if (pick === '.') return current;         // confirm
      if (pick === '..') { current = path.dirname(current); continue; }
      current = path.join(current, pick);        // drill in
    } catch {
      // Ctrl+C — fall back to where we are now
      return current;
    }
  }
}

// ── Library exports ─────────────────────────────────────────────────────
module.exports = { listSubdirs, browse };

// ── CLI entry point (only runs when invoked directly) ────────────────────
if (require.main === module) {
  const rawArgs = process.argv.slice(2);
  const dashIndex = rawArgs.indexOf('--');
  const command = dashIndex === -1 ? rawArgs : rawArgs.slice(0, dashIndex);
  const extraArgs = dashIndex === -1 ? [] : rawArgs.slice(dashIndex + 1);

  if (command.length === 0) {
    console.error('Usage: cd-run <command> [--] [additional args...]');
    process.exit(1);
  }

  async function main() {
    const dir = await browse();
    console.clear();
    console.log(`Running in: ${dir}\n`);

    const child = spawn(command[0], [...command.slice(1), ...extraArgs], {
      cwd: dir,
      stdio: 'inherit',
      shell: false,
    });

    child.on('close', code => process.exit(code || 0));
  }

  main().catch(err => {
    console.error('Fatal:', err.message);
    process.exit(1);
  });
}
