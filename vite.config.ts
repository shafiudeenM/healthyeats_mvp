import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * In dev mode only: injects a minimal script so the dev proxy path works.
 * In production the key is handled server-side by the Netlify function.
 */
function injectEnvPlugin(): Plugin {
  let groqModel = 'llama-3.3-70b-versatile'

  return {
    name: 'inject-env-globals',
    configResolved(config) {
      groqModel = config.env['VITE_GROQ_MODEL'] ?? 'llama-3.3-70b-versatile'
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        // Only inject the model — key is handled by the proxy, never in browser
        const script = `<script>window.__GROQ_MODEL__ = ${JSON.stringify(groqModel)};</script>`
        return html.replace('</head>', `${script}\n</head>`)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), injectEnvPlugin()],

    server: {
      proxy: {
        // In dev: /api/groq → Groq API (key added here in Node, never the browser)
        '/api/groq': {
          target: 'https://api.groq.com',
          changeOrigin: true,
          rewrite: () => '/openai/v1/chat/completions',
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const key = env['VITE_GROQ_API_KEY'] ?? ''
              proxyReq.setHeader('Authorization', `Bearer ${key}`)
              proxyReq.setHeader('Content-Type', 'application/json')
            })
          },
        },
      },
    },
  }
})
