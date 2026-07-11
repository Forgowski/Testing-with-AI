/**
 * Module 1: Generating test cases from a user story.
 *
 * Usage: npm run ai:generate-tests
 * (optionally pass your own user story as a quoted argument)
 *
 * What it does:
 * 1. Takes a user story / acceptance criteria as input.
 * 2. Asks the AI to generate a complete set of test cases
 *    (happy path, edge cases, validation errors).
 * 3. Saves the result as readable markdown in reports/generated-test-cases.md
 *
 * This demonstrates: the ability to structure prompts for a specific,
 * repeatable output format - not just "pasting a prompt into a chat".
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { askAI } from '../src/aiClient';

const SYSTEM_PROMPT = `You are an experienced QA engineer specializing in designing
test cases. Based on a user story, you generate complete, practical test cases
ready to be implemented in Playwright.

Rules:
- Always cover: happy path, edge cases, validation errors, and authorization errors if applicable.
- Each test case has: a title, numbered steps, and an expected result.
- Be specific - provide example data values, not vague statements like "invalid data".
- Respond ONLY in markdown, using ### headers for each test case.
- Do not add any introduction or summary - only the list of test cases.`;

const DEFAULT_USER_STORY = `As a logged-in user I want to add a product to my cart,
so that I can purchase it later. The "Add to cart" button is visible next to every
product on the list. After adding a product, the cart counter in the top right corner
should increase by 1, and the button should change to "Remove".`;

async function main() {
  const userStory = process.argv[2] || DEFAULT_USER_STORY;

  console.log('Generating test cases for user story:\n');
  console.log(userStory);
  console.log('\n---\n');

  const result = await askAI(SYSTEM_PROMPT, userStory);

  mkdirSync('reports', { recursive: true });
  const outputPath = 'reports/generated-test-cases.md';
  writeFileSync(outputPath, `# Generated test cases\n\n${result}\n`);

  console.log(result);
  console.log(`\n✅ Saved to ${outputPath}`);
}

main().catch((err) => {
  console.error('Error while generating tests:', err);
  process.exit(1);
});
