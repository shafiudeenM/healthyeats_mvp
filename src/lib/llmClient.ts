// src/lib/llmClient.ts
// Groq AI client using the OpenAI-compatible REST endpoint.
// API key can be supplied directly (for tests/Node) or read from Vite env vars.

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface CallModelOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
  /** Directly supply the API key (useful in Node test scripts). */
  apiKey?: string;
}

/**
 * Call the Groq chat completions endpoint.
 * @param messages - Array of chat messages
 * @param options  - Optional model / generation parameters
 */
export async function callModel(
  messages: ChatMessage[],
  options: CallModelOptions = {}
): Promise<string> {
  // Resolve API key: direct param → Vite env → Node env (via globalThis)
  let apiKey = options.apiKey;

  if (!apiKey) {
    // Try Vite's import.meta.env (only available in Vite/browser context)
    try {
      // @ts-expect-error — import.meta.env is injected by Vite; ts-node won't know it
      apiKey = import.meta.env?.VITE_GROQ_API_KEY as string | undefined;
    } catch {
      // Not in a Vite environment
    }
  }

  if (!apiKey) {
    // Fallback: Node.js process.env (test scripts)
    const proc = (globalThis as Record<string, unknown>).process as
      | { env?: Record<string, string> }
      | undefined;
    apiKey = proc?.env?.['VITE_GROQ_API_KEY'];
  }

  if (!apiKey) {
    throw new Error('[llmClient] VITE_GROQ_API_KEY is not set');
  }

  // Resolve model
  let model = options.model;
  if (!model) {
    try {
      // @ts-expect-error — Vite env
      model = (import.meta.env?.VITE_GROQ_MODEL as string | undefined) ?? DEFAULT_MODEL;
    } catch {
      const proc = (globalThis as Record<string, unknown>).process as
        | { env?: Record<string, string> }
        | undefined;
      model = proc?.env?.['VITE_GROQ_MODEL'] ?? DEFAULT_MODEL;
    }
  }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens ?? 1024,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`[llmClient] Groq API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  return (data.choices?.[0]?.message?.content as string) ?? '';
}
