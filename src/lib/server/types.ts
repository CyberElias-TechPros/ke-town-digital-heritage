/**
 * KE Town API — runtime type contracts for the Next.js server.
 *
 * Ported from the Cloudflare Worker's `types.ts`. The platform bindings
 * (D1 / R2 / KV) are replaced with minimal interfaces that the Next.js
 * adapters in `bindings.ts` implement — every route module keeps working
 * against the exact same shapes it was written for.
 */

/* --------------------------- database (D1-like) --------------------------- */

export type BindValue = string | number | boolean | null | Uint8Array;

export interface D1Meta {
  duration?: number;
  changes?: number;
  last_row_id?: number;
  [k: string]: unknown;
}

export interface D1Result<T = Record<string, unknown>> {
  results?: T[];
  success: boolean;
  meta: D1Meta;
}

export interface D1PreparedStatement {
  bind(...values: BindValue[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

/* ------------------------------ media (R2-like) --------------------------- */

export interface R2Range {
  offset: number;
  length?: number;
}

export interface R2HttpMetadata {
  contentType?: string;
  cacheControl?: string;
}

export interface R2StoredObject {
  body: ReadableStream;
  size: number;
  httpEtag: string;
  httpMetadata: R2HttpMetadata | undefined;
  writeHttpMetadata(headers: Headers): void;
}

export interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array,
    opts?: { httpMetadata?: R2HttpMetadata; customMetadata?: Record<string, string> },
  ): Promise<void>;
  get(key: string, opts?: { range?: R2Range }): Promise<R2StoredObject | null>;
  delete(key: string): Promise<void>;
}

/* ------------------------------- cache (KV-like) -------------------------- */

export interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

/* --------------------------------- app env -------------------------------- */

export interface Env {
  /** libsql-backed SQLite database (local file in dev, Turso in production) */
  DB: D1Database;
  /** Uploaded user media (filesystem shim locally, swap for R2/S3 in prod) */
  MEDIA: R2Bucket;
  /** Rate limits, cached counters, notification prefs */
  CACHE: KVNamespace;

  JWT_SECRET?: string;
  JWT_TTL_SECONDS?: string;
  APP_NAME?: string;
  APP_URL?: string;
  UPLOAD_MAX_BYTES?: string;
  DEFAULT_CURRENCY?: string;
  ADMIN_EMAIL?: string;
  EXPOSE_RESET_TOKEN?: string;
  /** Set to "1" in local dev to let the e2e suite run back to back. */
  RATE_LIMIT_DISABLED?: string;
  /** Scales every limit up (e.g. "5") without disabling the guard. */
  RATE_LIMIT_MULTIPLIER?: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  username: string | null;
  role: string;
  accountStatus: string;
  emailVerified: boolean;
  avatar: string;
  bio: string;
  location: string;
  phone: string;
  coverImage: string;
  language: string;
  timezone: string;
  profileVisibility: string;
  allowMessages: boolean;
  showOnlineStatus: boolean;
  verified: boolean;
  isSeller: boolean;
  shopName: string;
  shopDescription: string;
  shopBanner: string;
  shopVerified: boolean;
  sellerRating: number;
  totalSales: number;
  balance: number;
  pendingBalance: number;
  interests: string[];
  skills: string[];
  followers: string[];
  following: string[];
  blockedUsers: string[];
  mutedUsers: string[];
  createdAt: string;
  lastLogin: string | null;
}

/** Anything JSON-safe we attach to a Hono context */
export interface CtxVars {
  env: Env;
  user: AuthUser | null;
}

/** Hono app shape shared by every route module. */
export type AppEnv = {
  Bindings: Env;
  Variables: {
    user?: AuthUser;
  };
};
