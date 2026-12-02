/**
 * Next.js catch-all API route — mounts the ported Hono app (src/lib/server)
 * at /api so every endpoint the React client knows keeps its exact path,
 * envelope and error contract.
 */
import type { NextRequest } from 'next/server';
import { ensureApiReady, getApiApp } from '@/lib/server/api-app';
import { getEnv } from '@/lib/server/bindings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const executionContext = {
  waitUntil: () => {},
  passThroughOnException: () => {},
} as unknown as Parameters<ReturnType<typeof getApiApp>['fetch']>[2];

async function handler(req: NextRequest): Promise<Response> {
  await ensureApiReady();
  return getApiApp().fetch(req, getEnv(), executionContext);
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
  handler as OPTIONS,
  handler as HEAD,
};
