import { expect, test } from '@playwright/test';

for (const lang of ['en', 'tr'] as const) {
  for (const [name, width] of [['desktop', 1280], ['phone', 390]] as const) {
    test(`the example fills the board, ${lang} ${name}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}`);
      await page.getByRole('button', { name: lang === 'tr' ? 'Örneği oynat' : 'Play an example' }).click();
      await expect(page.locator('.board tbody tr')).toHaveCount(6);
      await expect(page.locator('.pass-score')).toContainText('75');
      // The flaps have landed on the last row.
      await expect(page.locator('.board tbody tr').last().locator('.step .flap').first()).toHaveText('P');
      await page.waitForTimeout(2500);
      // Blank flaps sit level with the lettered ones.
      const levels = await page.locator('.board tbody tr').first().locator('.step .flap')
        .evaluateAll((flaps) => new Set(flaps.map((flap) => flap.getBoundingClientRect().top)).size);
      expect(levels).toBe(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/${lang}-${name}.png`, fullPage: true });
      expect(errors).toEqual([]);
    });
  }
}

for (const lang of ['en', 'tr'] as const) {
  test(`the connect dialog opens, ${lang}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`/?lang=${lang}`);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `test-results/${lang}-empty.png` });
    await page.getByRole('button', { name: lang === 'tr' ? 'Yapay zekânı bağla' : 'Connect your AI' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    if (lang === 'tr') {
      await expect(page.getByRole('dialog')).not.toContainText(/Continue|Choose|More|Extension/);
    }
    await page.waitForTimeout(800);
    await page.screenshot({ path: `test-results/${lang}-connect.png` });
    expect(errors).toEqual([]);
  });
}

for (const [name, width] of [['desktop', 1280], ['phone', 390]] as const) {
  test(`a connected visitor can change the account, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    // No request reaches the provider: the key is made up.
    await page.route(/openrouter\.ai/, (route) => route.fulfill({ status: 200, json: { data: [] } }));
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('seeded')) {
        sessionStorage.setItem('seeded', '1');
        localStorage.setItem('aiconnect:web-account', JSON.stringify({ account: 'openrouter', key: 'not-a-key' }));
      }
    });
    await page.goto('/?lang=tr');
    await expect(page.locator('.account')).toContainText('OpenRouter');
    await page.screenshot({ path: `test-results/account-${name}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Yapay zekâyı değiştir' }).click();
    await expect(page.getByRole('dialog').getByRole('button', { name: 'OpenRouter ile devam et' })).toBeVisible();
    await expect(page.locator('.account')).toHaveCount(0);
    await page.screenshot({ path: `test-results/change-${name}.png` });
  });
}
