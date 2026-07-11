# AI-Augmented QA Portfolio

Portfolio project combining end-to-end automation in **Playwright + TypeScript**
with three modules that use an **LLM (Gemini or Claude API, your choice)** to
support day-to-day QA work.

Application under test: [SauceDemo](https://www.saucedemo.com) — a public,
stable demo app built specifically for practicing automation, so anyone can
clone this repo and run the tests immediately without any extra test
environment setup.

## Why this project

Most QA portfolios stop at "I wrote some tests in Playwright." This project
shows something more: how to actually use an LLM in a tester's daily
workflow, instead of just "pasting a prompt into ChatGPT." The three modules
address three concrete, recurring problems in QA work:

| Problem | Module | What it does |
|---|---|---|
| Writing test cases from a user story takes time | `generateTests.ts` | Generates a full set of test cases (happy path + edge cases) from a requirement description |
| Manually creating test data for edge cases is tedious | `generateTestData.ts` | Generates a set of test data in JSON, ready to use in parameterized tests |
| Debugging failed tests takes a long time | `analyzeFailures.ts` | Analyzes failed tests and classifies them: real bug / flaky test / test error |

## Architecture

```
ai-qa-portfolio/
├── tests/                    # Playwright tests (spec files)
│   ├── login.spec.ts
│   ├── cart.spec.ts
│   └── checkout.spec.ts
├── src/
│   ├── pages/                 # Page Object Model
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   └── CheckoutPage.ts
│   ├── fixtures/
│   │   └── users.ts           # SauceDemo test account data
│   └── aiClient.ts             # universal client (Gemini/Claude, switched via .env)
├── ai-helpers/                 # the three AI modules described above
│   ├── generateTests.ts
│   ├── generateTestData.ts
│   └── analyzeFailures.ts
├── reports/                    # generated reports land here (gitignored)
├── playwright.config.ts
└── .env.example
```

Tests use the **Page Object Model** — page interaction logic is separated
from assertions in the tests, which makes maintenance easier when the UI
changes.

## Getting started

### 1. Install

```bash
npm install
npx playwright install chromium
```

### 2. Configure the AI provider

```bash
cp .env.example .env
```

The project supports two LLM providers for the modules in `ai-helpers/`,
switched with a single `AI_PROVIDER` variable in `.env`:

| Provider | Cost | Key |
|---|---|---|
| `gemini` (default) | Free, no credit card | [ai.google.dev](https://ai.google.dev) → "Get API Key" |
| `anthropic` | Paid from the first token | [console.anthropic.com](https://console.anthropic.com) |

`AI_PROVIDER=gemini` is set by default — just fill in `GEMINI_API_KEY` in
`.env` and the AI modules start working for free. If you prefer Claude, set
`AI_PROVIDER=anthropic` and fill in `ANTHROPIC_API_KEY`.

The Playwright tests themselves (`npm test`) work independently of this
configuration — an API key is only needed for the modules in `ai-helpers/`.

### 3. Run the Playwright tests

```bash
npm test              # headless mode
npm run test:headed   # with a visible browser
npm run test:ui       # Playwright's interactive UI mode
npm run report         # opens the HTML report from the last run
```

One test (`cart.spec.ts` → `problem_user` → "Remove doesn't work") is
**deliberately left failing** — it demonstrates a verified quirk of the
`problem_user` account on SauceDemo (the "Remove" button on the product list
doesn't actually remove the item from the cart) and serves as material for
the failure-analysis module.

### 4. AI modules

```bash
npm run ai:generate-tests     # generates test cases from a sample user story
npm run ai:generate-data      # generates test data for the checkout form
npm run ai:analyze-failures   # analyzes the results of the latest test run
```

Suggested demo order: run `npm test` first (to produce `reports/results.json`),
then `npm run ai:analyze-failures`.

## What this demonstrates

- **Solid automation fundamentals**: Page Object Model, Playwright
  configuration, tests covering happy path, validation, and edge cases.
- **Practical LLM integration (Gemini/Claude)**: not a "hello world" demo,
  but three real use cases with concrete, structured prompting (clear output
  format instructions, few-shot examples via JSON structure, step-by-step
  reasoning for failure classification).
- **Awareness of AI's limitations**: the failure-analysis module doesn't
  automatically "fix" tests — it gives a diagnosis and a suggestion, leaving
  the decision to a human. This is a deliberate approach, in line with how
  the QA industry approaches AI in 2026: as decision support, not a
  replacement for the engineer.

## Possible extensions (not planned for this version)

- CI/CD (GitHub Actions) running tests on every push.
- Visual regression testing (e.g. Playwright's built-in screenshot comparison).
- Extending the failure-analysis module to automatically create a ticket
  (e.g. via the Jira API) based on a "REAL BUG" classification.
