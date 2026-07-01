#!/usr/bin/env node
'use strict';

const { spawn } = require('child_process');
const { browse } = require('../lib/browser');

// ── Args ────────────────────────────────────────────────────────────────
const rawArgs = process.argv.slice(2);
const dashIndex = rawArgs.indexOf('--');
const command = dashIndex === -1 ? rawArgs : rawArgs.slice(0, dashIndex);
const extraArgs = dashIndex === -1 ? [] : rawArgs.slice(dashIndex + 1);

if (command.length === 0) {
  console.error('Usage: cd-run <command> [--] [additional args...]');
  process.exit(1);
}

// ── Spawn ───────────────────────────────────────────────────────────────
async function main() {
  const dir = await browse();
  console.clear();
  console.log(`Running in: ${dir}\n`);

  const child = spawn(command[0], [...command.slice(1), ...extraArgs], {
    cwd: dir,
    stdio: 'inherit',
    shell: true,
  });

  child.on('close', code => process.exit(code || 0));
}

main().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
