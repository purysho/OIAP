import { expect, test } from '@playwright/test';

test.describe('OAIP production build smoke tests', () => {
  test('loads cleanly with main title, zero page errors, and mode switching', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page).toHaveTitle(/OAIP — Oxbridge Admissions Intelligence Programme/);
    await expect(page.getByRole('tab', { name: 'Student', exact: true })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Educator / Coach', exact: true })).toBeVisible();

    await page.getByRole('tab', { name: 'Educator / Coach', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Educator & Coach Console', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export cohort CSV', exact: true })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test('EN/中文 navigation toggle translates shell labels and switches back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '切换导航为简体中文', exact: true }).click();
    await expect(page.getByRole('tab', { name: '学生', exact: true })).toBeVisible();
    await expect(page.getByRole('tab', { name: '教师 / 顾问', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Switch navigation to English', exact: true }).click();
    await expect(page.getByRole('tab', { name: 'Student', exact: true })).toBeVisible();
  });

  test('Help modal opens with accessible dialog role and closes with Escape', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Help and About OAIP', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'About OAIP & Quick-Start Guide', exact: true })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('Global Qualifications (40) subtab renders searchable table and phone viewport has no overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await page.getByRole('button', { name: 'Toggle navigation menu', exact: true }).click();
    await page.getByRole('button', { name: 'Enrichment & Global', exact: true }).click();
    await page.getByRole('tab', { name: /Global Qualifications \(40\)/ }).click();

    await expect(page.getByLabel('Search global qualifications')).toBeVisible();
    await expect(page.getByLabel('Filter qualifications by region')).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
  });
});
