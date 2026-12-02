/**
 * D1-compatible database adapter + query helpers over libsql.
 *
 * Every route module speaks the Cloudflare D1 prepared-statement API
 * (`prepare().bind().all/first/run` + `batch`) via the same thin helpers the
 * Worker used, so the ported route code runs unchanged against a local
 * SQLite file (development) or Turso (production).
 *
 *   DATABASE_URL=file:./.data/ke-town.db   → local file
 *   DATABASE_URL=libsql://db.turso.io?...  → Turso
 */
import type { Client, InValue } from '@libsql/client';
import type {
  BindValue,
  D1Database,
  D1Meta,
  D1PreparedStatement,
  D1Result,
} from '../types';

/** D1 binds booleans; libsql only accepts the SQLite primitives. */
function coerce(v: BindValue): InValue {
  if (v === undefined) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v instanceof Uint8Array) return v;
  return v;
}

function toMeta(res: { rowsAffected: number; lastInsertRowid?: number | bigint | null }): D1Meta {
  return {
    changes: res.rowsAffected,
    last_row_id: res.lastInsertRowid != null ? Number(res.lastInsertRowid) : undefined,
  };
}

class LibsqlPreparedStatement implements D1PreparedStatement {
  constructor(
    private readonly client: Client,
    private readonly sql: string,
    private readonly args: InValue[] = [],
  ) {}

  bind(...values: BindValue[]): D1PreparedStatement {
    return new LibsqlPreparedStatement(this.client, this.sql, values.map(coerce));
  }

  private async exec<T>(): Promise<D1Result<T>> {
    const res = await this.client.execute({ sql: this.sql, args: this.args });
    return {
      results: Array.from(res.rows) as T[],
      success: true,
      meta: toMeta(res),
    };
  }

  async all<T = Record<string, unknown>>(): Promise<D1Result<T>> {
    return this.exec<T>();
  }

  async first<T = Record<string, unknown>>(): Promise<T | null> {
    const { results } = await this.exec<T>();
    return results && results.length ? results[0] : null;
  }

  async run<T = Record<string, unknown>>(): Promise<D1Result<T>> {
    return this.exec<T>();
  }

  /** Unwrapped statement for `client.batch()`. */
  raw(): { sql: string; args: InValue[] } {
    return { sql: this.sql, args: this.args };
  }
}

export class D1LibsqlAdapter implements D1Database {
  constructor(private readonly client: Client) {}

  prepare(query: string): D1PreparedStatement {
    return new LibsqlPreparedStatement(this.client, query);
  }

  async batch<T = Record<string, unknown>>(
    statements: D1PreparedStatement[],
  ): Promise<D1Result<T>[]> {
    if (!statements.length) return [];
    // Statements are LibsqlPreparedStatement instances; unwrap their sql/args.
    const stmts = (statements as unknown as LibsqlPreparedStatement[]).map((s) =>
      s.raw(),
    );
    const results = await this.client.batch(stmts, 'write');
    return results.map((res) => ({
      results: Array.from(res.rows) as T[],
      success: true,
      meta: toMeta(res),
    }));
  }
}

/* -------------------------------------------------------------------------- */
/* Thin query helpers — the exact API every route module uses.                */
/* -------------------------------------------------------------------------- */

type Bind = string | number | null | boolean | Uint8Array;

export async function all<T = Record<string, unknown>>(
  db: D1Database,
  sql: string,
  ...params: Bind[]
): Promise<T[]> {
  const { results } = await db.prepare(sql).bind(...(params as never[])).all<T>();
  return results ?? [];
}

export async function first<T = Record<string, unknown>>(
  db: D1Database,
  sql: string,
  ...params: Bind[]
): Promise<T | null> {
  const row = await db.prepare(sql).bind(...(params as never[])).first<T>();
  return row ?? null;
}

export async function run(db: D1Database, sql: string, ...params: Bind[]): Promise<void> {
  await db.prepare(sql).bind(...(params as never[])).run();
}

export async function count(db: D1Database, sql: string, ...params: Bind[]): Promise<number> {
  const row = await first<{ n: number }>(db, sql, ...params);
  return Number(row?.n ?? 0);
}

/** Run several statements atomically. */
export async function batch(
  db: D1Database,
  statements: D1PreparedStatement[],
): Promise<void> {
  if (statements.length) await db.batch(statements);
}

export function stmt(db: D1Database, sql: string, ...params: Bind[]): D1PreparedStatement {
  return db.prepare(sql).bind(...(params as never[]));
}
