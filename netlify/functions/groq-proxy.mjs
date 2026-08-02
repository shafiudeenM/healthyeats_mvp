// netlify/functions/groq-proxy.mjs
// Serverless proxy: receives requests from the browser, adds the secret
// API key server-side, and forwards to Groq. Key never touches the browser.

export default async (request) => {
  // Only allow POST
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: { message: 'GROQ_API_KEY not configured on server' } }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const body = await request.text();

  const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body,
  });

  const responseBody = await groqResponse.text();

  return new Response(responseBody, {
    status: groqResponse.status,
    headers: {
      'Content-Type': groqResponse.headers.get('Content-Type') ?? 'application/json',
    },
  });
};

export const config = {
  path: '/api/groq',   // reachable at /api/groq from the browser
};
