# Module-End Assignment 5
**Advanced UI Automation, API Testing, Integration, CI/CD and AI-Assisted Testing**
Author: Udayakumar C · Stack: Playwright · TypeScript · Faker · Postman · GitHub Actions

---

## Project structure

```
├── .github/workflows/playwright.yml        # Q3 CI/CD pipeline
├── docs/
│   ├── Q4-AI-Assisted-Test-Engineering.md   # prompt, AI code, issues, fixes
│   └── Q5-AI-Debugging.md                   # failure, root cause, fix, rerun
├── evidence/                                # screenshots of runs (add here)
├── postman/Practical3_QueryParams.postman_collection.json
├── tests/
│   ├── ui/
│   │   ├── practical1-network-mocking.spec.ts   # Practical 1
│   │   └── q2-api-ui-integration.spec.ts        # Q2 API ↔ UI same outcome
│   ├── api/
│   │   ├── practical2-booking-chaining.spec.ts  # Practical 2
│   │   ├── practical3-query-params.spec.ts      # Practical 3 (Playwright mirror)
│   │   ├── practical4-query-params.spec.ts      # Practical 4
│   │   └── q1-negative-tests.spec.ts            # Q1 negative tests
│   └── q5-debug/q5-route-order.spec.ts          # Q5 before/after fix
├── utils/APIHelper.ts                       # reusable API + Faker helper
├── playwright.config.ts
└── .env.example                             # credentials template (.env is git-ignored)
```

## Setup and run

```bash
npm install
npx playwright install chromium
cp .env.example .env          # Windows: copy .env.example .env

npm test                      # all UI + API tests
npm run test:p1               # Practical 1
npm run test:p2               # Practical 2
npm run test:p4               # Practical 4
npm run test:q1               # Q1 negative tests
npm run test:q2               # Q2 integration
npm run q5:fail               # Q5 – reproduce failure
npm run q5:fixed              # Q5 – verify fix
npm run report                # open HTML report
```

## Mapping to the assignment

| Item | Where | What it shows |
|---|---|---|
| Practical 1 | `tests/ui/practical1-network-mocking.spec.ts` | `page.route()` + `route.fulfill()` mock of `**/api/v1/fruits`; `mockApple`, `mockMango` `toBeVisible()` |
| Practical 2 | `tests/api/practical2-booking-chaining.spec.ts` | POST → GET → /auth → DELETE (Cookie token) → GET 404; booking ID logged to console |
| Practical 3 | `postman/…collection.json` + `tests/api/practical3-query-params.spec.ts` | GET `/booking?firstname=Mary&lastname=Ericssson` with Params tab + tests |
| Practical 4 | `tests/api/practical4-query-params.spec.ts` + `utils/APIHelper.ts` | Faker data, POST, status/statusText/content-type, GET with query params, ID match |
| Q1 | Practicals 2–4 + `q1-negative-tests.spec.ts` | 5 negative tests; credentials from `.env` / GitHub Secrets |
| Q2 | `q2-api-ui-integration.spec.ts` | API response and UI list confirm the same fruit catalogue; API change reflected in UI |
| Q3 | `.github/workflows/playwright.yml` | install deps → typecheck → install browser → run tests → publish HTML report + results |
| Q4 | `docs/Q4-AI-Assisted-Test-Engineering.md` | prompt, AI draft, 5 issues found and fixed, final run |
| Q5 | `docs/Q5-AI-Debugging.md` + `tests/q5-debug/` | failure log, AI root-cause, fix, rerun |

## Practical 3 – Postman steps

1. Postman → **Import** → `postman/Practical3_QueryParams.postman_collection.json`
2. Open the request → **Params** tab shows `firstname = Mary`, `lastname = Ericssson`
3. **Send** → response body shows `[{ "bookingid": … }]`; **Test Results** tab shows the checks
4. Note: restful-booker resets its data about every 10 minutes, so the array can be empty `[]`

## CI/CD secrets (one-time)

GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**
- `API_USERNAME` = `admin`
- `API_PASSWORD` = `password123`

Then **Actions** tab → *Playwright Tests (UI + API)* → download the `playwright-html-report` artifact.

## Evidence checklist (`evidence/` folder)

- [ ] `p1-run.png`, `p2-run.png` (with booking ID in console), `p4-run.png`
- [ ] `p3-postman-params.png`, `p3-postman-response.png`
- [ ] `q1-negative.png`, `q2-integration.png`
- [ ] `q3-actions-green.png`
- [ ] `q4-final-run.png`
- [ ] `q5-failure.png`, `q5-after-fix.png`
