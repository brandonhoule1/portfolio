import fs from 'node:fs';
import path from 'node:path';
import { challengeGroups } from './luna-challenges.mjs';

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const featuredIds = new Set([5,6,9,10,13,14,20,26,30,31,32,36,37,45,46,47,54,68,72,78,81,89,96,97,101,107,113,119,125,127,128,135,142,153,160]);

// Find the end of the containing section, including when the anchor is an article.
function sectionEnd(html, anchor) {
  const index = html.indexOf('id="' + anchor + '"');
  if (index < 0) throw new Error('Missing anchor ' + anchor);
  const tokens = /<\/?(?:section|article)\b[^>]*>/g;
  const stack = [];
  let m;
  while ((m = tokens.exec(html))) {
    const closing = m[0].startsWith('</');
    const tag = /^<\/?(section|article)/.exec(m[0])[1];
    if (!closing) {
      stack.push({tag, start:m.index});
      if (m.index <= index && tokens.lastIndex > index) {
        const target = tag === 'section' ? stack.at(-1) : [...stack].reverse().find(x => x.tag === 'section') || stack.at(-1);
        target.target = true;
      }
    } else {
      const item = stack.pop();
      if (item?.tag !== tag) throw new Error('Unbalanced section near ' + anchor);
      if (item.target) return tokens.lastIndex;
    }
  }
  throw new Error('Missing section end ' + anchor);
}

export function applyLunaPlacements(out, root) {
  const notes = JSON.parse(fs.readFileSync(path.join(root, 'src/luna-placements.json'), 'utf8'));
  const pages = new Map();
  for (const note of notes) {
    const [url, fragment] = note.url.split('#');
    const file = path.join(out, url.endsWith('/') ? url + 'index.html' : url);
    if (!pages.has(file)) pages.set(file, []);
    pages.get(file).push({...note, fragment});
  }
  for (const [file, items] of pages) {
    let html = fs.readFileSync(file, 'utf8');
    const first = items[0];
    const key = first.fragment || first.url.split('/').filter(Boolean).at(-1);
    const groups = challengeGroups[key];
    const ids = groups?.flatMap(g => g[1]) || [];
    if (ids.length !== items.length || new Set(ids).size !== ids.length || items.some(n => !ids.includes(n.id)))
      throw new Error('Challenge mapping mismatch: ' + first.url);
    let pos;
    if (first.fragment) pos = sectionEnd(html, first.fragment);
    else if (key === 'how-i-work') pos = html.indexOf('<h2>How I decide where AI belongs</h2>');
    else {
      const formEnd = html.indexOf('</form>');
      pos = formEnd < 0 ? html.indexOf('<div class="w-buttons">') : formEnd + '</form>'.length;
    }
    if (pos < 0) throw new Error('Missing placement ' + first.url);
    const featured = items.filter(n => featuredIds.has(n.id)).slice(0, 2);
    for (const n of items) if (featured.length < 2 && !featured.includes(n)) featured.push(n);
    const paragraph = n => '<p class="decision-example">' + escape(n.text) + '</p>';
    const entry = n => '<div class="decision-entry"><p class="decision-label"><strong>' + escape(n.title) + '</strong></p>' + paragraph(n) + '</div>';
    let content = '<section class="decision-challenges" aria-label="Illustrative leadership decisions"><h2>Decisions by business challenge</h2><p>Illustrative choices for leaders facing these questions.</p>' + featured.map(entry).join('');
    for (const [label, groupIds] of groups) {
      const remaining = groupIds.map(id => items.find(n => n.id === id)).filter(n => !featured.includes(n));
      if (!remaining.length) continue;
      const chunks = remaining.length > 5 ? [remaining.slice(0, Math.ceil(remaining.length/2)), remaining.slice(Math.ceil(remaining.length/2))] : [remaining];
      chunks.forEach((chunk, index) => {
        const title = label + (chunks.length > 1 ? (index ? ' · continued' : ' · examples') : '');
        content += '<details class="decision-more"><summary>' + escape(title) + '</summary><div>' + chunk.map(entry).join('') + '</div></details>';
      });
    }
    content += '</section>';
    html = html.slice(0, pos) + content + html.slice(pos);
    fs.writeFileSync(file, html);
  }
}
