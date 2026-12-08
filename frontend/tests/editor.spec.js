import { expect, test } from '@playwright/test';

const api = process.env.PORTFOLIO_TEST_API;
if (api && !['127.0.0.1', 'localhost'].includes(new URL(api).hostname)) {
  throw new Error('Run admin integration tests against a local disposable API.');
}
test.skip(!api, 'Set PORTFOLIO_TEST_API and use a disposable backend to run the live API tests.');

test('homepage and public records survive an unavailable content API', async ({ page }) => {
  await page.route(`${api}/api/**`, route => route.fulfill({status: 503, headers: {'access-control-allow-origin': '*'}}));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Building practical software/ })).toBeVisible();
  await page.goto('/education');
  await expect(page.getByRole('heading', { name: 'VIT-AP University' })).toBeVisible();
  await page.goto('/certificates');
  await expect(page.getByRole('heading', { name: 'Cloud Architecting' })).toBeVisible();
});

test('admin can edit the home profile and a second browser receives the change', async ({ browser, page, request }) => {
  const username = process.env.PORTFOLIO_TEST_USERNAME;
  const password = process.env.PORTFOLIO_TEST_PASSWORD;
  test.skip(!username || !password, 'Configure credentials for the disposable backend.');
  const anonymous = await browser.newPage();
  const adminResponse = await request.post(`${api}/api/auth/login`, { data: {username,password} });
  expect(adminResponse.ok()).toBe(true);
  const { token } = await adminResponse.json();
  const original = await (await request.get(`${api}/api/home`)).json();
  const editedBio = 'Portfolio integration test biography.';
  try {
    await anonymous.goto('/');
    await expect(anonymous.getByText('Your Name', { exact: true })).toHaveCount(0);
    await page.goto('/');
    await page.getByRole('button', { name: 'Admin login' }).click();
    await page.getByLabel('Username').fill(username);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    const edit = page.getByRole('button', { name: 'Edit home' });
    await expect(edit).toBeVisible();
    await edit.click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel(/bio/i).fill(editedBio);
    await dialog.getByRole('button', { name: /save/i }).click();
    await expect(anonymous.getByText(editedBio, {exact:true})).toBeVisible();
  } finally {
    if (original.bio) await request.put(`${api}/api/home`, {data:{bio:original.bio},headers:{Authorization:`Bearer ${token}`}});
    await anonymous.close();
  }
});
