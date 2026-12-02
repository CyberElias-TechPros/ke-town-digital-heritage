/**
 * Runtime bindings for the Next.js API: database client, media store,
 * rate-limit cache and environment variables.
 *
 * Singleton-cached on globalThis so hot reloads and per-request handler
 * invocation reuse the same libsql client and media store.
 */
import { createClient, type Client } from '@libsql/client';
import { readFile, writeFile, mkdir, stat, open, unlink } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { D1LibsqlAdapter } from './lib/db';
import type { Env, KVNamespace, R2Bucket, R2Range, R2StoredObject, R2HttpMetadata } from './types';

/* ------------------------------- kv (memory) ------------------------------- */

interface KvEntry {
  value: string;
  expiresAt: number | null;
}

class MemoryKv implements KVNamespace {
  private store = new Map<string, KvEntry>();

  private keyOf(key: string) {
    // Bucket per process; prefix keeps namespaces readable in dev tools.
    return `kv:${key}`;
  }

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(this.keyOf(key));
    if (!entry) return null;
    if (entry.expiresAt !== null && entry.expiresAt < Date.now()) {
      this.store.delete(this.keyOf(key));
      return null;
    }
    return entry.value;
  }

  async put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void> {
    this.store.set(this.keyOf(key), {
      value,
      expiresAt: opts?.expirationTtl ? Date.now() + opts.expirationTtl * 1000 : null,
    });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(this.keyOf(key));
  }
}

/* ----------------------------- media (filesystem) -------------------------- */

const MIME_BY_EXT: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  pdf: 'application/pdf',
};

interface MediaMeta extends R2HttpMetadata {
  etag?: string;
  customMetadata?: Record<string, string>;
}

function streamToWeb(path: string, start?: number, length?: number): ReadableStream {
  const node =
    start !== undefined
      ? createReadStream(path, { start, end: start + (length ?? 0) - 1 })
      : createReadStream(path);
  return Readable.toWeb(node) as unknown as ReadableStream;
}

/**
 * Filesystem-backed stand-in for the Worker's R2 bucket. Metadata lives in a
 * `.meta.json` sidecar next to each object. Swap this class for a real R2/S3
 * client when you outgrow a single server (see README → Media storage).
 */
class FsMedia implements R2Bucket {
  constructor(private readonly root: string) {}

  private pathFor(key: string): string {
    // Defensive: never escape the media root.
    const safe = key.replace(/\.\./g, '').replace(/^\/+/, '');
    return join(this.root, safe);
  }

  private metaPathFor(key: string): string {
    return `${this.pathFor(key)}.meta.json`;
  }

  private async readMeta(key: string): Promise<MediaMeta | null> {
    try {
      return JSON.parse(await readFile(this.metaPathFor(key), 'utf8')) as MediaMeta;
    } catch {
      return null;
    }
  }

  async put(
    key: string,
    value: ArrayBuffer | Uint8Array,
    opts?: { httpMetadata?: R2HttpMetadata; customMetadata?: Record<string, string> },
  ): Promise<void> {
    const path = this.pathFor(key);
    await mkdir(dirname(path), { recursive: true });
    const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
    await writeFile(path, bytes);

    const meta: MediaMeta = {
      contentType:
        opts?.httpMetadata?.contentType ??
        MIME_BY_EXT[key.split('.').pop()?.toLowerCase() ?? ''] ??
        'application/octet-stream',
      cacheControl: opts?.httpMetadata?.cacheControl ?? 'public, max-age=31536000, immutable',
      etag: `"${key.length}:${bytes.length}"`,
      customMetadata: opts?.customMetadata,
    };
    await writeFile(this.metaPathFor(key), JSON.stringify(meta));
  }

  async get(key: string, opts?: { range?: R2Range }): Promise<R2StoredObject | null> {
    const path = this.pathFor(key);
    let info;
    try {
      info = await stat(path);
    } catch {
      return null;
    }
    const meta = await this.readMeta(key);
    const size = info.size;

    return {
      body: opts?.range
        ? streamToWeb(path, opts.range.offset, opts.range.length ?? size - opts.range.offset)
        : streamToWeb(path),
      size,
      httpEtag: meta?.etag ?? `"${key}:${size}"`,
      httpMetadata: meta ? { contentType: meta.contentType, cacheControl: meta.cacheControl } : undefined,
      writeHttpMetadata(headers: Headers) {
        if (meta?.contentType) headers.set('content-type', meta.contentType);
        if (meta?.cacheControl) headers.set('cache-control', meta.cacheControl);
      },
    };
  }

  async delete(key: string): Promise<void> {
    try {
      await unlink(this.pathFor(key));
    } catch {
      /* already gone */
    }
    try {
      await unlink(this.metaPathFor(key));
    } catch {
      /* already gone */
    }
  }
}

/* ------------------------------- singleton env ------------------------------ */

const here = dirname(fileURLToPath(import.meta.url));
/** Repo root regardless of where the process was started from. */
const projectRoot = resolve(here, '..', '..', '..');

function envVar(name: string): string | undefined {
  const v = process.env[name];
  return v === undefined || v === '' ? undefined : v;
}

async function createDatabaseClient(): Promise<Client> {
  const url = envVar('DATABASE_URL') ?? 'file:./.data/ke-town.db';
  if (url.startsWith('file:')) {
    // Resolve relative file URLs against the project root so `npm run dev`
    // from any cwd lands in the same database.
    const filePath = resolve(projectRoot, url.slice('file:'.length));
    await mkdir(dirname(filePath), { recursive: true });
    return createClient({ url: `file:${filePath}` });
  }
  return createClient({ url });
}

export function getEnv(): Env {
  const g = globalThis as typeof globalThis & { __keEnv?: Env };
  if (!g.__keEnv) {
    g.__keEnv = {
      DB: null as unknown as Env['DB'], // replaced immediately below
      MEDIA: new FsMedia(
        resolve(projectRoot, envVar('MEDIA_DIR') ?? './.data/media'),
      ),
      CACHE: new MemoryKv(),
      JWT_SECRET: envVar('JWT_SECRET'),
      JWT_TTL_SECONDS: envVar('JWT_TTL_SECONDS'),
      APP_NAME: envVar('APP_NAME') ?? envVar('NEXT_PUBLIC_APP_NAME'),
      APP_URL: envVar('APP_URL'),
      UPLOAD_MAX_BYTES: envVar('UPLOAD_MAX_BYTES'),
      DEFAULT_CURRENCY: envVar('DEFAULT_CURRENCY'),
      ADMIN_EMAIL: envVar('ADMIN_EMAIL'),
      EXPOSE_RESET_TOKEN: envVar('EXPOSE_RESET_TOKEN'),
      RATE_LIMIT_DISABLED: envVar('RATE_LIMIT_DISABLED'),
      RATE_LIMIT_MULTIPLIER: envVar('RATE_LIMIT_MULTIPLIER'),
    };
  }
  return g.__keEnv;
}

/**
 * Attaches the (singleton) database client to the env. Kept separate so that
 * importing `bindings.ts` — even at build time — never opens a connection.
 */
export async function initDatabase(env: Env): Promise<void> {
  if (env.DB) return;
  const client = await createDatabaseClient();
  env.DB = new D1LibsqlAdapter(client);
  (globalThis as typeof globalThis & { __keDbClient?: Client }).__keDbClient = client;
}
