#!/usr/bin/env node
// Replaces template placeholders after "Use this template".
// Usage: node scripts/rename-template.mjs <package-name> [gecko-domain]
// Example: node scripts/rename-template.mjs my-extension example.com
import { readFileSync, writeFileSync } from 'node:fs';

const [name, domain = 'example.com'] = process.argv.slice(2);
if (!name || !/^[a-z0-9-]+$/.test(name) || !/^[a-z0-9.-]+$/.test(domain)) {
  console.error('usage: node scripts/rename-template.mjs <package-name> [gecko-domain]');
  console.error('  package-name: lowercase letters, digits, hyphens (e.g. my-extension)');
  console.error('  gecko-domain: lowercase letters, digits, dots, hyphens (e.g. example.com)');
  process.exit(1);
}

const title = name
  .split('-')
  .map((word) => word[0].toUpperCase() + word.slice(1))
  .join(' ');

const files = [
  ['package.json', [['"name": "wxt-extension-template"', `"name": "${name}"`]]],
  [
    'wxt.config.ts',
    [
      ["name: 'WXT Extension Template'", `name: '${title}'`],
      ["id: 'wxt-extension-template@example.com'", `id: '${name}@${domain}'`],
    ],
  ],
  ['README.md', [['# wxt-extension-template', `# ${name}`]]],
  [
    'src/entrypoints/popup/index.html',
    [
      ['<title>Popup</title>', `<title>${title}</title>`],
      ['<h1>WXT Extension Template</h1>', `<h1>${title}</h1>`],
    ],
  ],
];

const updates = [];
const missing = [];

for (const [file, pairs] of files) {
  let content = readFileSync(file, 'utf8');
  for (const [from, to] of pairs) {
    if (!content.includes(from)) {
      missing.push(`${file}: pattern not found: ${from}`);
      continue;
    }
    content = content.replaceAll(from, to);
  }
  updates.push([file, content]);
}

if (missing.length > 0) {
  for (const error of missing) {
    console.error(error);
  }
  console.error('no files were changed');
  process.exit(1);
}

for (const [file, content] of updates) {
  writeFileSync(file, content);
  console.log(`updated ${file}`);
}

console.log('\nRemaining manual steps: see the Rename Checklist in README.md');
