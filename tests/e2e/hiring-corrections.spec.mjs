import { test, expect } from '@playwright/test';

test('homepage presents both hiring paths directly after the hero without JavaScript', async ({ page, browser }) => {
  // @step Given the homepage offers recruiter and hiring manager entry points after the hero
  // @step When a visitor follows either path
  // @step Then the evidence, first-quarter plan, role prompt, and existing contact form are reachable
  await page.goto('/');
  const heroEnd = await page.locator('#home').evaluate(el => el.compareDocumentPosition(document.querySelector('#hiring')) & Node.DOCUMENT_POSITION_FOLLOWING);
  expect(heroEnd).toBeTruthy();
  expect(await page.locator('#hiring').count()).toBe(1);
  await expect(page.locator('#hiring').getByRole('link', { name: 'Review my qualifications' })).toHaveAttribute('href', '/recruiter/');
  await expect(page.locator('#hiring').getByRole('link', { name: 'See how I would lead' })).toHaveAttribute('href', '/ai-enablement-perspectives.html');
  await expect(page.locator('header nav a')).toHaveCount(7);
  await page.setViewportSize({ width: 1440, height: 1000 });
  const desktopColumns = await page.locator('#hiring').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(desktopColumns).toBe(2);
  await page.setViewportSize({ width: 393, height: 852 });
  const phoneColumns = await page.locator('#hiring').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(phoneColumns).toBe(1);
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  await noJsPage.goto('/');
  await noJsPage.getByRole('link', { name: 'Review my qualifications' }).click();
  await expect(noJsPage).toHaveURL(/\/recruiter\/$/);
  await noJsPage.goto('/');
  await noJsPage.getByRole('link', { name: 'See how I would lead' }).click();
  await expect(noJsPage).toHaveURL(/\/ai-enablement-perspectives\.html$/);
  await noJs.close();
});

test('recruiter path keeps its five steps, unique footer guides, résumé and role links', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Recruiter guide/ }).click();
  await expect(page.locator('.recruiter-step')).toHaveCount(5);
  await expect(page.locator('#role-fit .recruiter-mandates a')).toHaveCount(3);
  await expect(page.locator('#resume').getByRole('link', { name: 'View hiring brief' })).toHaveAttribute('href', '/resources/ledger/');
  const pdf = await page.request.get('/downloads/Brandon-Houle-Resume.pdf');
  expect(pdf.ok()).toBeTruthy();
  expect((await pdf.body()).length).toBeGreaterThan(1000);
  await expect(page.locator('#contact').getByRole('link', { name: 'Discuss a role' })).toHaveAttribute('href', '/contact/#contact-form');
  for (const [fit, caseId] of [['fit-adoption','case-3'],['fit-quality','case-2'],['fit-delivery','case-1']]) {
    await page.locator(`#role-fit a[href="/ai-enablement-perspectives.html#${fit}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/ai-enablement-perspectives\\.html#${fit}$`));
    await page.locator(`#${fit} a[href="/case-studies.html#${caseId}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/case-studies\\.html#${caseId}$`));
    await page.goto('/recruiter/');
  }
  await page.locator('#resume a[href="/resources/ledger/"]').click();
  await expect(page).toHaveURL(/\/resources\/ledger\/$/);
  await page.goto('/recruiter/');
  for (const route of ['/', '/recruiter/', '/ai-enablement-perspectives.html', '/case-studies.html', '/first-90-days.html']) {
    await page.goto(route);
    await expect(page.locator('footer').getByRole('link', { name: /Recruiter guide/ })).toHaveCount(1);
    await expect(page.locator('footer').getByRole('link', { name: /Hiring manager guide/ })).toHaveCount(1);
  }
});

test('manager needs map to source cases, plan lenses and grounded limits', async ({ page }) => {
  await page.goto('/ai-enablement-perspectives.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What do you need your next leader to solve?');
  for (const [row, caseId, lens] of [['fit-adoption','case-3','lens-adoption'],['fit-quality','case-2','lens-quality'],['fit-delivery','case-1','lens-delivery']]) {
    const item = page.locator(`#${row}`);
    await expect(item.getByRole('heading', { level: 3 })).toBeVisible();
    await expect(item.locator(`a[href="/case-studies.html#${caseId}"]`)).toBeVisible();
    await expect(item.locator(`a[href="/first-90-days.html#${lens}"]`)).toBeVisible();
  }
  await expect(page.locator('#fit-adoption')).toContainText('have not been verified');
  await expect(page.locator('#fit-delivery a[href*="case-1-recovery"]')).toBeVisible();
  await expect(page.locator('#learning-and-value')).toContainText('I don’t have measured adoption or ROI figures');
  await expect(page.locator('#learning-and-value a[href="/independent/"]')).toBeVisible();
});

test('case recovery and first-quarter outputs remain in their intended structure', async ({ page }) => {
  await page.goto('/case-studies.html#case-1-recovery');
  await expect(page.locator('#case-1-recovery')).toBeVisible();
  await expect(page.locator('#case-1-recovery')).toContainText('application scaled down to zero instances');
  await expect(page.locator('#case-1-recovery')).toContainText('development team corrected the configuration');
  await expect(page.locator('#case-1-recovery')).toContainText('restored before Day 2');
  await page.goto('/first-90-days.html');
  for (const id of ['days-1-30','days-31-60','days-61-90']) {
    const phase = page.locator(`#${id}`);
    await expect(phase.locator('.first-90-output')).toHaveCount(1);
    await expect(phase.locator('.first-90-phase-content > h2')).toHaveCount(1);
    await expect(phase.locator('.first-90-output')).toContainText('Sponsor decision');
  }
  await expect(page.locator('#days-31-60 h2')).toHaveText('Choose a meaningful problem, not a technology demo.');
  await expect(page.locator('#lens-adoption')).toContainText('who owns the work');
  await expect(page.locator('.first-90-links a[href="/resources/brief/"]')).toBeVisible();
  await expect(page.locator('.first-90-links a[href="/resources/ledger/"]')).toBeVisible();
});

test('contact guidance uses only the existing message field and survives a local failure', async ({ page }) => {
  // @step Given the contact form keeps its original five fields
  // @step When the visitor includes optional role context in the message
  // @step Then the locally intercepted request contains the description once
  // @step And a simulated failure preserves the message without external delivery
  let captured, contentType;
  await page.route('**/api/contact', async route => {
    captured = await route.request().postDataBuffer();
    contentType = route.request().headers()["content-type"];
    await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'Local verification failure.' }) });
  });
  await page.goto('/contact/#contact-form');
  await expect(page.locator('#role-context-help')).toBeVisible();
  await expect(page.locator('#message')).toHaveAttribute('aria-describedby', 'role-context-help');
  await expect(page.locator('#role-context')).toHaveCount(0);
  await page.locator('#name').fill('Synthetic Portfolio Reviewer');
  await page.locator('#email').fill('reviewer@example.invalid');
  await page.locator('#subject').fill('Synthetic role review');
  await page.locator('#message').fill('Synthetic role: AI enablement lead. Team challenge: clarify workflow ownership. Public posting: https://example.invalid/role');
  // The local preview may include the production Turnstile configuration.
  // Supply a synthetic token only to the intercepted request.
  await page.locator('#contact-form').evaluate(form => {
    if (form.dataset.turnstileEnabled === 'true') {
      let token = form.querySelector('[name="cf-turnstile-response"]');
      if (!token) {
        token = document.createElement('input');
        token.type = 'hidden';
        token.name = 'cf-turnstile-response';
        form.append(token);
      }
      token.value = 'synthetic-local-test-token';
    }
  });
  const turnstileEnabled = await page.locator('#contact-form').getAttribute('data-turnstile-enabled') === 'true';
  const before = await page.locator('#contact-form').evaluate(form => [...new FormData(form).keys()].filter(key => key !== 'cf-turnstile-response').sort());
  expect(before).toEqual(['company','email','message','name','subject'].sort());
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect.poll(() => Boolean(captured)).toBe(true);
  const submitted = await new Response(captured, { headers: { 'content-type': contentType } }).formData();
  expect(submitted.getAll('message')).toEqual(['Synthetic role: AI enablement lead. Team challenge: clarify workflow ownership. Public posting: https://example.invalid/role']);
  expect([...submitted.keys()].filter(key => key !== 'cf-turnstile-response').sort()).toEqual(['company','email','message','name','subject'].sort());
  expect(submitted.getAll('cf-turnstile-response')).toEqual(turnstileEnabled ? ['synthetic-local-test-token'] : []);
  await expect(page.locator('#contact-status')).toContainText('Local verification failure');
  await expect(page.locator('#name')).toHaveValue('Synthetic Portfolio Reviewer');
  await expect(page.locator('#email')).toHaveValue('reviewer@example.invalid');
  await expect(page.locator('#subject')).toHaveValue('Synthetic role review');
  await expect(page.locator('#message')).toHaveValue('Synthetic role: AI enablement lead. Team challenge: clarify workflow ownership. Public posting: https://example.invalid/role');
  await expect(page.locator('#company')).toHaveValue('');
});

test('both homepage audiences can reach the contact prompt with keyboard activation', async ({ page }) => {
  await page.goto('/');
  const recruiter = page.locator('#hiring a[href="/recruiter/"]');
  await recruiter.focus();
  await page.keyboard.press('Enter');
  await page.locator('#contact .recruiter-next').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/contact\/#contact-form$/);
  await expect(page.locator('#role-context-help')).toBeVisible();
  await page.goto('/');
  const manager = page.locator('#hiring a[href="/ai-enablement-perspectives.html"]');
  await manager.focus();
  await page.keyboard.press('Enter');
  await page.locator('.hiring-contact a').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/contact\/#contact-form$/);
  await expect(page.locator('#role-context-help')).toBeVisible();
});

test('brief print works without a worksheet and the resource calculators still update', async ({ page }) => {
  // @step Given the Results ledger is presented as a hiring brief
  // @step When the visitor prints at Letter or A4 size
  // @step Then the brief includes its owner, contact, case outcomes, and evidence limits on one page
  // @step And worksheet printing and calculations still work
  await page.addInitScript(() => { window.__printCalls = 0; window.print = () => { window.__printCalls += 1; window.dispatchEvent(new Event('beforeprint')); window.dispatchEvent(new Event('afterprint')); }; });
  await page.goto('/resources/ledger/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hiring brief');
  await expect(page.getByText('Results ledger', { exact: true }).first()).toBeVisible();
  await expect(page.locator('.hiring-brief-print')).toContainText('Brandon Houle');
  await expect(page.locator('.hiring-brief-print')).toContainText('brandonhoule.com/contact/');
  await page.getByRole('button', { name: 'Print / Save PDF' }).click();
  expect(await page.evaluate(() => window.__printCalls)).toBe(1);
  await expect(page.locator('header.home-header')).toBeVisible();
  const chatBubble = page.locator('#chatbase-bubble-button');
  if (await chatBubble.count()) await expect(chatBubble).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('header.home-header')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(page.locator('header.home-header')).toBeVisible();
  if (await chatBubble.count()) await expect(chatBubble).toBeVisible();
  await page.goto('/resources/roi/');
  await expect(page.locator('output')).toContainText('30.0 hours recovered');
  await expect(page.locator('output')).toContainText(/(?:^|\n)Cash ROI -100\.0%(?:\n|$)/);
  await page.locator('input[name="q6"]').fill('1000');
  await expect(page.locator('output')).toContainText(/(?:^|\n)Cash ROI 100\.0%(?:\n|$)/);
  await expect(page.locator('output')).toContainText('30.0 hours recovered');
  await page.locator('input[name="q4"]').fill('0');
  await page.locator('input[name="q5"]').fill('0');
  await expect(page.locator('output')).toContainText('undefined because cost is zero');
  await page.locator('input[name="q0"]').fill('1.5');
  await expect(page.locator('output')).toContainText('Complete all fields with nonnegative values');
  await page.locator('form button[type="reset"]').click();
  await expect(page.locator('input[name="q0"]')).toHaveValue('600');
  await expect(page.locator('output')).toContainText('30.0 hours recovered');
  await page.goto('/resources/first-90/');
  const editField = page.locator('textarea[name="q0"]');
  await editField.fill('Changed locally for the worksheet check.');
  await page.getByRole('button', { name: 'Clear sample' }).click();
  await expect(editField).toHaveValue('');
  await editField.fill('A local example to download.');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download notes (.txt)' }).click()]);
  const fs = await import('node:fs/promises');
  const downloadText = await fs.readFile(await download.path(), 'utf8');
  expect(downloadText).toContain('A local example to download.');
  const phaseInput = page.locator('textarea[name="q0"]');
  await phaseInput.fill('Reviewer edited this locally.');
  await page.getByRole('button', { name: 'Print / Save PDF' }).click();
  expect(await page.evaluate(() => window.__printCalls)).toBe(1);
  await expect(page.locator('.w-print')).toHaveCount(0);
  await page.goto('/resources/readiness/');
  await expect(page.locator('select')).toHaveCount(6);
  await expect(page.locator('output')).toContainText('0 of 6 confirmed');
  for (const select of await page.locator('select').all()) await select.selectOption('Yes');
  await expect(page.locator('output')).toContainText('6 of 6 confirmed');
  await page.goto('/resources/opportunity/');
  await page.locator('select[name="q0"]').selectOption('Yes');
  await expect(page.locator('output')).toContainText('Try a visible status field or a rule first');
  await page.locator('select[name="q0"]').selectOption('No');
  await page.locator('select[name="q1"]').selectOption('Yes');
  await page.locator('select[name="q2"]').selectOption('No');
  await expect(page.locator('output')).toContainText('Hold the pilot');
});
