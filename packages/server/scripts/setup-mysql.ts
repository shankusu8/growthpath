/**
 * MySQL Database Setup Script
 * Creates the database (if needed), runs schema migration, seeds data.
 *
 * Usage:
 *   npx tsx scripts/setup-mysql.ts
 *   npx tsx scripts/setup-mysql.ts --reset   (drop & recreate all data)
 */
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../../../.env');
dotenv.config({ path: envPath });

const HOST = process.env.DB_HOST || '127.0.0.1';
const PORT = Number(process.env.DB_PORT) || 3306;
const USER = process.env.DB_USER || 'root';
const PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'personal_website';

const reset = process.argv.includes('--reset');

async function main() {
  // ── Step 1: Connect without database, create DB if needed ──
  console.log(`[MySQL] Connecting to ${HOST}:${PORT} as ${USER}...`);
  const conn = await mysql.createConnection({ host: HOST, port: PORT, user: USER, password: PASSWORD });

  if (reset) {
    console.log(`[MySQL] Dropping database ${DB_NAME}...`);
    await conn.execute(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);
  }

  await conn.execute(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  console.log(`[MySQL] Database ${DB_NAME} ready.`);

  await conn.end();

  // ── Step 2: Connect to the target database ──
  const pool = mysql.createPool({
    host: HOST,
    port: PORT,
    user: USER,
    password: PASSWORD,
    database: DB_NAME,
    charset: 'utf8mb4',
    multipleStatements: true,
  });

  // ── Step 3: Run schema migration ──
  const migrationPath = path.resolve(__dirname, '../../../database/migrations/001_initial_schema.sql');
  const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');
  console.log(`[MySQL] Running migration...`);
  await pool.query(migrationSQL);
  console.log(`[MySQL] Schema migration complete.`);

  // ── Step 4: Run seed files ──
  const seedsDir = path.resolve(__dirname, '../../../database/seeds');
  const seedFiles = fs.readdirSync(seedsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of seedFiles) {
    const seedSQL = fs.readFileSync(path.join(seedsDir, file), 'utf-8');
    console.log(`[MySQL] Seeding: ${file}...`);
    await pool.query(seedSQL);
  }
  console.log(`[MySQL] Seeds complete.`);

  // ── Step 5: Verify ──
  const [tables] = await pool.query('SHOW TABLES');
  const tableList = (tables as any[]).map((t: any) => Object.values(t)[0]);
  console.log(`\n[MySQL] Tables created: ${tableList.join(', ')}`);

  for (const table of tableList) {
    const [rows] = await pool.query(`SELECT COUNT(*) as cnt FROM \`${table}\``);
    console.log(`  ${table}: ${(rows as any[])[0].cnt} rows`);
  }

  await pool.end();

  // Invalidate Redis skills catalog cache after seed
  try {
    const { invalidateSkillCatalogCache } = await import('../src/utils/cache.js');
    const { closeRedis } = await import('../src/config/redis.js');
    const removed = await invalidateSkillCatalogCache();
    console.log(`[MySQL] Skill catalog cache keys removed: ${removed}`);
    await closeRedis();
  } catch (err: any) {
    console.log(`[MySQL] Skill catalog cache invalidate skipped: ${err?.message || err}`);
  }

  console.log('\n[MySQL] Setup complete.');
}

main().catch((err) => {
  console.error('[MySQL] Setup failed:', err.message);
  process.exit(1);
});
