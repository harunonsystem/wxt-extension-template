import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = join(repoRoot, 'scripts/rename-template.mjs');
const fixtureDirs = [];

function createFixture() {
  const dir = mkdtempSync(join(tmpdir(), 'wxt-rename-template-'));
  fixtureDirs.push(dir);
  mkdirSync(join(dir, 'src/entrypoints/popup'), { recursive: true });

  for (const file of ['package.json', 'wxt.config.ts', 'README.md']) {
    copyFileSync(join(repoRoot, file), join(dir, file));
  }
  copyFileSync(
    join(repoRoot, 'src/entrypoints/popup/index.html'),
    join(dir, 'src/entrypoints/popup/index.html'),
  );

  return dir;
}

function runRename(cwd, args = ['my-extension', 'example.dev']) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

afterEach(() => {
  while (fixtureDirs.length > 0) {
    rmSync(fixtureDirs.pop(), { recursive: true, force: true });
  }
});

describe('rename-template', () => {
  it('renames package, manifest, README, and popup branding', () => {
    const dir = createFixture();
    const result = runRename(dir);

    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name).toBe('my-extension');
    expect(readFileSync(join(dir, 'wxt.config.ts'), 'utf8')).toContain("name: 'My Extension'");
    expect(readFileSync(join(dir, 'wxt.config.ts'), 'utf8')).toContain(
      "id: 'my-extension@example.dev'",
    );
    expect(readFileSync(join(dir, 'README.md'), 'utf8')).toContain('# my-extension');
    expect(readFileSync(join(dir, 'src/entrypoints/popup/index.html'), 'utf8')).toContain(
      '<h1>My Extension</h1>',
    );
  });

  it('does not write partial updates when a placeholder is missing', () => {
    const dir = createFixture();
    writeFileSync(
      join(dir, 'src/entrypoints/popup/index.html'),
      '<html><body>No placeholder</body></html>',
    );

    const result = runRename(dir);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('no files were changed');
    expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name).toBe(
      'wxt-extension-template',
    );
    expect(readFileSync(join(dir, 'README.md'), 'utf8')).toContain('# wxt-extension-template');
  });

  it('rejects a Gecko domain that would break the generated config', () => {
    const dir = createFixture();
    const result = runRename(dir, ['my-extension', 'bad domain']);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('gecko-domain');
  });
});
