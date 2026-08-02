// test_llm_client.mjs – Quick smoke test for the Groq AI client
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.VITE_GROQ_API_KEY;
const model  = process.env.VITE_GROQ_MODEL ?? 'llama3-8b-8192';

if (!apiKey) {
  console.error('❌ VITE_GROQ_API_KEY not found in .env');
  process.exit(1);
}

(async () => {
  try {
    const { callModel } = await import('./src/lib/llmClient.ts');
    const reply = await callModel(
      [{ role: 'user', content: 'Say hello in one sentence.' }],
      { apiKey, model, temperature: 0.7, max_tokens: 256 }
    );
    console.log('✅ Groq reply:', reply);
  } catch (e) {
    console.error('❌ LLM call failed:', e.message ?? e);
  }
})();
