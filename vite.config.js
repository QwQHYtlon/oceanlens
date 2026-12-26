import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Local dev/preview has no Vercel serverless function. Serve an explicit
// "not configured" response so the AI page enters demo mode without a noisy
// 404 in the console (and Lighthouse stays clean). Production still uses
// api/chat.js on Vercel.
const demoChatStub = () => {
  const handler = (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')

    if (req.method === 'GET') {
      res.statusCode = 200
      res.end(
        JSON.stringify({ configured: false, model: 'demo', scope: 'ocean', streaming: false }),
      )
      return
    }

    if (req.method === 'POST') {
      req.resume()
      res.statusCode = 503
      res.end(
        JSON.stringify({
          success: false,
          code: 'AI_NOT_CONFIGURED',
          message:
            '本機 dev/preview 使用示範模式；若要測試即時 DeepSeek，請使用 Vercel 環境或 vercel dev。',
        }),
      )
      return
    }

    res.statusCode = 405
    res.setHeader('Allow', 'GET, POST')
    res.end(JSON.stringify({ success: false, code: 'METHOD_NOT_ALLOWED' }))
  }

  return {
    name: 'oceanlens-demo-chat-stub',
    configureServer(server) {
      server.middlewares.use('/api/chat', handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/chat', handler)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), demoChatStub()],
})
