// Vercel serverless entry: every /api/* request is routed here (see vercel.json)
// and handled by the same Express app that server.ts runs locally.
import { createApp } from '../server.js';

const app = createApp();

export default app;
