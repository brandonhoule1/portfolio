import test from 'node:test';
import * as crypto from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { hiringEvidence, renderHiringEvidenceSummary, renderHiringNeed, validateHiringEvidence } from '../../src/hiring-evidence.mjs';

const caseHtml = '<article id="case-1"></article><article id="case-2"></article><article id="case-3"></article><div id="case-1-recovery"></div>';
const planHtml = '<article id="lens-adoption"></article><article id="lens-quality"></article><article id="lens-delivery"></article>';
const fixtures = () => structuredClone(hiringEvidence);

// Feature: spec/features/hiring-correction-contract.feature
test('hiring evidence validation rejects duplicate, absent, mismatched, blank, or unresolved records', () => {
  // @step Given three stable case records link to the matching case and plan anchors
  // @step When the static portfolio is built
  // @step Then malformed, duplicate, blank, or unresolved records fail validation
  // @step And manager summaries and ledger entries share the same outcomes and limitations
  assert.equal(validateHiringEvidence(fixtures(), { caseHtml, planHtml }), true);
  const duplicate = fixtures(); duplicate[2].id = duplicate[1].id;
  assert.throws(() => validateHiringEvidence(duplicate, { caseHtml, planHtml }), /Duplicate/);
  const missing = fixtures().slice(0, 2);
  assert.throws(() => validateHiringEvidence(missing, { caseHtml, planHtml }), /exactly three/);
  const mismatched = fixtures(); mismatched[0].fragment = 'case-1-other';
  assert.throws(() => validateHiringEvidence(mismatched, { caseHtml, planHtml }), /Case fragment mismatch/);
  const duplicateMapping = fixtures(); duplicateMapping[1].lens = 'lens-adoption';
  assert.throws(() => validateHiringEvidence(duplicateMapping, { caseHtml, planHtml }), /Duplicate case or plan mapping/);
  const blank = fixtures(); blank[1].contribution = '  ';
  assert.throws(() => validateHiringEvidence(blank, { caseHtml, planHtml }), /Missing contribution/);
  const missingCase = fixtures();
  assert.throws(() => validateHiringEvidence(missingCase, { caseHtml: caseHtml.replace('id="case-2"',''), planHtml }), /Missing case destination/);
  const missingLens = fixtures();
  assert.throws(() => validateHiringEvidence(missingLens, { caseHtml, planHtml: planHtml.replace('id="lens-quality"','') }), /Missing plan destination/);
});

test('manager needs and ledger summaries respond to the same isolated evidence record', () => {
  const fixture = fixtures()[2];
  const changed = { ...fixture, outcome: 'Fixture outcome changed.', limit: 'Fixture limitation changed.' };
  const manager = renderHiringNeed(changed);
  const ledger = renderHiringEvidenceSummary(changed);
  assert.match(manager, /Fixture outcome changed/);
  assert.match(manager, /Fixture limitation changed/);
  assert.match(ledger, /Fixture outcome changed/);
  assert.match(ledger, /Fixture limitation changed/);
  assert.match(manager, /case-studies\.html#case-3/);
  assert.match(manager, /first-90-days\.html#lens-adoption/);
});

test('built site exposes the complete brief, consistent chrome, and nine read-only example pages', () => {
  const home = fs.readFileSync('dist/index.html', 'utf8');
  const hiring = home.indexOf('id="hiring"');
  const hero = home.indexOf('</section>', home.indexOf('id="home"'));
  const selected = home.indexOf('class="selected-work"');
  assert.ok(hiring > hero && hiring < selected);
  const brief = fs.readFileSync('dist/resources/ledger/index.html', 'utf8');
  for (const text of ['Hiring brief','Results ledger','Brandon Houle','brandonhoule.com/contact/','First-quarter direction']) assert.ok(brief.includes(text), `Missing ${text} from hiring brief`);
  assert.match(brief,/baseline/i);
  assert.match(brief,/not measured/i);
  const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0];
  assert.equal((footer.match(/href="\/recruiter\//g) || []).length, 1);
  assert.equal((footer.match(/href="\/ai-enablement-perspectives\.html"/g) || []).length, 1);
  for (const slug of ['strategy','brief','governance','roadmap','vendor','dashboard','skills','incident','operating']) {
    const html = fs.readFileSync(path.join('dist','resources',slug,'index.html'),'utf8');
    assert.doesNotMatch(html, /id="worksheet"/);
    assert.doesNotMatch(html, /source-review-brief-template\.md|D:\\|C:\\Users\\/i);
  }
  const manager = fs.readFileSync('dist/ai-enablement-perspectives.html','utf8');
  assert.doesNotMatch(manager,/<!--HIRING_NEEDS-->/);
  assert.match(manager,/id="fit-adoption"[\s\S]*?case-studies\.html#case-3[\s\S]*?first-90-days\.html#lens-adoption/);
});

test('hiring-route internal links, fragments, assets, and shared footer all resolve', () => {
  const root = path.resolve('dist');
  const routes = ['/','/recruiter/','/ai-enablement-perspectives.html','/case-studies.html','/first-90-days.html','/resources/ledger/','/contact/'];
  const footerFor = html => html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
  const home = fs.readFileSync(path.join(root,'index.html'),'utf8');
  const expectedFooter = footerFor(home);
  assert.ok(expectedFooter, 'homepage footer exists');

  for (const route of routes) {
    const file = route.endsWith('/') ? path.join(root,route,'index.html') : path.join(root,route);
    const html = fs.readFileSync(file,'utf8');
    assert.equal(footerFor(html),expectedFooter,`Shared footer differs on ${route}`);
    for (const [, href] of html.matchAll(/\bhref=["']([^"']+)["']/g)) {
      const url = new URL(href,'https://portfolio.test'+route);
      if (url.origin !== 'https://portfolio.test') continue;
      const target = url.pathname === '/' ? path.join(root,'index.html') : path.resolve(root,`.${decodeURIComponent(url.pathname)}`);
      assert.ok(target === root || target.startsWith(root + path.sep),`Link escapes dist: ${route} ${href}`);
      const resolved = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target,'index.html') : target;
      assert.ok(fs.existsSync(resolved),`Missing internal destination from ${route}: ${href}`);
      if (url.hash && resolved.endsWith('.html')) {
        const destination = fs.readFileSync(resolved,'utf8');
        const ids = new Set([...destination.matchAll(/\bid=["']([^"']+)["']/g)].map(([,id]) => id));
        assert.ok(ids.has(decodeURIComponent(url.hash.slice(1))),`Missing fragment from ${route}: ${href}`);
      }
    }
  }
});

test('case lenses reject every swapped pair and accept reordered records', () => {
  for (const [a,b] of [[0,1],[0,2],[1,2]]) {
    const records=fixtures(); [records[a].lens,records[b].lens]=[records[b].lens,records[a].lens];
    assert.throws(()=>validateHiringEvidence(records,{caseHtml,planHtml}),/mapping mismatch/);
  }
  assert.equal(validateHiringEvidence(fixtures().reverse(),{caseHtml,planHtml}),true);
});
test('personal contributions appear in both hiring views', () => {
  for(const record of fixtures()){
    record.contribution='Changed personal action.';
    assert.ok(renderHiringNeed(record).includes(record.contribution));
    assert.ok(renderHiringEvidenceSummary(record).includes(record.contribution));
  }
});

test('built hiring pages reference content-versioned stylesheets', () => {
  const { createHash } = crypto;
  for (const name of ['site.css', 'folio.css']) {
    const digest = createHash('sha256').update(fs.readFileSync(path.join('dist', name))).digest('hex').slice(0, 12);
    for (const page of ['index.html', 'recruiter/index.html', 'case-studies.html', 'resources/ledger/index.html']) {
      const html = fs.readFileSync(path.join('dist', page), 'utf8');
      assert.ok(html.includes('href="/' + name + '?v=' + digest + '"'), page + ' needs current ' + name);
    }
  }
});
