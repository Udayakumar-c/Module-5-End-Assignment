# Q5 – AI Debugging & Quality Review

**Test investigated:** Practical 1 – Network Mocking (`mockApple` / `mockMango` not displayed)
**Reproduce:** `npm run q5:fail`  **Verify fix:** `npm run q5:fixed`
**Code:** `tests/q5-debug/q5-route-order.spec.ts`

---

## 1. Failure observed

Command: `npm run q5:fail`

Error from the execution log (format):

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('mockApple')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

  at tests/q5-debug/q5-route-order.spec.ts
```

Evidence:
- Screenshot in the HTML report shows the **real** fruit list from the server, not mock data
- Trace (`npx playwright show-trace test-results/.../trace.zip`) → Network tab shows `/api/v1/fruits`
  answered by the **server**, not by `route.fulfill`
- Save terminal screenshot as `evidence/q5-failure.png`

## 2. AI-assisted root-cause analysis

**Prompt to AI:**
```
My Playwright test calls page.route('**/api/v1/fruits', ...) with route.fulfill and mock data,
but getByText('mockApple') is never visible. The screenshot shows the real fruits.
Here is my code: <pasted before-fix test>. What is the root cause?
```

**AI answer (summary):** `page.goto()` loads the page and the page immediately fetches
`/api/v1/fruits`. Because `page.route()` was registered *after* `goto()`, the request had already
gone to the real backend. A route only affects requests made after it is registered.

**Human verification of the AI diagnosis:**
1. Trace Network tab confirmed the fruits request finished *before* the route was added.
2. The glob was checked separately – `**/api/v1/fruits` does match the request URL, so the
   pattern was not the cause (ruled out the AI's second suggestion).

**Root cause:** wrong order of operations – interception registered after navigation.

## 3. Corrective action

```ts
// BEFORE
await page.goto('/api-mocking/');
await page.route('**/api/v1/fruits', handler);

// AFTER
await page.route('**/api/v1/fruits', handler);   // register first
await page.goto('/api-mocking/');
```

Applied in `tests/ui/practical1-network-mocking.spec.ts` (plus a flag that proves the request
was served by the mock).

## 4. Verification

- `npm run q5:fixed` → 1 passed
- `npm run test:p1` → 1 passed, screenshot shows mockApple and mockMango
- Save as `evidence/q5-after-fix.png`

## 5. Prevention

- Comment in Practical 1 test explains that routes must be set before navigation
- `trace: 'retain-on-failure'` in config so every future failure has network evidence
