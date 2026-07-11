/**
 * Module 2: Analyzing failed tests.
 *
 * Usage:
 *   npx playwright test          (runs the tests, including the intentionally failing problem_user one)
 *   npm run ai:analyze-failures  (analyzes reports/results.json)
 *
 * What it does:
 * 1. Reads the Playwright JSON report (reports/results.json).
 * 2. For each failed test, extracts: name, error message, stack trace.
 * 3. Sends this to the AI with a prompt asking for step-by-step reasoning:
 *    - Is this most likely a real application bug, a flaky test, or an environment issue?
 *    - What is the justification for this classification?
 *    - What is the suggested next action (e.g. fix selector, retry, file a bug)?
 * 4. Saves a readable report to reports/failure-analysis.md
 *
 * This is a practical implementation of the "self-healing insight" concept -
 * it doesn't fix tests automatically, but drastically cuts down the time
 * spent manually digging through logs and stack traces.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { askAI } from '../src/aiClient';

const SYSTEM_PROMPT = `You are an experienced QA engineer analyzing failed automated
tests in Playwright. For each failed test, based on the test name, error message,
and stack trace, reason step by step:

1. Identify the type of error (timeout, assertion failure, element not found, network error, etc.)
2. Assess the most likely cause - pick one of three categories:
   - REAL BUG: the application behaves contrary to expectations, not the test's fault
   - FLAKY TEST: the error looks transient/timing-related, might not reproduce on a rerun
   - TEST/ENVIRONMENT ISSUE: the test itself has a problem (wrong selector, wrong data, wrong configuration)
3. Briefly justify your classification.
4. Suggest a concrete next action.

Respond in markdown, one block per test, with a ### [test name] header.`;

interface FailedTestInfo {
  title: string;
  errorMessage: string;
  errorStack: string;
}

// The Playwright JSON reporter nests tests as suites -> specs -> tests -> results.
// This function recursively walks the structure and extracts only the failed tests.
function extractFailedTests(suite: any, collected: FailedTestInfo[] = []): FailedTestInfo[] {
  for (const spec of suite.specs || []) {
    for (const test of spec.tests || []) {
      for (const result of test.results || []) {
        if (result.status === 'failed' || result.status === 'timedOut') {
          collected.push({
            title: spec.title,
            errorMessage: result.error?.message || 'no error message',
            errorStack: (result.error?.stack || '').slice(0, 1500), // cap the stack length
          });
        }
      }
    }
  }
  for (const nestedSuite of suite.suites || []) {
    extractFailedTests(nestedSuite, collected);
  }
  return collected;
}

async function main() {
  const reportPath = 'reports/results.json';

  if (!existsSync(reportPath)) {
    console.error(
      `${reportPath} not found. Run the tests first: npx playwright test`
    );
    process.exit(1);
  }

  const report = JSON.parse(readFileSync(reportPath, 'utf-8'));
  const failedTests: FailedTestInfo[] = [];
  for (const suite of report.suites || []) {
    extractFailedTests(suite, failedTests);
  }

  if (failedTests.length === 0) {
    console.log('✅ No failed tests - nothing to analyze.');
    return;
  }

  console.log(`Found ${failedTests.length} failed tests. Analyzing...\n`);

  const userPrompt = failedTests
    .map(
      (t, i) =>
        `Test ${i + 1}: "${t.title}"\nError message: ${t.errorMessage}\nStack trace (truncated):\n${t.errorStack}`
    )
    .join('\n\n---\n\n');

  const analysis = await askAI(SYSTEM_PROMPT, userPrompt, 3000);

  const outputPath = 'reports/failure-analysis.md';
  writeFileSync(outputPath, `# Failed test analysis\n\n${analysis}\n`);

  console.log(analysis);
  console.log(`\n✅ Saved to ${outputPath}`);
}

main().catch((err) => {
  console.error('Error while analyzing failures:', err);
  process.exit(1);
});
