import { expect, test } from '@playwright/test';

test('Complete therapist & child adaptive demonstration workflow without console errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // 1. Landing Page -> One-Click Demo
  await page.goto('/');
  await expect(page.getByText('EngageAble AI', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Try .*Understanding Emotions.* Demo/i }).click();

  // 2. Guided Demo Page -> Verify Adaptive Branching Trace
  await expect(page).toHaveURL(/\/demo/);
  await page.getByRole('button', { name: /Verify Live Adaptive Branching/i }).click();
  await expect(page.getByText(/Can you find the smiling face\?/i).first()).toBeVisible({ timeout: 15000 });

  // 3. Launch Child Session -> Incorrect answer simplifies to 2 choices
  await page.getByRole('button', { name: /Launch Child Session Now/i }).click();
  await expect(page).toHaveURL(/\/session\//);
  await expect(page.getByRole('heading', { name: /Which face is happy\?/i })).toBeVisible();

  await page.getByRole('button', { name: /Option 2: Sad/i }).click();
  await expect(page.getByRole('heading', { name: /Can you find the smiling face\?/i })).toBeVisible();

  // 4. Take a break and resume
  await page.getByRole('button', { name: /Take a Break/i }).click();
  await expect(page.getByRole('button', { name: /I Am Ready to Continue/i })).toBeVisible();
  await page.getByRole('button', { name: /I Am Ready to Continue/i }).click();

  // 5. Answer simplified smiling question correctly
  await page.getByRole('button', { name: /Option 1: Smiling/i }).click();
  await expect(page.locator('h1')).toBeVisible();

  // 6. Stop / End session -> Complete -> Reports
  await page.getByRole('button', { name: /^Stop$/i }).click();
  await expect(page).toHaveURL(/\/complete/);
  await page.getByRole('link', { name: /Review & Export PDF Report/i }).click();
  await expect(page).toHaveURL(/\/reports/);
  await expect(page.getByRole('button', { name: /Download PDF Report/i })).toBeVisible();

  expect(consoleErrors).toEqual([]);
});

test('Responsive check on Tablet (768x1024) and Mobile (390x844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard');
  await expect(page.getByText('Therapist Overview')).toBeVisible();

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/children');
  await expect(page.getByText('EA-101')).toBeVisible();
});
