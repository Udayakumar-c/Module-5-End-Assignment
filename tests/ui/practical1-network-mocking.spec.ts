import { test, expect } from '@playwright/test';

/**
 * Practical 1: Network Mocking Using Playwright
 * Intercept **\/api/v1/fruits and return custom mock data - no real backend call.
 */
test.describe('Practical 1 - Network Mocking', () => {
  test('displays mockApple and mockMango from a mocked /api/v1/fruits response', async ({ page }) => {
    const mockFruits = [
      { name: 'mockApple', id: 101 },
      { name: 'mockMango', id: 102 },
    ];

    let realBackendCalled = true;

    // Route MUST be registered before navigation, otherwise the first fetch escapes the mock (see docs/Q5)
    await page.route('**/api/v1/fruits', async (route) => {
      realBackendCalled = false; // the request reached our handler, not the server
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockFruits),
      });
    });

    await page.goto('/api-mocking/');

    await expect(page.getByText('mockApple')).toBeVisible();
    await expect(page.getByText('mockMango')).toBeVisible();
    expect(realBackendCalled, 'request should be served by the mock').toBe(false);

    await page.screenshot({ path: 'test-results/practical1-mocked-fruits.png', fullPage: true });
  });
});
