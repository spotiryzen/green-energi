import type { IncomingMessage, ServerResponse } from 'http';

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

async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<
      string,
      unknown
    >;
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const body = await readJsonBody(req);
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
    sendJson(res, 400, { error: 'chatInput is required' });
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
      res.statusCode = upstream.status;
      res.setHeader('Content-Type', contentType || 'text/plain; charset=utf-8');
      res.end(rawText);
      return;
    }

    if (contentType.includes('application/json')) {
      try {
        sendJson(res, 200, JSON.parse(rawText));
        return;
      } catch {
        // Fall through to wrapped output
      }
    }

    sendJson(res, 200, { output: rawText });
  } catch (err) {
    clearTimeout(timeoutId);
    const isAbort = err instanceof Error && err.name === 'AbortError';
    sendJson(res, isAbort ? 504 : 502, {
      error: isAbort
        ? 'Upstream n8n webhook timed out'
        : 'Failed to reach n8n webhook',
    });
  }
}
