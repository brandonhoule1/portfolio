import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('current role is visible independently of earlier experience disclosures', () => {
  const html = fs.readFileSync('dist/resume.html','utf8');
  const start = html.indexOf('id="current-role"');
  const group = html.indexOf('<details class="cv-group"');
  assert.ok(start >= 0 && group > start);
  const current = html.slice(start, group);
  assert.match(current, /Manager, Applied Automation and AgentOps/);
  assert.match(current, /National Fuel Gas/);
  assert.match(current, /February 2026 - Present/);
  assert.equal((html.match(/Manager, Applied Automation and AgentOps/g) || []).length, 1);
});
