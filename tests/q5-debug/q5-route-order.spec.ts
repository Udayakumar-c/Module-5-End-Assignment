import { test, expect } from '@playwright/test';

/**
 * Q5 debugging demo (see docs/Q5-AI-Debugging.md).
 * Run:  npm run q5:fail   -> reproduces the original failure
 *       npm run q5:fixed  -> runs the corrected version
 */
const mockFruits = [
  { name: 'mockApple', id: 101 },
  { name: 'mockMango', id: 102 },
];

test('BEFORE FIX - route registered after navigation @before-fix', async ({ page }) => {
  await page.goto('/api-mocking/');           // page already fetched the REAL fruits here
  await page.route('**/api/v1/fruits', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockFruits) }),
  );
  // Fails: mock was registered too late, so real data is displayed
  await expect(page.getByText('mockApple')).toBeVisible({ timeout: 5_000 });
});

test('AFTER FIX - route registered before navigation @after-fix', async ({ page }) => {
  await page.route('**/api/v1/fruits', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockFruits) }),
  );
  await page.goto('/api-mocking/');
  await expect(page.getByText('mockApple')).toBeVisible();
  await expect(page.getByText('mockMango')).toBeVisible();
});
