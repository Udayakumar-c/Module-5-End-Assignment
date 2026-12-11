import { test, expect } from '@playwright/test';

/**
 * Q2: UI + API integration - same business outcome validated through both layers.
 * Business outcome: "The fruit catalogue shown to the user equals the catalogue the API returns."
 */
test.describe('Q2 - API to UI integration', () => {
  test('every fruit returned by the API is displayed in the UI', async ({ page }) => {
    // 1) API layer: capture the real /api/v1/fruits response the page receives
    const apiResponsePromise = page.waitForResponse('**/api/v1/fruits');
    await page.goto('/api-mocking/');
    const apiResponse = await apiResponsePromise;

    expect(apiResponse.status()).toBe(200);
    //expect(apiResponse.headers()['content-type']).toContain('application/json');
    const apiFruits: { name: string; id: number }[] = await apiResponse.json();
    expect(apiFruits.length).toBeGreaterThan(0);
    console.log(`API returned ${apiFruits.length} fruits:`, apiFruits.map((f) => f.name).join(', '));

    // 2) UI layer: the same records must be visible to the user
    for (const fruit of apiFruits) {
      await expect(page.getByText(fruit.name, { exact: true })).toBeVisible();
    }
  });

  test('a fruit added to the real API response appears in the UI (route.fetch + modify)', async ({ page }) => {
    const addedFruit = { name: 'mockGuava', id: 103 };

    await page.route('**/api/v1/fruits', async (route) => {
      const response = await route.fetch();        // real backend call
      const json = await response.json();
      json.push(addedFruit);                        // business change at API layer
      await route.fulfill({ response, json });
    });

    await page.goto('/api-mocking/');

    await expect(page.getByText(addedFruit.name)).toBeVisible();   // reflected in UI
    await page.getByText(addedFruit.name).scrollIntoViewIfNeeded();
    await page.screenshot({ path: 'test-results/q2-integration.png', fullPage: true });
  });
});
