import { test, expect } from '@playwright/test';
// FSPEC scenario: Visitors inspect status, description, and acceptance criteria.
// FSPEC scenario: Visitors can inspect the requirements and check results.
test('public catalog export preserves status, criteria and issue references', async ({ page }) => {
  const catalog = await (await page.request.get('/requirements.json')).json();
  expect(catalog).toHaveLength(20);
  const item = catalog.find(entry => entry.id === 'PORT-002');
  expect(item.githubIssue).toBe(2);
  expect(item.status).toBeTruthy();
  expect(item.description).toBeTruthy();
  expect(item.acceptanceCriteria.length).toBeGreaterThan(0);
  expect(item.relatesTo).toContain('PORT-006');
  expect(JSON.stringify(catalog)).not.toContain('FOUND-001');
});
// FSPEC scenario: Visitors inspect latest sanitized quality and test results.
test('evidence export includes sanitized check summaries', async ({ page }) => {
  const report = await (await page.request.get('/evidence.json')).json();
  expect(report.checks['Single-pass performance']).toBeDefined();
  expect(Object.keys(report.checks)).toHaveLength(5);
  for (const check of Object.values(report.checks)) {
    expect(['passed','pending','failed']).toContain(check.status);
    expect(check.summary).toBeTruthy();
  }
  expect(report.securitySuggestions.join(' ')).toContain('Keep direct and transitive dependencies current');
});

test('homepage foregrounds leadership, first 90 days, and case studies', async ({ page }) => {
  // Feature: spec/features/restructure-portfolio-pages-and-correct-the-public-resume.feature
  // @step Given the portfolio homepage is available
  await page.goto('/');
  // @step When a hiring leader reviews the leadership profile
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/AI for routine work/);
  // @step Then the homepage shows the concise people-first message, resume CTA, and links to detail pages
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/People for what makes us human/);
  await expect(page.locator('#home')).toContainText('Judgment, relationships');
  await expect(page.locator('#home').getByRole('link', { name: 'Download résumé' })).toHaveAttribute('href', '/downloads/Brandon-Houle-Resume.pdf');
  await expect(page.getByRole('link', { name: 'Online resume' })).toHaveAttribute('href', '/resume.html');
  await expect(page.locator('footer').getByRole('link', { name: 'First 90 days' })).toHaveAttribute('href', '/first-90-days.html');
  await expect(page.locator('header').getByRole('link', { name: 'Case studies' })).toHaveAttribute('href', '/case-studies.html');
  await expect(page.getByText('Understand the system')).toHaveCount(0);
  await expect(page.getByText('AI-Powered Acquisition Command Center')).toHaveCount(1);
});

test('homepage guides recruiters and hiring managers to relevant evidence', async ({ page }) => {
  await page.goto('/');
  const recruiterGuide = page.getByRole('link', { name: /Recruiter guide/ });
  const hiringGuide = page.getByRole('link', { name: /Hiring manager guide/ });
  await expect(recruiterGuide).toBeVisible();
  await expect(hiringGuide).toBeVisible();
  await expect(recruiterGuide).toHaveAttribute('href', '/recruiter/');
  await expect(hiringGuide).toHaveAttribute('href', '/ai-enablement-perspectives.html');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(recruiterGuide).toBeVisible();
  await expect(hiringGuide).toBeVisible();
});

test('recruiter follows a linear single-page path from role fit to contact', async ({ page }) => {
  // Feature: spec/features/make-portfolio-evidence-easier-for-recruiters-to-scan.feature
  // @step Given a recruiter opens the homepage
  // @step When they choose the recruiter guide
  // @step Then they see a single-page guide with role fit, resume, selected evidence, leadership approach, and contact in that order
  // @step And each section before contact has a clear next link within the guide
  // @step And they can download the resume and open the contact form from the guide
  await page.goto('/');
  await page.getByRole('link', { name: /Recruiter guide/ }).click();
  await expect(page).toHaveURL(/\/recruiter\/$/);
  const stepIds = await page.locator('.recruiter-step').evaluateAll(steps => steps.map(step => step.id));
  expect(stepIds).toEqual(['role-fit', 'resume', 'evidence', 'approach', 'contact']);
  await expect(page.locator('#resume').getByRole('link', { name: 'Download resume' })).toHaveAttribute('href', '/downloads/Brandon-Houle-Resume.pdf');
  await expect(page.locator('#resume').getByRole('link', { name: 'View the online resume' })).toHaveAttribute('href', '/resume.html');
  await expect(page.locator('#evidence').getByRole('link', { name: /Read all three case studies/ })).toHaveAttribute('href', '/case-studies.html');
  await expect(page.locator('#approach').getByRole('link', { name: 'How I think about AI' })).toHaveAttribute('href', '/how-i-think-about-ai.html');
  await expect(page.locator('#contact').getByRole('link', { name: 'Discuss a role' })).toHaveAttribute('href', '/contact/#contact-form');
  for (const [index, nextId] of ['resume', 'evidence', 'approach', 'contact'].entries()) {
    await expect(page.locator('.recruiter-step').nth(index).locator('.recruiter-next')).toHaveAttribute('href', `#${nextId}`);
  }
});

test('AI leadership perspective shows the conceptual model and three role priorities', async ({ page }) => {
  await page.goto('/how-i-think-about-ai.html');
  await expect(page.getByRole('heading', { name: 'From human friction to shared value.' })).toBeVisible();
  await expect(page.locator('.ai-model-flow li')).toHaveCount(5);
  await expect(page.locator('.ai-model-flow')).toContainText('Human authority');
  await expect(page.locator('.ai-model-flow')).toContainText('Outcomes and capacity');
  const roles = page.locator('#role-lenses .role-priority');
  await expect(roles).toHaveCount(3);
  await expect(roles.nth(0)).toContainText('AI enablement');
  await expect(roles.nth(0)).toContainText('Why it matters');
  await expect(roles.nth(1)).toContainText('quality evidence');
  await expect(roles.nth(2)).toContainText('operating cost');
});

test('manual case exports retain complete coverage', async ({ page }) => {
  for (const ext of ['csv','md']) {
    const file = await (await page.request.get('/manual-test-cases.' + ext)).text();
    for (const category of ['Positive','Negative','Data','Integration','Edge','Usability','Performance','Security','Not run']) expect(file).toContain(category);
    expect(new Set(file.match(/MAN-\d+/g)).size).toBe(16);
  }
});

test('portrait appears only on the homepage and leadership displays the bridge', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#linkedin-portrait')).toHaveAttribute('alt','Brandon Houle, AI enablement and engineering leader');
  await expect(page.locator('#linkedin-portrait')).toBeVisible();
  await page.goto('/leadership.html');
  await expect(page.locator('#linkedin-portrait')).toHaveCount(0);
  await expect(page.locator('.folio-art.art-1')).toBeVisible();
});

test('professional wordmark and restrained design retain all portfolio content', async ({ page }) => {
  // @step Given the portfolio has the established resume, leadership, and career content
  // @step When a recruiter opens the homepage
  await page.goto('/');
  // @step Then the wordmark identifies Brandon Houle as a Technology Leader and the existing sections remain available
  await expect(page.locator('header .brand-name')).toHaveText('Brandon Houle');
  await expect(page.locator('header .brand-role')).toHaveText('AI Enablement Leader');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('People for what makes us human');
  await expect(page.locator('footer').getByRole('link', { name: 'First 90 days' })).toHaveAttribute('href', '/first-90-days.html');
  await expect(page.locator('header').getByRole('link', { name: 'Case studies' })).toHaveAttribute('href', '/case-studies.html');
  await expect(page.locator('footer').getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog/');
  await expect(page.locator('header').getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact/');
  await expect(page.locator('header').getByRole('link', { name: 'Field Notes' })).toHaveCount(0);
  await expect(page.locator('.case-study')).toHaveCount(0);
  await expect(page.locator('header').getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', '/resume.html');
});

test('retired process page stays absent and footer matches across the site', async ({ page }) => {
  expect((await page.request.get('/how-this-should-be-made.html')).status()).toBe(404);
  await page.goto('/');
  const footer = await page.locator('footer').innerHTML();
  for (const route of ['/resume.html','/contact/','/blog/','/leadership.html','/case-studies.html','/ai-enablement.html','/ai-enablement-perspectives.html','/independent/','/first-90-days.html','/recruiter/','/how-i-think-about-ai.html']) {
    await page.goto(route);
    expect(await page.locator('footer').innerHTML()).toBe(footer);
  }
});

test('editorial logbook profile shows the requested identity and contact details', async ({ page }) => {
  // @step Given the public profile identifies its subject and contact details
  // @step When a hiring leader opens the homepage
  await page.goto('/');
  // @step Then Brandon's two-line role mark, website, and contact form are visible
  await expect(page.locator('header .brand-name')).toHaveText('Brandon Houle');
  await expect(page.locator('header .brand-role')).toHaveText('AI Enablement Leader');
  await expect(page.getByRole('link', { name: 'brandonhoule.com' })).toHaveAttribute('href', 'https://brandonhoule.com');
  await expect(page.locator('.site-footer').getByRole('link', { name: 'Contact form' })).toHaveAttribute('href', '/contact/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://brandonhoule.com/');
  await expect(page.locator('.case-study')).toHaveCount(0);
  await expect(page.locator('.note-entry')).toHaveCount(0);
  await expect(page.locator('.hero-portrait img')).toBeVisible();
});

test('editorial styling uses display typography and case cards', async ({ page }) => {
  // @step Given the homepage uses text-led career content and the selected editorial direction
  // @step When a visitor reads the profile and case notes
  await page.goto('/#case-studies');
  // @step Then display typography, fine rules, and unboxed case studies define the visual hierarchy
  const headingFont = await page.locator('h1').first().evaluate(el => getComputedStyle(el).fontFamily);
  expect(headingFont).toContain('Georgia');
  await page.goto('/case-studies.html');
  await expect(page.locator('.case-study')).toHaveCount(3);
  await expect(page.locator('.case-study').first()).toHaveCSS('border-radius', '14px');
  await expect(page.locator('.case-study').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.case-study').first()).toHaveCSS('border-bottom-style', 'solid');
});

test('case studies and an empty blog have separate pages', async ({ page }) => {
  // Feature: spec/features/restructure-portfolio-pages-and-correct-the-public-resume.feature
  // @step Given the site navigation is available
  await page.goto('/case-studies.html');
  // @step When a hiring leader opens case studies and the blog index
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://brandonhoule.com/case-studies.html');
  await expect(page.locator('.case-study')).toHaveCount(3);
  await page.goto('/blog/');
  // @step Then the blog index has its own canonical URL and no unpublished draft
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://brandonhoule.com/blog/');
  await expect(page.getByText('No articles published yet.')).toBeVisible();
  await expect(page.locator('.blog-entry')).toHaveCount(0);
  await page.goto('/resume.html');
  await expect(page.locator('.resume-contact').getByRole('link', { name: 'Contact form' })).toHaveCount(0);
  await expect(page.locator('.resume-contact')).not.toContainText('brandonhoule.com');
  await expect(page.locator('.resume-contact').getByRole('link', { name: 'linkedin.com/in/brandon-houle' })).toHaveAttribute('href', 'https://www.linkedin.com/in/brandon-houle');
  await page.locator('.cv-group > summary').first().click();
  await expect(page.getByRole('heading', { name: /Manager, Applied Automation and AgentOps/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download résumé PDF' })).toHaveAttribute('href', '/downloads/Brandon-Houle-Resume.pdf');
});

test('leadership page presents the governance starter kit and broader models', async ({ page }) => {
  // Feature: spec/features/leadership-first-portfolio.feature
  // @step Given the Leadership page presents a public governance starter kit
  await page.goto('/leadership.html');
  // @step When a hiring leader reads Brandon's broader leadership models
  await expect(page.getByRole('heading', { name: /Make responsibility clear before AI changes the work/ })).toBeVisible();
  await expect(page.locator('.governance-stage')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: /OTHER LEADERSHIP MODELS|Ways I frame the work/ })).toBeVisible();
  // @step Then the page describes those models as judgment lenses without publishing step-by-step procedures
  await expect(page.getByRole('heading', { name: 'Business-first opportunity model' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Human–AI work design' })).toBeVisible();
  await expect(page.locator('.model-list details')).toHaveCount(0);
});

test('resume page omits the contact form and presents professional resume links', async ({ page }) => {
  await page.goto('/resume.html');
  const contact = page.locator('.resume-contact');
  await expect(contact).not.toContainText('candidatesnet.com');
  await expect(contact).not.toContainText('Contact form');
  await expect(contact).not.toContainText('brandonhoule.com');
  await expect(contact).toContainText('linkedin.com/in/brandon-houle');
});

test('footer gives direct access to profile, writing, contact, without retired build notes', async ({ page }) => {
  // Feature: spec/features/restructure-portfolio-pages-and-correct-the-public-resume.feature
  // @step Given a visitor has reached the end of any portfolio page
  await page.goto('/');
  const footer = page.locator('.site-footer');
  await expect(footer).toBeVisible();
  // @step When the visitor scans the site footer
  // @step Then the footer offers useful links to the resume, LinkedIn, contact form, portfolio sections, and development record
  await expect(footer.getByRole('link', { name: 'Online resume' })).toHaveAttribute('href', '/resume.html');
  await expect(footer.getByRole('link', { name: 'Download resume' })).toHaveAttribute('href', '/downloads/Brandon-Houle-Resume.pdf');
  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/brandon-houle');
  await expect(footer.getByRole('link', { name: 'How this should be made' })).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'Contact form' })).toHaveAttribute('href', '/contact/');
  await expect(footer.getByRole('link', { name: 'Field Notes' })).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog/');
});

test('development record retains public revision identifiers without email', async ({ page }) => {
  const commits = await (await page.request.get('/commits.json')).json();
  expect(commits.length).toBeGreaterThan(0);
  for (const commit of commits) {
    expect(commit.sha).toMatch(/^[a-f0-9]{40}$/);
    expect(commit.shortSha).toBe(commit.sha.slice(0,7));
    expect(commit.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(commit).not.toHaveProperty('email');
  }
});
