import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import 'dotenv/config';

/**
 * Universal access layer for the LLM.
 *
 * Why this exists: Anthropic (Claude) has no persistent free API tier -
 * every call is paid from the first token. Google Gemini has a free tier
 * (no credit card required), so this file lets you use Gemini for free
 * while learning/experimenting with prompting, and switch to Claude later
 * with a single .env variable, without changing any code in ai-helpers/.
 *
 * Set in .env:
 *   AI_PROVIDER=gemini     -> free, requires GEMINI_API_KEY
 *   AI_PROVIDER=anthropic  -> paid, requires ANTHROPIC_API_KEY
 */

const PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();

// Gemini exposes an OpenAI-compatible layer - this lets us use the regular
// "openai" SDK instead of a separate Google library.
// Docs: https://ai.google.dev/gemini-api/docs/openai
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929';

export const MODEL = PROVIDER === 'gemini' ? GEMINI_MODEL : ANTHROPIC_MODEL;
export const ACTIVE_PROVIDER = PROVIDER;

function getGeminiClient(): OpenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'AI_PROVIDER=gemini, but GEMINI_API_KEY is missing from .env. Get a free key at https://ai.google.dev (Get API Key).'
    );
  }
  return new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: GEMINI_BASE_URL,
  });
}

function getAnthropicClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      'AI_PROVIDER=anthropic, but ANTHROPIC_API_KEY is missing from .env. Get a key at https://console.anthropic.com (paid, no free tier).'
    );
  }
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

/**
 * Sends a single prompt to the currently selected provider (Gemini or Claude)
 * and returns the plain text response. The rest of the code (ai-helpers/*)
 * doesn't need to know which provider is actually answering.
 */
export async function askAI(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 2000
): Promise<string> {
  if (PROVIDER === 'gemini') {
    const client = getGeminiClient();
    const response = await client.chat.completions.create({
      model: GEMINI_MODEL,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });
    return response.choices[0]?.message?.content ?? '';
  }

  const client = getAnthropicClient();
  const response = await client.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });
  return response.content
    .filter((block) => block.type === 'text')
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('\n');
}
