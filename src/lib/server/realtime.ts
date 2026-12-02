/**
 * Realtime fan-out shim for the Next.js runtime.
 *
 * The Cloudflare Worker pushed events through a Durable Object holding live
 * WebSocket connections. Next.js route handlers cannot hold WebSockets, so
 * every route module's `emit()` call becomes a no-op here — nothing breaks,
 * clients simply pick up new messages/notifications through the same REST
 * endpoints they already poll (react-query refetches on focus and after
 * every mutation).
 *
 * Writes still go through REST (the durability rule from the Worker port),
 * so no data is lost — only live push delivery is deferred.
 */
import type { Env } from './types';

export interface EmitOptions {
  userIds?: string[];
  room?: string;
  exceptUserId?: string | null;
}

export async function emit(
  _env: Env,
  _event: string,
  _payload: unknown,
  _opts: EmitOptions = {},
): Promise<void> {
  /* Intentionally empty — see module docblock. */
}
