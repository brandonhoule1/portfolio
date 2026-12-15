import { createHash } from 'node:crypto';
import { readPublishedHistory } from '../src/history.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from '../src/catalog.mjs';
import { manualCases, renderManualCasesCsv, renderManualCasesMarkdown } from '../src/manual-cases.mjs';
import { applySiteShell } from '../src/site-shell.mjs';
import { hiringEvidence, validateHiringEvidence, renderHiringNeed } from '../src/hiring-evidence.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
buildStaticAssets();
let home = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
home = applySiteShell(home, 'home');
fs.writeFileSync(path.join(out, 'index.html'), home);
buildContentPages();
buildContactPage();
buildDirectoryPages();

function buildStaticAssets() {
  for (const file of ['site.css', 'folio.css', '_headers', 'robots.txt', 'sitemap.xml', 'llms.txt']) {
    fs.copyFileSync(path.join(root, 'public', file), path.join(out, file));
  }
  fs.cpSync(path.join(root, 'public', 'scripts'), path.join(out, 'scripts'), { recursive: true });
}

function buildContentPages() {
const caseSource = fs.readFileSync(path.join(root, 'public', 'case-studies.htmlfrag'), 'utf8');
const planSource = fs.readFileSync(path.join(root, 'public', 'first-90-days.html'), 'utf8');
validateHiringEvidence(hiringEvidence, { caseHtml: caseSource, planHtml: planSource });
for (const [name, active, marker, fragment] of [
  ['ai-enablement.html', 'ai-enablement', null, null],
  ['ai-enablement-perspectives.html', 'ai-enablement', null, null],
  ['how-i-think-about-ai.html', 'insights', null, null],
  ['leadership.html', 'leadership', null, null],
  ['first-90-days.html', 'first-90-days', null, null],
  ['case-studies.html', 'case-studies', '<!--CASE_STUDIES-->', 'case-studies.htmlfrag'],
  ['resume.html', 'resume', null, null],
]) {
  let page = fs.readFileSync(path.join(root, 'public', name), 'utf8');
  if (marker) page = page.replace(marker, fs.readFileSync(path.join(root, 'public', fragment), 'utf8'));
  if (name === 'ai-enablement-perspectives.html') {
    if (!page.includes('<!--HIRING_NEEDS-->')) throw new Error('Hiring needs insertion point is missing.');
    page = page.replace('<!--HIRING_NEEDS-->', hiringEvidence.map(renderHiringNeed).join(''));
  }
  fs.writeFileSync(path.join(out, name), applySiteShell(page, active));
}

}

function buildContactPage() {
let contactPage = fs.readFileSync(path.join(root, 'public', 'contact', 'index.html'), 'utf8');
const turnstileSiteKey = String(process.env.TURNSTILE_SITE_KEY || '').trim();
if (process.env.CF_PAGES && !turnstileSiteKey) {
  throw new Error('TURNSTILE_SITE_KEY must be configured for Cloudflare Pages builds.');
}
if (turnstileSiteKey && !/^[A-Za-z0-9_-]{20,200}$/.test(turnstileSiteKey)) {
  throw new Error('TURNSTILE_SITE_KEY has an invalid format.');
}
if (turnstileSiteKey) {
  contactPage = contactPage
    .replace('<!--TURNSTILE_WIDGET-->', '<div class="contact-challenge"><div class="cf-turnstile" data-sitekey="' + turnstileSiteKey + '"></div></div>')
    .replace('</head>', '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script></head>')
    .replace('id="contact-form" action="/api/contact" method="post"', 'id="contact-form" action="/api/contact" method="post" data-turnstile-enabled="true"');
} else {
  contactPage = contactPage.replace('<!--TURNSTILE_WIDGET-->', '<p class="contact-challenge-note">Bot verification is configured for the published site.</p>');
}
fs.mkdirSync(path.join(out, 'contact'), { recursive: true });
fs.writeFileSync(path.join(out, 'contact', 'index.html'), applySiteShell(contactPage, 'contact'));

}

function buildDirectoryPages() {
const recruiterPage = fs.readFileSync(path.join(root, 'public', 'recruiter', 'index.html'), 'utf8');
fs.mkdirSync(path.join(out, 'recruiter'), { recursive: true });
fs.writeFileSync(path.join(out, 'recruiter', 'index.html'), applySiteShell(recruiterPage, ''));
const blogRoot = path.join(root, 'public', 'blog');
const blogIndex = fs.readFileSync(path.join(blogRoot, 'index.html'), 'utf8');
fs.mkdirSync(path.join(out, 'blog'), { recursive: true });
fs.writeFileSync(path.join(out, 'blog', 'index.html'), applySiteShell(blogIndex, 'insights'));
for (const entry of fs.readdirSync(blogRoot, { withFileTypes: true })) {
  if (entry.isDirectory()) fs.cpSync(path.join(blogRoot, entry.name), path.join(out, 'blog', entry.name), { recursive: true });
}
const independentOut = path.join(out, 'independent');
fs.mkdirSync(independentOut, { recursive: true });
const independentPage = fs.readFileSync(path.join(root, 'public', 'independent', 'index.html'), 'utf8');
fs.writeFileSync(path.join(independentOut, 'index.html'), applySiteShell(independentPage, 'independent'));
fs.copyFileSync(path.join(root, 'public', 'independent', 'independent.css'), path.join(independentOut, 'independent.css'));
}

fs.writeFileSync(path.join(out, 'commits.json'), JSON.stringify(await readPublishedHistory(root), null, 2));
const independentUrl = 'https://brandonhoule.com/independent/';
const sitemapPath = path.join(out, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
if (!sitemap.includes(independentUrl)) {
  sitemap = sitemap.replace('</urlset>', '  <url><loc>' + independentUrl + '</loc></url>\n</urlset>');
  fs.writeFileSync(sitemapPath, sitemap);
}
const llmsPath = path.join(out, 'llms.txt');
let llms = fs.readFileSync(llmsPath, 'utf8');
const independentEntry = '- Independent studies: https://brandonhoule.com/independent/';
if (!llms.includes(independentEntry)) {
  if (llms.includes('## Main sections')) llms = llms.replace(/## Main sections\r?\n/, match => match + independentEntry + '\n');
  else llms += '\n' + independentEntry + '\n';
  fs.writeFileSync(llmsPath, llms);
}
fs.mkdirSync(path.join(out, 'downloads'), { recursive: true });
const resume = path.join(root, 'public', 'downloads', 'Brandon-Houle-Resume.pdf');
if (fs.existsSync(resume)) fs.copyFileSync(resume, path.join(out, 'downloads', path.basename(resume)));
for (const file of ['source-review-brief-template.md', 'duolingo-ai-review-sample.md']) {
  fs.copyFileSync(path.join(root, 'public', 'downloads', file), path.join(out, 'downloads', file));
}
fs.cpSync(path.join(root, 'public', 'images'), path.join(out, 'images'), { recursive: true });
const requirements = loadCatalog(root);
fs.writeFileSync(path.join(out, 'requirements.json'), JSON.stringify(requirements, null, 2));
const reportPath = path.join(root, 'public/evidence.json');
const report = fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : {
  generatedAt: null,
  revision: 'local',
  checks: {},
  securitySuggestions: [
    'Keep direct and transitive dependencies current; review npm audit details before upgrading.',
    'Use the CI browser report and source scan to review regressions before deployment.'
  ]
};
fs.writeFileSync(path.join(out, 'evidence.json'), JSON.stringify(report, null, 2));

fs.mkdirSync(path.join(out, 'manual-test-cases'), { recursive: true });
fs.writeFileSync(path.join(out, 'manual-test-cases.csv'), renderManualCasesCsv(manualCases));
fs.writeFileSync(path.join(out, 'manual-test-cases.md'), renderManualCasesMarkdown(manualCases));
fs.writeFileSync(path.join(out, '_redirects'), [
  '/downloads/Brandon-Houle-AI-Enablement-Resume.pdf /downloads/Brandon-Houle-Resume.pdf 301',
  '/how-this-should-be-made / 301',
  '/how-this-should-be-made.html / 301',
  '/blog.html /blog/ 301',
  '/contact.html /contact/ 301'
].join('\n') + '\n');


import { buildWork } from '../src/work.mjs';
buildWork(out);
import { applyLunaPlacements } from '../src/luna-placement.mjs';
applyLunaPlacements(out, process.cwd());

// Version stylesheet URLs so browsers with cached assets receive the matching release.
const stylesheetVersions = new Map(['site.css', 'folio.css'].map(name => {
  const digest = createHash('sha256').update(fs.readFileSync(path.join(out, name))).digest('hex').slice(0, 12);
  return [name, digest];
}));
function versionStylesheets(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) versionStylesheets(target);
    else if (entry.name.endsWith('.html')) {
      let html = fs.readFileSync(target, 'utf8');
      for (const [name, digest] of stylesheetVersions) {
        html = html.replaceAll('href="/' + name + '"', 'href="/' + name + '?v=' + digest + '"');
      }
      fs.writeFileSync(target, html);
    }
  }
}
versionStylesheets(out);
