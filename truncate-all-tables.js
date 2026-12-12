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

async function truncateAllTables(client) {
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
  console.log(
    `Truncating rows in ${names.length} table(s) (tables stay): ${names.join(', ')}`,
  );

  const qualified = names
    .map((name) => `public."${name.replace(/"/g, '""')}"`)
    .join(', ');
  await client.query(`TRUNCATE TABLE ${qualified} RESTART IDENTITY CASCADE`);
  console.log('All rows deleted; tables unchanged.');
}

async function main() {
  const confirmed = process.argv.includes('--confirm');
  if (!confirmed) {
    console.error(
      'Refusing to run without --confirm. This deletes all rows but keeps tables.',
    );
    console.error('Usage: node truncate-all-tables.js --confirm');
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
    await truncateAllTables(client);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Truncate failed:', err.message);
  process.exit(1);
});