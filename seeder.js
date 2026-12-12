'use strict';

const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');
const { Client } = require('pg');
const bcrypt = require('bcrypt');

const ROW_COUNT = 15;
const PRODUCT_COUNT = 25;

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];
const PAYMENT_STATUSES = ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'];
const SHIPMENT_STATUSES = [
  'PENDING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];
const RETURN_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'];
const REFUND_STATUSES = ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'];
const TICKET_STATUSES = ['open', 'in_progress', 'waiting', 'resolved', 'closed'];
const TICKET_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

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

const DEMO_USERS = [
  { username: 'demo_alice', email: 'alice@example.com', role: 'customer' },
  { username: 'demo_bob', email: 'bob@example.com', role: 'customer' },
  { username: 'demo_carol', email: 'carol@example.com', role: 'customer' },
  { username: 'demo_dave', email: 'dave@example.com', role: 'customer' },
  { username: 'demo_admin', email: 'admin@example.com', role: 'admin' },
];

const DEMO_PASSWORD = 'password123';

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

function createClient() {
  return new Client({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  });
}

async function tableExists(client, table) {
  const { rows } = await client.query(
    `SELECT 1
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  return rows.length > 0;
}

async function tableIsEmpty(client, table) {
  const { rows } = await client.query(
    `SELECT COUNT(*)::int AS count FROM ${quoteTable(table)}`,
  );
  return rows[0].count === 0;
}

function quoteTable(table) {
  if (table === 'returns') {
    return '"returns"';
  }
  return table;
}

async function ensureDemoUsers(client) {
  const { rows } = await client.query(`SELECT id FROM users ORDER BY id ASC`);
  if (rows.length > 0) {
    console.log(`users: using ${rows.length} existing row(s)`);
    return rows.map((r) => r.id);
  }

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const ids = [];
  for (const user of DEMO_USERS) {
    const result = await client.query(
      `INSERT INTO users (username, password, email, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [user.username, hash, user.email, user.role],
    );
    ids.push(result.rows[0].id);
  }
  console.log(
    `users: inserted ${ids.length} demo users (password: ${DEMO_PASSWORD})`,
  );
  return ids;
}

async function insertProducts(client) {
  if (!(await tableExists(client, 'products'))) {
    console.log('products: skip (table missing — start the app once to sync schema)');
    return [];
  }
  if (!(await tableIsEmpty(client, 'products'))) {
    const { rows } = await client.query(
      `SELECT id, price FROM products ORDER BY id ASC`,
    );
    console.log('products: skip insert (already has rows)');
    return rows;
  }

  const inserted = [];
  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const name = PRODUCT_NAMES[i % PRODUCT_NAMES.length];
    const n = i + 1;
    const price = (15 + n * 12.5).toFixed(2);
    const stock = 50 + (i % 20) * 5;
    const result = await client.query(
      `INSERT INTO products (name, description, price, stock_quantity, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING id, price`,
      [name, `Demo catalog item: ${name}`, price, stock],
    );
    inserted.push(result.rows[0]);
  }
  console.log(`products: inserted ${inserted.length} rows`);
  return inserted;
}

async function insertOrders(client, userIds, products) {
  if (!(await tableIsEmpty(client, 'orders'))) {
    console.log('orders: skip (already has rows)');
    return null;
  }

  const orderRows = [];
  for (let i = 0; i < ROW_COUNT; i++) {
    const userId = userIds[i % userIds.length];
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length];
    const orderNumber = `ORD-${String(i + 1).padStart(6, '0')}`;

    const productA = products[i % products.length];
    const productB = products[(i + 3) % products.length];
    const qtyA = (i % 3) + 1;
    const qtyB = i % 2 === 0 ? 1 : 2;
    const unitA = Number(productA.price);
    const unitB = Number(productB.price);
    const total = (unitA * qtyA + unitB * qtyB).toFixed(2);

    const orderResult = await client.query(
      `INSERT INTO orders (order_number, user_id, total_amount, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING id, user_id, status`,
      [orderNumber, userId, total, status],
    );
    const order = orderResult.rows[0];

    const items = [];
    for (const [product, qty, unitPrice] of [
      [productA, qtyA, unitA.toFixed(2)],
      [productB, qtyB, unitB.toFixed(2)],
    ]) {
      const itemResult = await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [order.id, product.id, qty, unitPrice],
      );
      items.push(itemResult.rows[0].id);
    }

    await client.query(
      `INSERT INTO order_status_history (order_id, old_status, new_status, changed_at)
       VALUES ($1, NULL, 'PENDING', NOW() - INTERVAL '2 days')`,
      [order.id],
    );
    if (status !== 'PENDING') {
      await client.query(
        `INSERT INTO order_status_history (order_id, old_status, new_status, changed_at)
         VALUES ($1, 'PENDING', $2, NOW() - INTERVAL '1 day')`,
        [order.id, status],
      );
    }

    const paymentStatus =
      status === 'CANCELLED'
        ? 'FAILED'
        : status === 'PENDING'
          ? 'PENDING'
          : 'SUCCESS';
    const paymentResult = await client.query(
      `INSERT INTO payments (order_id, amount, payment_method, transaction_id, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING id`,
      [
        order.id,
        total,
        i % 2 === 0 ? 'card' : 'upi',
        `txn_${orderNumber}`,
        paymentStatus,
      ],
    );

    let shipmentId = null;
    if (['SHIPPED', 'DELIVERED'].includes(status)) {
      const shipStatus = status === 'DELIVERED' ? 'DELIVERED' : 'SHIPPED';
      const shipResult = await client.query(
        `INSERT INTO shipments (order_id, tracking_number, courier_name, status, shipped_at, delivered_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
         RETURNING id`,
        [
          order.id,
          `TRK-${orderNumber}`,
          'DemoCourier',
          shipStatus,
          new Date(),
          status === 'DELIVERED' ? new Date() : null,
        ],
      );
      shipmentId = shipResult.rows[0].id;
    }

    orderRows.push({
      orderId: order.id,
      userId: order.user_id,
      status: order.status,
      paymentId: paymentResult.rows[0].id,
      orderItemIds: items,
      shipmentId,
    });
  }

  console.log(`orders: inserted ${orderRows.length} orders with items, payments, and history`);
  return orderRows;
}

async function insertReturns(client, orderMeta) {
  if (!orderMeta || orderMeta.length === 0) {
    return;
  }
  if (!(await tableIsEmpty(client, 'returns'))) {
    console.log('returns: skip (already has rows)');
    return;
  }

  const delivered = orderMeta.filter((o) => o.status === 'DELIVERED');
  const sample = delivered.slice(0, Math.min(3, delivered.length));
  let count = 0;

  for (const [index, order] of sample.entries()) {
    const returnStatus = RETURN_STATUSES[index % RETURN_STATUSES.length];
    const returnResult = await client.query(
      `INSERT INTO "returns" (order_id, user_id, status, reason, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING id`,
      [
        order.orderId,
        order.userId,
        returnStatus,
        'Demo return — item not as described',
      ],
    );
    const returnId = returnResult.rows[0].id;
    const orderItemId = order.orderItemIds[0];

    await client.query(
      `INSERT INTO return_items (return_id, order_item_id, quantity, reason)
       VALUES ($1, $2, $3, $4)`,
      [returnId, orderItemId, 1, 'Wrong size'],
    );

    if (
      returnStatus === 'APPROVED' ||
      returnStatus === 'COMPLETED'
    ) {
      await client.query(
        `INSERT INTO refunds (return_id, payment_id, amount, transaction_id, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
        [
          returnId,
          order.paymentId,
          '25.00',
          `refund_${order.orderId}`,
          returnStatus === 'COMPLETED' ? 'SUCCESS' : 'PENDING',
        ],
      );
    }
    count += 1;
  }

  console.log(`returns: inserted ${count} return(s) with items (and refunds where applicable)`);
}

async function insertTickets(client, userIds, orderMeta) {
  if (!(await tableExists(client, 'tickets'))) {
    return;
  }
  if (!(await tableIsEmpty(client, 'tickets'))) {
    console.log('tickets: skip (already has rows)');
    return;
  }

  const subjects = [
    'Order not shipped',
    'Wrong item quantity',
    'Refund request',
    'Damaged on arrival',
  ];

  for (let i = 0; i < Math.min(ROW_COUNT, 12); i++) {
    const customerId = userIds[i % userIds.length];
    const linkedOrder = orderMeta && orderMeta[i] ? orderMeta[i].orderId : null;
    await client.query(
      `INSERT INTO tickets (customer_id, order_id, subject, description, status, priority)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        customerId,
        i % 5 === 0 ? null : linkedOrder,
        `${subjects[i % subjects.length]} #${i + 1}`,
        `Demo support ticket ${i + 1}`,
        TICKET_STATUSES[i % TICKET_STATUSES.length],
        TICKET_PRIORITIES[i % TICKET_PRIORITIES.length],
      ],
    );
  }
  console.log('tickets: inserted demo rows');
}

async function main() {
  loadEnv();
  const client = createClient();
  await client.connect();

  try {
    const userIds = await ensureDemoUsers(client);
    const products = await insertProducts(client);
    if (products.length === 0) {
      console.log('Seeding stopped: no products available.');
      return;
    }
    const orderMeta = await insertOrders(client, userIds, products);
    await insertReturns(client, orderMeta);
    await insertTickets(client, userIds, orderMeta);
    console.log('Seeding complete.');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});