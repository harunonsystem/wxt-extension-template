#!/usr/bin/env node
// Replaces template placeholders after "Use this template".
// Usage: node scripts/rename-template.mjs <package-name> [gecko-domain]
// Example: node scripts/rename-template.mjs my-extension example.com
import { readFileSync, writeFileSync } from 'node:fs'

const [name, domain = 'example.com'] = process.argv.slice(2)
if (!name || !/^[a-z0-9-]+$/.test(name)) {
  console.error('usage: node scripts/rename-template.mjs <package-name> [gecko-domain]')
  console.error('  package-name: lowercase letters, digits, hyphens (e.g. my-extension)')
  process.exit(1)
}

const title = name
  .split('-')
  .map((word) => word[0].toUpperCase() + word.slice(1))
  .join(' ')

const replace = (file, pairs) => {
  let content = readFileSync(file, 'utf8')
  for (const [from, to] of pairs) {
    if (!content.includes(from)) {
      console.error(`${file}: pattern not found: ${from}`)
      process.exit(1)
    }
    content = content.replaceAll(from, to)
  }
  writeFileSync(file, content)
  console.log(`updated ${file}`)
}

replace('package.json', [
  ['"name": "wxt-extension-template"', `"name": "${name}"`],
])
replace('wxt.config.ts', [
  ["name: 'WXT Extension Template'", `name: '${title}'`],
  ["id: 'wxt-extension-template@example.com'", `id: '${name}@${domain}'`],
])
replace('README.md', [
  ['# wxt-extension-template', `# ${name}`],
])

console.log('\nRemaining manual steps: see the Rename Checklist in README.md')
