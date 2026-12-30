#!/usr/bin/env node
// Applies the changes of hooks.mjs to the Frappe framework while the image is built.
// Stops without changing anything when a place to change is missing, which can happen after a framework update.

import fs from 'node:fs';
import path from 'node:path';
import hooks from './hooks.mjs';

const args = process.argv.slice(2);
const apps = args.find((arg) => !arg.startsWith('--'));
const checkOnly = args.includes('--check');

if (!apps || !fs.existsSync(path.join(apps, 'frappe'))) {
  console.error('usage: node apply.mjs <bench apps folder> [--check]');
  process.exit(2);
}

const errors = [];
const files = new Map();
let applied = 0;

for (const hook of hooks) {
  for (const name of [hook.file].flat()) {
    const file = path.join(apps, name);
    if (!files.has(file)) {
      if (!fs.existsSync(file)) {
        errors.push(`${name} does not exist`);
        continue;
      }
      files.set(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
    }
    const text = files.get(file);
    const label = hook.pattern ? String(hook.pattern) : JSON.stringify(hook.find);
    const found = hook.pattern ? (text.match(hook.pattern) || []).length : text.split(hook.find).length - 1;
    if (!found) {
      errors.push(`not found in ${name}: ${label.slice(0, 160)}`);
      continue;
    }
    if (found > 1 && !hook.pattern && !hook.all) {
      errors.push(`found ${found} times in ${name}: ${label.slice(0, 160)}`);
      continue;
    }
    files.set(file, hook.pattern ? text.replace(hook.pattern, hook.replace) : text.split(hook.find).join(hook.replace));
    applied++;
  }
}

if (errors.length) {
  for (const error of errors) console.error(`[afintrix] ${error}`);
  process.exit(1);
}
if (!checkOnly) for (const [file, text] of files) fs.writeFileSync(file, text);
console.log(`[afintrix] ${applied} framework changes ${checkOnly ? 'fit' : 'applied'}`);
