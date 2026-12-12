'use strict';

const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');
const { Client } = require('pg');

function loadEnv() {
  const envPath = resolve(__dirname, '.env');
  if (!existsSync(envPath)) {
    return;
  }
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function dropAllTables(client) {
  const { rows } = await client.query(
    `SELECT tablename
     FROM pg_tables
     WHERE schemaname = 'public'
     ORDER BY tablename`,
  );

  if (rows.length === 0) {
    console.log('No tables in public schema.');
    return;
  }

  const names = rows.map((r) => r.tablename);
  console.log(`Dropping ${names.length} table(s): ${names.join(', ')}`);

  await client.query('BEGIN');
  try {
    for (const name of names) {
      const safe = name.replace(/"/g, '""');
      await client.query(`DROP TABLE IF EXISTS public."${safe}" CASCADE`);
    }
    await client.query('COMMIT');
    console.log('All tables dropped.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  }
}

async function main() {
  const confirmed = process.argv.includes('--confirm');
  if (!confirmed) {
    console.error(
      'Refusing to run without --confirm. This permanently drops all tables in the public schema.',
    );
    console.error('Usage: node delete-all-tables.js --confirm');
    console.error(
      'To empty tables but keep schema, use: npm run db:truncate',
    );
    process.exit(1);
  }

  loadEnv();

  const client = new Client({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  });

  await client.connect();
  console.log(
    `Connected to ${process.env.DB_NAME}@${process.env.DB_HOST}:${process.env.DB_PORT || '5432'}`,
  );

  try {
    await dropAllTables(client);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Drop tables failed:', err.message);
  process.exit(1);
});