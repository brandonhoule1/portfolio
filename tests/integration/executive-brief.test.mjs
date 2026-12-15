
import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
test('public executive brief stays at leadership level', () => {
  const html = fs.readFileSync('dist/resources/brief/index.html','utf8');
  assert.match(html, /current status answers the employee/);
  assert.doesNotMatch(html, /two-week|40 closed requests|day 14|ai-illustration/i);
});
