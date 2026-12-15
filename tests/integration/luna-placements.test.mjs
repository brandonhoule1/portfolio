import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const notes = JSON.parse(fs.readFileSync(path.join(root, 'src/luna-placements.json'), 'utf8'));
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

test('Luna placements cover each newly assigned recommendation once', () => {
  const expected = Array.from({ length: 161 }, (_, i) => i + 1).filter(id => id > 4 && !(id >= 64 && id <= 67));
  assert.deepEqual(notes.map(n => n.id).sort((a, b) => a - b), expected);
});

test('each example appears once on its assigned built page', () => {
  for (const note of notes) {
    const [url, fragment] = note.url.split('#');
    const file = path.join(root, 'dist', url.endsWith('/') ? url + 'index.html' : url);
    const html = fs.readFileSync(file, 'utf8');
    if (fragment) assert.ok(html.includes('id="' + fragment + '"'), note.id + ' missing anchor');
    assert.equal(html.split('<p class="decision-example">' + escape(note.text) + '</p>').length - 1, 1, 'example ' + note.id);
  }
});

import { challengeGroups } from '../../src/luna-challenges.mjs';

test('business challenges cover each placement once and stay outside worksheets', () => {
  const ids = Object.values(challengeGroups).flatMap(groups => groups.flatMap(([, list]) => list));
  assert.deepEqual(ids.sort((a,b) => a-b), notes.map(n => n.id).sort((a,b) => a-b));
  for (const url of new Set(notes.map(n => n.url.split('#')[0]))) {
    const file = path.join(root, 'dist', url.endsWith('/') ? url + 'index.html' : url);
    const html = fs.readFileSync(file, 'utf8');
    const start = html.indexOf('class="decision-challenges"');
    assert.ok(start >= 0, url);
    const formStart = html.indexOf('<form');
    if (formStart >= 0) assert.ok(start > html.indexOf('</form>', formStart), url + ' inside form');
    const block = html.slice(start, html.indexOf('</section>', start));
    for (const group of block.matchAll(/<details class="decision-more">[\s\S]*?<\/details>/g)) {
      const count = (group[0].match(/class="decision-entry"/g) || []).length;
      assert.ok(count >= 1 && count <= 5, url + ' group size ' + count);
    }
  }
});
