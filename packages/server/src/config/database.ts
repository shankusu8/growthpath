/**
 * Database adapter — auto-selects backend based on DB_CLIENT env.
 *
 * DB_CLIENT=mysql  → MySQL via knex/mysql2
 * DB_CLIENT=json   → JSON file store (zero deps)
 */
import knex, { Knex } from 'knex';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env from project root (packages/server/src/config -> ../../../..)
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

const client = process.env.DB_CLIENT || 'json';

let db: Knex | any;

if (client === 'mysql') {
  // ── MySQL via knex ──
  const knexConfig: Knex.Config = {
    client: 'mysql2',
    connection: {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'personal_website',
      charset: 'utf8mb4',
    },
    pool: {
      min: 2,
      max: 10,
    },
  };

  const knexInstance = knex(knexConfig);

  console.log(`[DB] Connected to MySQL at ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);

  db = knexInstance;
} else {
  // ── JSON file store ──
  const { db: jsonDb, init: initJson } = await import('./json-store.js');
  initJson();
  db = jsonDb;
  console.log(`[DB] Using JSON file store`);
}

export default db;

// Re-export for typed access
export type DatabaseClient = typeof db;
