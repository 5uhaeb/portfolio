import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';

const widths = [320, 375, 390, 768, 1024, 1440, 1920];
const projects = ['linkguard', 'scrapyv1', 'taskflow', 'mailboard', 'watchparty', 'ledgerleaf', 'dynamic-portfolio'];

async function checkLayout(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
}

async function checkImages(page) {
  return page.locator('main img').evaluateAll(async images => Promise.all(images.map(async image => {
    image.loading = 'eager';
    try { await image.decode(); return null; } catch { return image.getAttribute('src'); }
  })));
}

async function checkAccessibility(page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) }))).toEqual([]);
}

for (const width of widths) {
  test(`homepage layout at ${width}px in both themes`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Building practical software/ })).toBeVisible();
    await checkLayout(page);
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await checkLayout(page);
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await page.getByRole('heading', { name: 'Featured projects' }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { name: 'MailBoard' })).toBeVisible();
  });
}

test('featured order, images, and internal sections', async ({ page }) => {
  const errors = [];
  const failed = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', request => failed.push(request.url()));
  await page.goto('/');
  await page.getByRole('link', { name: 'View projects', exact: true }).click();
  await expect(page).toHaveURL(/#featured$/);
  const names = await page.locator('#featured article h3').allTextContents();
  expect(names.filter(name => name !== 'XGBoost benchmark')).toEqual(['LinkGuard', 'ScrapyV1', 'Taskflow', 'MailBoard']);
  expect((await checkImages(page)).filter(Boolean)).toEqual([]);
  await page.getByRole('link', { name: 'All projects', exact: true }).click();
  await expect(page).toHaveURL(/\/projects$/);
  expect((await checkImages(page)).filter(Boolean)).toEqual([]);
  for (const [name, route] of [['Skills', 'skills'], ['Education', 'education'], ['Certifications', 'certificates']]) {
    await page.getByRole('navigation').getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/'+route+'$'));
    await expect(page.locator('main h1')).toBeVisible();
    await page.reload();
    await expect(page.locator('main h1')).toBeVisible();
  }
  await page.goto('/experience');
  await expect(page.getByRole('heading', { name: 'Experience and activities' })).toBeVisible();
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
});

test('case studies support direct entry, reload, canonical URL and safe source links', async ({ page }) => {
  await page.goto('/projects');
  const hrefs = await page.getByRole('link', { name: /^Read the .* case study$/ }).evaluateAll(links => links.map(link => link.getAttribute('href')));
  expect(hrefs).toEqual(projects.map(slug => `/projects/${slug}`));
  for (const href of hrefs) {
    await page.goto(href);
    await expect(page.getByRole('heading', { name: 'The problem' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Limitations' })).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://portfolio-chi-umber-63.vercel.app${href}`);
    await expect(page.getByRole('link', { name: /repository on GitHub/ })).toHaveAttribute('rel', 'noopener noreferrer');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'The solution' })).toBeVisible();
  }
  await page.goto('/projects/linkguard');
  await expect(page.getByText('92.46%', { exact: true })).toBeVisible();
  await expect(page.getByText(/84,212 held-out URLs/)).toBeVisible();
  await page.goto('/projects/unknown');
  await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible();
});

test('résumé download and contact links use published assets', async ({ page, request }) => {
  await page.goto('/');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download résumé', exact: true }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('Suhaeb_Shaik_SWE_Intern.pdf');
  const result = await request.get('/resume/Suhaeb_Shaik_SWE_Intern.pdf');
  expect(result.ok()).toBe(true);
  expect((await result.body()).subarray(0, 4).toString()).toBe('%PDF');
  await page.getByRole('navigation', { name: 'Primary navigation' }).waitFor();
  await page.locator('header').getByRole('link', { name: 'Contact', exact: true }).last().click();
  await expect(page.getByRole('link', { name: /suhaebn.shaik@gmail.com/ })).toHaveAttribute('href', 'mailto:suhaebn.shaik@gmail.com');
  for (const fileName of ['robots.txt', 'sitemap.xml', 'social-card.png', 'favicon.svg', 'apple-touch-icon.png']) {
    expect((await request.get('/'+fileName)).ok()).toBe(true);
  }
});

test('keyboard skip link, mobile menu Escape, and modal focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  expect(await skip.evaluate(node => getComputedStyle(node).outlineStyle)).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const open = page.getByRole('button', { name: 'Open menu' });
  await open.click();
  await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await open.click();
  await page.getByRole('navigation').getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  const login = page.getByRole('button', { name: 'Admin login' });
  await login.click();
  const dialog = page.getByRole('dialog', { name: 'Admin sign in' });
  await expect(dialog).toBeVisible();
  for (let index = 0; index < 5; index += 1) await page.keyboard.press('Tab');
  expect(await dialog.evaluate(node => node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(login).toBeFocused();
});

test('preview image failure has readable fallback', async ({ page }) => {
  await page.route('**/previews/linkguard-*.webp', route => route.abort());
  await page.goto('/');
  await page.locator('#featured').scrollIntoViewIfNeeded();
  await expect(page.getByText('Preview unavailable', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read the LinkGuard case study' })).toBeVisible();
});

for (const theme of ['dark', 'light']) {
  test(`accessibility and screenshots in ${theme} theme`, async ({ browser, baseURL }) => {
    const output = process.env.PORTFOLIO_SCREENSHOTS;
    if (output) await mkdir(output, { recursive: true });
    for (const [device, width, height] of [['desktop', 1440, 950], ['mobile', 390, 844]]) {
      const context = await browser.newContext({ baseURL, viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.addInitScript(value => localStorage.setItem('theme', value), theme);
      await page.goto('/');
      expect((await checkImages(page)).filter(Boolean)).toEqual([]);
      await checkAccessibility(page);
      if (output) await page.screenshot({ path: `${output}/after-${device}-${theme}.png`, fullPage: true });
      if (device === 'desktop') {
        await page.goto('/projects/linkguard');
        await checkAccessibility(page);
        if (output) await page.screenshot({ path: `${output}/case-study-${theme}.png`, fullPage: true });
        for (const route of ['/projects', '/skills', '/education', '/certificates']) {
          await page.goto(route);
          await expect(page.locator('main h1')).toBeVisible();
          await checkAccessibility(page);
        }
        await page.getByRole('button', { name: 'Admin login' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await checkAccessibility(page);
      }
      await context.close();
    }
  });
}
