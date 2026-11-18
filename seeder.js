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

const ROW_COUNT = 25;

const PRODUCT_NAMES = [
  'Pants',
  'Shakalaka Pencil',
  'Headphones',
  'Wireless Mouse',
  'USB-C Hub',
  'Laptop Stand',
  'Desk Lamp',
  'Notebook Set',
  'Water Bottle',
  'Backpack',
  'Phone Case',
  'Screen Protector',
  'Bluetooth Speaker',
  'Webcam HD',
  'Mechanical Keyboard',
  'Gaming Chair',
  'Monitor 27"',
  'SSD 1TB',
  'Ethernet Cable',
  'Power Strip',
  'Coffee Mug',
  'Yoga Mat',
  'Running Shoes',
  'Winter Jacket',
  'Sunglasses',
];

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const TICKET_STATUSES = ['open', 'in_progress', 'waiting', 'resolved', 'closed'];
const TICKET_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const TICKET_SUBJECTS = [
  'Order not shipped',
  'Wrong item quantity',
  'Product question',
  'Refund request',
  'Damaged on arrival',
  'Missing item in package',
  'Late delivery',
  'Billing discrepancy',
  'Warranty claim',
  'Exchange request',
];

const products = PRODUCT_NAMES.map((name, index) => {
  const n = index + 1;
  return {
    name,
    description: `Demo catalog item: ${name}`,
    price: Number((15 + n * 12.5).toFixed(2)),
    sku: `SKU-${String(n).padStart(4, '0')}`,
  };
});

const orders = Array.from({ length: ROW_COUNT }, (_, index) => {
  const n = index + 1;
  const product = products[index % products.length];
  const quantity = (index % 4) + 1;
  const lineTotal = Number((product.price * quantity).toFixed(2));
  return {
    customer_id: (index % 20) + 1,
    product_id: (index % products.length) + 1,
    quantity,
    price: lineTotal,
    status: ORDER_STATUSES[index % ORDER_STATUSES.length],
    product_name: product.name,
  };
});

const tickets = Array.from({ length: ROW_COUNT }, (_, index) => {
  const n = index + 1;
  const order = orders[index];
  const linkedToOrder = index % 5 !== 0;
  return {
    customer_id: order.customer_id,
    order_id: linkedToOrder ? n : null,
    subject: `${TICKET_SUBJECTS[index % TICKET_SUBJECTS.length]} #${n}`,
    description: `Support ticket ${n} for customer ${order.customer_id}${
      linkedToOrder ? ` regarding order ${n}` : ' (general inquiry)'
    }.`,
    status: TICKET_STATUSES[index % TICKET_STATUSES.length],
    priority: TICKET_PRIORITIES[index % TICKET_PRIORITIES.length],
  };
});

async function tableIsEmpty(client, table) {
  const { rows } = await client.query(
    `SELECT COUNT(*)::int AS count FROM ${table}`,
  );
  return rows[0].count === 0;
}

async function insertProducts(client) {
  if (!(await tableIsEmpty(client, 'products'))) {
    console.log('products: skip (already has rows)');
    return;
  }
  for (const row of products) {
    await client.query(
      `INSERT INTO products (name, description, price, sku)
       VALUES ($1, $2, $3, $4)`,
      [row.name, row.description, row.price, row.sku],
    );
  }
  console.log(`products: inserted ${products.length} rows`);
}

async function insertOrders(client) {
  if (!(await tableIsEmpty(client, 'orders'))) {
    console.log('orders: skip (already has rows)');
    return;
  }
  for (const row of orders) {
    await client.query(
      `INSERT INTO orders (customer_id, product_id, quantity, price, status, product_name)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        row.customer_id,
        row.product_id,
        row.quantity,
        row.price,
        row.status,
        row.product_name,
      ],
    );
  }
  console.log(`orders: inserted ${orders.length} rows`);
}

async function insertTickets(client) {
  if (!(await tableIsEmpty(client, 'tickets'))) {
    console.log('tickets: skip (already has rows)');
    return;
  }
  for (const row of tickets) {
    await client.query(
      `INSERT INTO tickets (customer_id, order_id, subject, description, status, priority)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        row.customer_id,
        row.order_id,
        row.subject,
        row.description,
        row.status,
        row.priority,
      ],
    );
  }
  console.log(`tickets: inserted ${tickets.length} rows`);
}

async function main() {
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

  try {
    await insertProducts(client);
    await insertOrders(client);
    await insertTickets(client);
    console.log('Seeding complete');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});