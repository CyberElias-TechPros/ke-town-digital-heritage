#!/usr/bin/env node
/**
 * Database CLI for the Next.js KE Town stack (libsql).
 *
 *   npm run db:migrate   apply pending schema migrations to DATABASE_URL
 *   npm run db:seed      seed heritage content + demo accounts
 *   npm run db:reset     delete the LOCAL database file, migrate and seed
 *
 * DATABASE_URL defaults to file:./.data/ke-town.db. Point it at Turso for a
 * remote database: DATABASE_URL=libsql://db.turso.io?authToken=... npm run db:migrate
 */
import { createClient } from '@libsql/client';
import { readdirSync, readFileSync, rmSync, statSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const sqlDir = join(here, 'sql');

const url = process.env.DATABASE_URL || 'file:./.data/ke-town.db';
const command = process.argv[2] ?? '';

const localFile = (() => {
  if (!url.startsWith('file:')) return null;
  return resolve(process.cwd(), url.slice('file:'.length));
})();

async function client() {
  if (localFile) mkdirSync(dirname(localFile), { recursive: true });
  return createClient({ url });
}

async function migrate() {
  const db = await client();
  await db.execute(
    `CREATE TABLE IF NOT EXISTS _migrations (
       name TEXT PRIMARY KEY,
       applied_at TEXT NOT NULL DEFAULT (datetime('now'))
     )`,
  );
  const applied = new Set(
    (await db.execute('SELECT name FROM _migrations')).rows.map((r) => String(r.name)),
  );

  const files = readdirSync(sqlDir).filter((f) => f.endsWith('.sql')).sort();
  let count = 0;
  for (const file of files) {
    if (applied.has(file.replace(/\.sql$/, ''))) continue;
    process.stdout.write(`[db] applying ${file} ... `);
    await db.executeMultiple(readFileSync(join(sqlDir, file), 'utf8'));
    await db.execute({ sql: 'INSERT INTO _migrations (name) VALUES (?)', args: [file.replace(/\.sql$/, '')] });
    console.log('done');
    count += 1;
  }
  if (count === 0) console.log('[db] schema is up to date.');
  console.log(`[db] migrations complete → ${url}`);
}

function seed() {
  // Runs the ported seed script so it shares the same env handling.
  const result = spawnSync('node', [join(here, 'seed.mjs')], { stdio: 'inherit', env: process.env });
  process.exit(result.status ?? 1);
}

function reset() {
  if (!localFile) {
    console.error('db:reset only works on local file databases (DATABASE_URL=file:...).');
    process.exit(1);
  }
  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    try {
      if (statSync(localFile + suffix).isFile()) rmSync(localFile + suffix);
    } catch {
      /* not there */
    }
  }
  console.log(`[db] removed ${localFile}`);
  awaitRun();
}

async function main() {
  switch (command) {
    case 'migrate':
      await migrate();
      break;
    case 'seed':
      seed();
      break;
    case 'reset':
      reset();
      break;
    default:
      console.error('Usage: node scripts/db.mjs <migrate|seed|reset>');
      process.exit(1);
  }
}

async function awaitRun() {
  await migrate();
  seed();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
