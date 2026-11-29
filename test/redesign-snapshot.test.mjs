import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const snapshot = new URL('../docs/design/redesign-2026-11/', import.meta.url);

test('the founder-reviewed prototype and both renders match the snapshot hashes', async () => {
  const manifest = await readFile(new URL('SHA256SUMS', snapshot), 'utf8');
  const entries = manifest
    .trim()
    .split('\n')
    .map((line) => {
      const match = /^([a-f0-9]{64}) {2}(.+)$/u.exec(line);
      assert.ok(match, line);
      return [match[2], match[1]];
    });
  assert.deepEqual(
    entries.map(([file]) => file),
    ['index.html', 'renders/landing-1440.png', 'renders/landing-390.png'],
  );
  for (const [file, expected] of entries) {
    const data = await readFile(new URL(file, snapshot));
    assert.equal(
      createHash('sha256').update(data).digest('hex'),
      expected,
      file,
    );
  }
});

test('shipping source has no reference to the design snapshot', async () => {
  const source = new URL('../src/', import.meta.url);
  const files = await readdir(source, { recursive: true, withFileTypes: true });
  for (const file of files.filter((entry) => entry.isFile())) {
    const contents = await readFile(`${file.parentPath}/${file.name}`, 'utf8');
    assert.doesNotMatch(contents, /redesign-2026-11/u, file.name);
  }
});
