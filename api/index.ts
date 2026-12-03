// Vercel serverless entry: every /api/* request is routed here (see vercel.json)
// and handled by the same Express app that server.ts runs locally.
import type { IncomingMessage, ServerResponse } from 'node:http';

const appPromise = import('../server.js').then((mod) => mod.createApp());

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  let app;
  try {
    app = await appPromise;
  } catch (err) {
    console.error('[api] server failed to start:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Server failed to start.', detail: String(err).slice(0, 300) }));
    return;
  }
  app(req as any, res as any);
}
