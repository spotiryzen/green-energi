import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_N8N_WEBHOOK =
  'https://n8n-n8n.awzz6p.easypanel.host/webhook/green-tech-faq';

function isValidWebhookUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/faq', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const chatInput =
      typeof body.chatInput === 'string' ? body.chatInput.trim() : '';
    const sessionId =
      typeof body.sessionId === 'string' ? body.sessionId : 'default-session';
    const source =
      typeof body.source === 'string' ? body.source : 'green-tech-landing-page';
    const targetUrl = isValidWebhookUrl(body.webhookUrl)
      ? body.webhookUrl.trim()
      : DEFAULT_N8N_WEBHOOK;

    if (!chatInput) {
      res.status(400).json({ error: 'chatInput is required' });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    try {
      const upstream = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatInput, sessionId, source }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const contentType = upstream.headers.get('content-type') || '';
      const rawText = await upstream.text();

      if (!upstream.ok) {
        res.status(upstream.status).send(rawText);
        return;
      }

      if (contentType.includes('application/json')) {
        try {
          res.status(200).json(JSON.parse(rawText));
          return;
        } catch {
          // Fall through to plain text
        }
      }

      res.status(200).json({ output: rawText });
    } catch (err) {
      clearTimeout(timeoutId);
      const isAbort = err instanceof Error && err.name === 'AbortError';
      res.status(isAbort ? 504 : 502).json({
        error: isAbort
          ? 'Upstream n8n webhook timed out'
          : 'Failed to reach n8n webhook',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
