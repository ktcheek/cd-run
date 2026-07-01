'use strict';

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

module.exports = { listSubdirs, browse };
