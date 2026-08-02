// scripts/inject-env.mjs
// Creates a ready-to-deploy folder for Netlify drag-and-drop deployment.
// The GROQ API key is NOT baked into the HTML — it lives in Netlify env vars.
// Run: npm run deploy  →  drag "deploy/" folder to Netlify

import { readFileSync, writeFileSync, cpSync, mkdirSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { config } from 'dotenv';

// Load .env for the model name only
config();

const ROOT  = process.cwd();
const OUT   = join(ROOT, 'deploy');
const model = process.env.VITE_GROQ_MODEL ?? 'llama-3.3-70b-versatile';

// Clean and recreate deploy/ folder
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// Files and folders to copy
const items = [
  'assets',
  'public',
  'netlify',           // include the serverless function
  'sw.js',
  'registersw.js',
  'manifest.webmanifest',
  '_redirects',
  'apple-touch-icon.png',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'logo.jpg',
  'logo-gradient.png',
];

for (const item of items) {
  const src = join(ROOT, item);
  const dst = join(OUT, item);
  if (existsSync(src)) cpSync(src, dst, { recursive: true });
}

// Read index.html from source and inject only the model (NOT the key)
const srcHtml  = readFileSync(join(ROOT, 'index.html'), 'utf-8');
const htmlPath = join(OUT, 'index.html');

const modelScript = `<script>window.__GROQ_MODEL__ = ${JSON.stringify(model)};</script>`;
const updated = srcHtml.includes('window.__GROQ_MODEL__')
  ? srcHtml
  : srcHtml.replace('</head>', `${modelScript}\n</head>`);

writeFileSync(htmlPath, updated, 'utf-8');

// Also write a netlify.toml into deploy/
const toml = `[build]
  publish = "."

[[redirects]]
  from = "/api/groq"
  to   = "/.netlify/functions/groq-proxy"
  status = 200

[[redirects]]
  from = "/*"
  to   = "/index.html"
  status = 200
`;
writeFileSync(join(OUT, 'netlify.toml'), toml, 'utf-8');

console.log('');
console.log('✅ Secure deploy folder ready!');
console.log(`   📁 Folder  : ./deploy/`);
console.log(`   🤖 Model   : ${model}`);
console.log(`   🔑 API Key : stays on Netlify server (not in browser code)`);
console.log('');
console.log('👉 Steps:');
console.log('   1. Drag "deploy/" folder to Netlify → your site → Deploys tab');
console.log('   2. Go to Netlify → Site Config → Environment Variables');
console.log('   3. Add: GROQ_API_KEY = your-api-key');
console.log('   4. Redeploy (or it will pick up on next deploy)');
