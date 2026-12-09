# Q4 – AI-Assisted Test Engineering

**AI tool used:** Claude (Anthropic)
**Target script:** Practical 2 (API request chaining) and Practical 4 (`APIHelper.ts` + Faker)

---

## 1. Prompt given to the AI

```
You are a senior SDET. Write a Playwright + TypeScript API test for
https://restful-booker.herokuapp.com that:
1. POSTs /booking with firstname Script, lastname Execute, totalprice 1200,
   depositpaid true, checkin 2026-01-10, checkout 2026-01-15, additionalneeds Breakfast
2. Extracts bookingid and GETs /booking/{id}, verifying name, price and checkin
3. POSTs /auth with admin/password123 and extracts the token
4. DELETEs the booking using the token
5. Verifies GET returns 404
Also create a reusable APIHelper.ts with a Faker-based random booking generator
(price between 1000 and 10000).
```

## 2. AI-generated code (first draft – excerpt)

```ts
// APIHelper.ts (AI draft)
import { faker } from '@faker-js/faker';
export function generateBookingData() {
  return {
    firstname: faker.name.firstName(),          // Issue 4
    lastname: faker.name.lastName(),
    totalprice: faker.number.int({ min: 1000, max: 10000 }),
    depositpaid: true,
    bookingdates: { checkin: '2026-01-10', checkout: '2026-01-15' },
    additionalneeds: 'Breakfast',
  };
}

// practical2 (AI draft)
const auth = await request.post('/auth', {
  data: { username: 'admin', password: 'password123' },   // Issue 3
});
const token = (await auth.json()).token;

const del = await request.delete(`/booking/${bookingId}`, {
  headers: { Authorization: `Bearer ${token}` },          // Issue 2
});
expect(del.status()).toBe(200);                            // Issue 1
```

## 3. Human review – issues found and corrected

| # | Issue in AI output | How it was found | Correction |
|---|---|---|---|
| 1 | DELETE expected `200`. restful-booker returns **`201 Created`** on a successful delete. | Test failed: `Expected: 200, Received: 201`; confirmed in the API docs. | `expect(res.status()).toBe(201)` and `expect(await res.text()).toBe('Created')` |
| 2 | Token sent as `Authorization: Bearer`. The API expects **`Cookie: token=<value>`** → delete returned **403 Forbidden**. | 403 in the report; API docs show the Cookie header. | `APIHelper.deleteBooking()` sets `headers['Cookie'] = \`token=${token}\`` |
| 3 | Credentials **hard-coded** in the test (security problem; fails Q1 secure-config criterion). | Code review. | Moved to `.env` (git-ignored) + GitHub Secrets; read via `getCredentials()` |
| 4 | `faker.name.firstName()` is a **removed API** in @faker-js/faker v8+/v9 → TypeScript compile error. | `npm run typecheck` failed: `Property 'name' does not exist`. | `faker.person.firstName()` / `faker.person.lastName()` |
| 5 | Faker names like `O'Connor` can break exact query-parameter matching; fixed dates make every run identical. | Review of Practical 4 requirements. | Strip non-letters from names; generate future check-in with `faker.date.soon()` and checkout +1..10 days |

## 4. Corrected code (final)

See:
- `utils/APIHelper.ts` – `generateBookingData()`, `getCredentials()`, `deleteBooking()` with Cookie
- `tests/api/practical2-booking-chaining.spec.ts` – `expect(res.status()).toBe(201)`

## 5. Final execution evidence

- Local run: `npx playwright test --project=api` → all tests pass
- CI run: GitHub → **Actions** tab → *Playwright Tests (UI + API)* → green run, `playwright-html-report` artifact
- Screenshot: `evidence/q4-final-run.png` *(add after running)*

## 6. Reflection

AI produced a working structure quickly, but 4 of 5 defects (status code, auth header, deprecated
library API, hard-coded secrets) would only be caught by running the test and reviewing against the
API documentation. Every AI-generated assertion was checked against the real response before it
was accepted.
