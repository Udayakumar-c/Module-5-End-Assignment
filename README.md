# Module-End Assignment 5
**Advanced UI Automation, API Testing, Integration, CI/CD and AI-Assisted Testing**
 Stack: Playwright · TypeScript · Faker · Postman · GitHub Actions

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

- [x] Practical 1: `P1-01_Test_Execution.png`, `P1-02_HTML report.png`, `P1-03_Mock_Data.png`, `Practical1_HTML_Report/`
- [x] Practical 2: `P2_01_Test_Execution.png`, `P2_02_HTML report.png`, `P2-03_Booking_ID.png`
- [x] Practical 3: `P3_01_Postman_Query_Params.png`, `P3_02_Postman_Query_Params.png`, `P3_03_Postman_Booking_ID_Verification.png`
- [x] Practical 4: `P4_01_Test_Execution.png`, `P4_02_HTML report.png`, `P4_03_POST_Request_Response.png`, `P4_04_GET_Booking_ID_Verification.png`
- [x] Practical 5: `P5_01_Test_Execution.png`, `P5_02_HTML report.png`, `Practical_04_05_Terminal_Test_Results.png`
- [x] Q1: `Q1_01_Test_Execution.png`, `Q1_02_HTML_Report.png`
- [x] Q2: `Q2_01_Test_Execution.png`, `Q2_02_HTML_Report.png`, `Q2_03_API_UI_Match.png`, `Q2_04_Added_Fruit_In_UI.png`
- [x] Q3: `Q3_01_Actions_Run_List.png`, `Q3_02_Run_Summary_Success.png`, `Q3_03_Job_Steps_Passed.png`, `Q3_04_Test_Log_Passed.png`, `Q3_05_Secrets_Configured.png`
- [x] Q4: `Q4_01_AI_Prompt.png`, `Q4_02_Final_Run.png`, `Q4_03_Final_HTML_Report.png`
- [x] Q5: `Q5_01_Failure_Terminal.png`, `Q5_02_Before_Fix_Report.png`, `Q5_03_Before_Fix_Trace_Viewer.png`, `Q5_04_Before_Fix_Trace_Viewer.png`, `Q5_05_After_Fix_Passed_Report.png`, `Q5_06_After_Fix_Mocked_UI.png`, `Q5_07_After_Fix_Terminal.png`
