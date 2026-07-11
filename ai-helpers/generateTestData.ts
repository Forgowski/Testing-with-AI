/**
 * Module 3: Generating test data for parameterized tests.
 *
 * Usage: npm run ai:generate-data
 *
 * What it does:
 * 1. Describes the fields of a form (e.g. checkout: firstName, lastName, postalCode).
 * 2. Asks the AI to generate a set of test data covering edge cases
 *    (empty fields, special characters, unicode, very long strings, etc.)
 * 3. Enforces JSON output, so the data can be loaded directly as
 *    parameterized test cases in Playwright (test.each / for-loop).
 *
 * This demonstrates: structured LLM output (not prose), ready for
 * direct consumption by test code.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { askAI } from '../src/aiClient';

const SYSTEM_PROMPT = `You are a test data generator for QA automation.
You return ONLY valid JSON, with no text before or after, and no markdown
code fence (no \`\`\`json). The response structure is an array of objects:

[
  {
    "caseName": "short description of the case",
    "input": { "firstName": "...", "lastName": "...", "postalCode": "..." },
    "expectedResult": "valid" | "invalid",
    "reason": "brief explanation of why valid/invalid"
  }
]

CRITICAL FORMAT RULES:
- All values must be literal JSON values (string, number, boolean).
- NEVER use expressions or function calls in values, e.g. "a".repeat(305),
  string.repeat(), or any JavaScript/Python code. JSON does not support
  code - only static values.
- For very long strings (e.g. 300+ characters), WRITE THEM OUT LITERALLY,
  character by character, as a single string literal in quotes. If that's
  too impractical, use a shorter representative string instead (e.g. 60-80
  characters) and explain in the "reason" field that it represents a longer
  input in practice (e.g. "reason": "Simulates a 300+ character input - in a
  production test use 'x'.repeat(300) in the Playwright test code, not in
  the test data").

Cover: happy path, empty fields, whitespace, special characters (SQL-injection-like
strings, HTML tags), unicode (e.g. accented characters, emoji), very long strings,
digits-only where text is expected.`;

const FORM_DESCRIPTION = `The checkout form in SauceDemo has three required text
fields: firstName, lastName, postalCode. All three fields require a non-empty
value - that is the only client-side validation (there is no postal code format
validation).
Generate 10 test cases.`;

interface TestCase {
  caseName: string;
  input: Record<string, string>;
  expectedResult: 'valid' | 'invalid';
  reason: string;
}

async function main() {
  console.log('Generating test data for the checkout form...\n');

  const rawResult = await askAI(SYSTEM_PROMPT, FORM_DESCRIPTION);

  let testCases: TestCase[];
  try {
    // Safety net in case the model adds a code fence anyway
    const cleaned = rawResult.replace(/```json|```/g, '').trim();
    testCases = JSON.parse(cleaned);
  } catch (err) {
    console.error('Failed to parse the response as JSON.');
    console.error(
      'Most common cause: the model inserted an expression/code (e.g. "a".repeat(300)) instead of a literal string - JSON does not support code.'
    );
    console.error('Raw model response:\n', rawResult);
    throw err;
  }

  mkdirSync('reports', { recursive: true });
  const outputPath = 'reports/generated-test-data.json';
  writeFileSync(outputPath, JSON.stringify(testCases, null, 2));

  console.log(`Generated ${testCases.length} test cases:\n`);
  testCases.forEach((tc, i) => {
    console.log(`${i + 1}. ${tc.caseName} → ${tc.expectedResult} (${tc.reason})`);
  });

  console.log(`\n✅ Saved to ${outputPath}`);
  console.log('Run the tests to use them: npx playwright test checkoutData.spec.ts');
}

main().catch((err) => {
  console.error('Error while generating test data:', err);
  process.exit(1);
});
