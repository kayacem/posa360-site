const fs = require('fs');
const Database = require('better-sqlite3');
const { Pool } = require('pg');
const path = require('path');
const { products, dbs, menuUploads, adisyonUploads } = require('./paths');

let pg = null;
if (process.env.DATABASE_URL) {
  pg = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
}

const DEFAULT_PRICE = {
  adisyon: 490, randevu: 290, yonet: 990, ajans: 490, otel: 490, menu: 290,
};

function openSqlite(file, write = false) {
  if (!file || !fs.existsSync(file)) return null;
  try {
    return new Database(file, { readonly: !write, fileMustExist: true });
  } catch {
    return null;
  }
}

function ensureCol(db, table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
}

function ensurePrice(db, table) {
  ensureCol(db, table, 'monthly_price', 'monthly_price REAL');
}

function daysLeft(iso) {
  if (!iso) return null;
  return Math.max(0, Math.ceil((new Date(iso) - Date.now()) / 86400000));
}

function billingOf({ paid_until, trial_ends_at, plan, status }) {
  const now = Date.now();
  if (paid_until && new Date(paid_until).getTime() > now) {
    return { billing: 'paid', days_left: daysLeft(paid_until), expired: false };
  }
  if (plan === 'paid' && !trial_ends_at) {
    return { billing: 'paid', days_left: null, expired: false };
  }
  if (status === 'active' && !trial_ends_at && !paid_until && plan && plan !== 'trial') {
    return { billing: 'paid', days_left: null, expired: false };
  }
  if (trial_ends_at) {
    const expired = new Date(trial_ends_at).getTime() < now;
    return { billing: 'trial', days_left: daysLeft(trial_ends_at), expired };
  }
  if (status === 'trial') return { billing: 'trial', days_left: null, expired: false };
  return { billing: plan || status || '—', days_left: null, expired: false };
}

function safeAll(db, sql) {
  try { return db.prepare(sql).all(); } catch { return []; }
}

function rowCustomer(product, row, extra = {}) {
  const bill = billingOf(row);
  return {
    product,
    productLabel: products[product].label,
    id: row.id,
    name: row.name || row.tenant_name || '—',
    slug: row.slug || '',
    contact: row.contact_name || row.owner_name || row.user_name || '',
    email: row.email || row.contact_email || row.owner_email || row.user_email || '',
    phone: row.phone || row.contact_phone || row.owner_phone || '',
    status: row.status || (row.active === 0 ? 'pasif' : 'active'),
    enabled: extra.enabled != null ? extra.enabled : !['suspended', 'cancelled', 'pasif'].includes(String(row.status || (row.active === 0 ? 'pasif' : 'active'))),
    plan: row.plan || '',
    monthly_price: Number(row.monthly_price || row.custom_monthly_price) > 0
      ? Number(row.monthly_price || row.custom_monthly_price)
      : DEFAULT_PRICE[product],
    created_at: row.created_at || null,
    href: extra.href || products[product].url,
    ...bill,
  };
}

function menuCustomers() {
  const db = openSqlite(dbs.menu, true);
  if (db) ensurePrice(db, 'tenants');
  if (!db) return [];
  const rows = safeAll(db, `
    SELECT t.id, t.name, t.slug, t.contact_name, t.contact_email, t.contact_phone,
      t.status, t.plan, t.trial_ends_at, t.paid_until, t.monthly_price, t.created_at,
      u.name AS user_name, u.email AS user_email
    FROM tenants t
    LEFT JOIN users u ON u.tenant_id = t.id AND u.is_tenant_admin = 1
    GROUP BY t.id
    ORDER BY t.id DESC
  `);
  db.close();
  return rows.map((r) => rowCustomer('menu', {
    ...r,
    email: r.contact_email || r.user_email,
    contact_name: r.contact_name || r.user_name,
  }, { href: r.slug ? `https://menu.posa360.com/m/${r.slug}` : products.menu.url }));
}

function randevuCustomers() {
  const db = openSqlite(dbs.randevu, true);
  if (!db) return [];
  ensurePrice(db, 'bayiler');
  const rows = safeAll(db, 'SELECT * FROM bayiler ORDER BY id DESC');
  db.close();
  return rows.map((r) => rowCustomer('randevu', {
    ...r,
    status: r.active ? 'active' : 'pasif',
    contact_name: r.owner_name,
  }, { enabled: !!r.active }));
}

function yonetCustomers() {
  const db = openSqlite(dbs.yonet, true);
  if (!db) return [];
  ensurePrice(db, 'tenants');
  const rows = safeAll(db, 'SELECT * FROM tenants ORDER BY id DESC');
  db.close();
  return rows.map((r) => rowCustomer('yonet', {
    ...r,
    email: r.contact_email,
    phone: r.contact_phone,
  }));
}

function ajansCustomers() {
  const db = openSqlite(dbs.ajans, true);
  if (!db) return [];
  ensurePrice(db, 'tenants');
  const rows = safeAll(db, `
    SELECT t.*, u.email AS user_email
    FROM tenants t
    LEFT JOIN users u ON u.tenant_id = t.id
    GROUP BY t.id
    ORDER BY t.id DESC
  `);
  db.close();
  return rows.map((r) => rowCustomer('ajans', {
    ...r,
    email: r.contact_email || r.user_email,
    phone: r.phone || r.contact_phone,
    contact_name: r.owner_name || r.contact_name,
  }));
}

function otelCustomers() {
  const db = openSqlite(dbs.otel, true);
  if (!db) return [];
  ensurePrice(db, 'tenants');
  const rows = safeAll(db, 'SELECT * FROM tenants ORDER BY id DESC');
  db.close();
  return rows.map((r) => rowCustomer('otel', {
    ...r,
    email: r.contact_email,
    phone: r.contact_phone,
  }));
}

async function ensureAdisyonPriceCol() {
  if (!pg) return;
  await pg.query('ALTER TABLE tenants ADD COLUMN IF NOT EXISTS custom_monthly_price NUMERIC(12,2)');
}

async function adisyonCustomers() {
  if (!pg) return [];
  try {
    await ensureAdisyonPriceCol();
    const { rows } = await pg.query(`
      SELECT t.id, t.name, t.slug, t.owner_name, t.owner_phone, t.owner_email,
        t.status::text AS status, t.created_at, t.custom_monthly_price,
        p.name AS plan, p.price_monthly, s.next_billing_date, s.status::text AS sub_status
      FROM tenants t
      LEFT JOIN LATERAL (
        SELECT * FROM subscriptions WHERE tenant_id = t.id ORDER BY id DESC LIMIT 1
      ) s ON true
      LEFT JOIN plans p ON p.id = s.plan_id
      ORDER BY t.id DESC
    `);
    return rows.map((r) => rowCustomer('adisyon', {
      ...r,
      email: r.owner_email,
      phone: r.owner_phone,
      contact_name: r.owner_name,
      paid_until: r.next_billing_date,
      plan: r.plan || r.status,
      monthly_price: r.custom_monthly_price || r.price_monthly || DEFAULT_PRICE.adisyon,
    }));
  } catch {
    return [];
  }
}

function menuPayments() {
  const db = openSqlite(dbs.menu, true) || openSqlite(dbs.menu);
  if (!db) return [];
  try { ensureInvoiceCols(db); } catch { /* readonly */ }
  const rows = safeAll(db, `
    SELECT p.id, p.amount, p.currency, p.provider, p.status, p.created_at,
      p.invoice_pdf, p.invoice_month, t.name AS tenant_name
    FROM payments p JOIN tenants t ON t.id = p.tenant_id
    ORDER BY p.id DESC
  `);
  db.close();
  return rows.map((r) => ({
    product: 'menu', productLabel: products.menu.label,
    id: r.id, tenant_name: r.tenant_name, amount: r.amount,
    status: r.status, provider: r.provider, created_at: r.created_at,
    has_invoice: !!r.invoice_pdf, invoice_month: r.invoice_month || null,
  }));
}

function yonetPayments() {
  const db = openSqlite(dbs.yonet);
  if (!db) return [];
  const rows = safeAll(db, `
    SELECT p.id, p.amount, p.status, p.note, p.reported_at, p.approved_at,
      t.name AS tenant_name
    FROM payments p JOIN tenants t ON t.id = p.tenant_id
    ORDER BY p.id DESC
  `);
  db.close();
  return rows.map((r) => ({
    product: 'yonet', productLabel: products.yonet.label,
    id: r.id, tenant_name: r.tenant_name, amount: r.amount,
    status: r.status, provider: r.note || 'havale', created_at: r.reported_at,
  }));
}

async function ensureAdisyonInvoiceCols() {
  if (!pg) return;
  await pg.query(`ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS invoice_pdf TEXT`);
  await pg.query(`ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS invoice_month TEXT`);
  await pg.query(`ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS invoice_json TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_type TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_name TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_tax_id TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_tax_office TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_address TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_email TEXT`);
  await pg.query(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS billing_phone TEXT`);
}

async function adisyonPayments() {
  if (!pg) return [];
  try {
    await ensureAdisyonInvoiceCols();
    const { rows } = await pg.query(`
      SELECT sp.id, sp.amount, sp.method, sp.status::text AS status, sp.created_at,
        sp.invoice_pdf, sp.invoice_month, t.name AS tenant_name
      FROM subscription_payments sp
      JOIN subscriptions s ON s.id = sp.subscription_id
      JOIN tenants t ON t.id = s.tenant_id
      ORDER BY sp.id DESC
    `);
    return rows.map((r) => ({
      product: 'adisyon', productLabel: products.adisyon.label,
      id: r.id, tenant_name: r.tenant_name, amount: Number(r.amount),
      status: r.status, provider: r.method || 'abonelik', created_at: r.created_at,
      has_invoice: !!r.invoice_pdf, invoice_month: r.invoice_month || null,
    }));
  } catch (e) {
    console.error('adisyonPayments', e.message);
    return [];
  }
}

async function allCustomers() {
  const [adisyon, randevu, yonet, ajans, otel, menu] = await Promise.all([
    adisyonCustomers(),
    Promise.resolve(randevuCustomers()),
    Promise.resolve(yonetCustomers()),
    Promise.resolve(ajansCustomers()),
    Promise.resolve(otelCustomers()),
    Promise.resolve(menuCustomers()),
  ]);
  return { adisyon, randevu, yonet, ajans, otel, menu };
}

async function allPayments() {
  const list = [
    ...menuPayments(),
    ...yonetPayments(),
    ...(await adisyonPayments()),
  ];
  list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  return list;
}

async function overview() {
  const customers = await allCustomers();
  const payments = await allPayments();
  const byProduct = {};
  let totalCustomers = 0;
  for (const key of Object.keys(products)) {
    const list = customers[key] || [];
    totalCustomers += list.length;
    byProduct[key] = {
      label: products[key].label,
      url: products[key].url,
      customers: list.length,
      paid: list.filter((c) => c.billing === 'paid').length,
      trial: list.filter((c) => c.billing === 'trial' && !c.expired).length,
      expired: list.filter((c) => c.expired).length,
    };
  }
  const paidPays = payments.filter((p) => p.status === 'paid' || p.status === 'approved');
  const revenue = paidPays.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  return {
    products: byProduct,
    totalCustomers,
    paymentCount: payments.length,
    revenue,
    recent: payments.slice(0, 8),
  };
}

function sqliteTable(product) {
  if (product === 'randevu') return { file: dbs.randevu, table: 'bayiler' };
  if (product === 'menu') return { file: dbs.menu, table: 'tenants' };
  if (product === 'yonet') return { file: dbs.yonet, table: 'tenants' };
  if (product === 'ajans') return { file: dbs.ajans, table: 'tenants' };
  if (product === 'otel') return { file: dbs.otel, table: 'tenants' };
  return null;
}

function shiftDate(current, days) {
  const n = Number(days);
  if (!Number.isFinite(n) || !n || Math.abs(n) > 3650) throw new Error('Gün sayısı geçersiz.');
  const now = new Date();
  let base = now;
  if (current) {
    const d = new Date(current);
    if (!Number.isNaN(d.getTime()) && d > now) base = d;
  }
  const next = new Date(base);
  next.setDate(next.getDate() + n);
  return next;
}

async function updateCustomer(product, id, patch) {
  const numId = Number(id);
  if (!products[product] || !numId) throw new Error('Müşteri bulunamadı.');

  let status;
  if (patch.status === 'active' || patch.status === 'pasif') status = patch.status;
  let price;
  if (patch.monthly_price != null && patch.monthly_price !== '') {
    price = Number(patch.monthly_price);
    if (!Number.isFinite(price) || price < 0 || price > 100000) throw new Error('Geçerli bir fiyat girin.');
  }
  let addDays;
  if (patch.add_days != null && patch.add_days !== '') {
    addDays = Number(patch.add_days);
    if (!Number.isFinite(addDays) || !addDays || Math.abs(addDays) > 3650) {
      throw new Error('Gün sayısı geçersiz.');
    }
  }

  if (product === 'adisyon') {
    if (!pg) throw new Error('Adisyon veritabanına ulaşılamadı.');
    await ensureAdisyonPriceCol();
    const cur = await pg.query('SELECT id FROM tenants WHERE id = $1', [numId]);
    if (!cur.rowCount) throw new Error('Müşteri bulunamadı.');
    if (status === 'pasif') await pg.query("UPDATE tenants SET status = 'suspended' WHERE id = $1", [numId]);
    if (status === 'active') await pg.query("UPDATE tenants SET status = 'active' WHERE id = $1", [numId]);
    if (price != null) await pg.query('UPDATE tenants SET custom_monthly_price = $2 WHERE id = $1', [numId, price]);
    if (addDays) {
      const sub = await pg.query(
        'SELECT id, next_billing_date FROM subscriptions WHERE tenant_id = $1 ORDER BY id DESC LIMIT 1',
        [numId],
      );
      if (!sub.rowCount) throw new Error('Abonelik kaydı yok.');
      const next = shiftDate(sub.rows[0].next_billing_date, addDays);
      await pg.query(
        `UPDATE subscriptions SET next_billing_date = $2, status = 'active' WHERE id = $1`,
        [sub.rows[0].id, next],
      );
      if (next > new Date()) {
        await pg.query("UPDATE tenants SET status = 'active' WHERE id = $1", [numId]);
      }
    }
    return { ok: true };
  }

  const spec = sqliteTable(product);
  if (!spec) throw new Error('Ürün desteklenmiyor.');
  const db = openSqlite(spec.file, true);
  if (!db) throw new Error('Veritabanı açılamadı.');
  ensurePrice(db, spec.table);
  ensureCol(db, spec.table, 'paid_until', 'paid_until TEXT');
  const row = db.prepare(`SELECT * FROM ${spec.table} WHERE id = ?`).get(numId);
  if (!row) { db.close(); throw new Error('Müşteri bulunamadı.'); }

  if (product === 'randevu') {
    if (status) db.prepare('UPDATE bayiler SET active = ? WHERE id = ?').run(status === 'active' ? 1 : 0, numId);
    if (price != null) db.prepare('UPDATE bayiler SET monthly_price = ? WHERE id = ?').run(price, numId);
    if (addDays) {
      const next = shiftDate(row.paid_until || row.trial_ends_at, addDays);
      db.prepare("UPDATE bayiler SET paid_until = ?, plan = 'paid' WHERE id = ?").run(next.toISOString(), numId);
    }
  } else {
    if (status) db.prepare(`UPDATE ${spec.table} SET status = ? WHERE id = ?`).run(status === 'active' ? 'active' : 'suspended', numId);
    if (price != null) db.prepare(`UPDATE ${spec.table} SET monthly_price = ? WHERE id = ?`).run(price, numId);
    if (addDays) {
      const next = shiftDate(row.paid_until || row.trial_ends_at, addDays);
      db.prepare(`UPDATE ${spec.table} SET paid_until = ? WHERE id = ?`).run(next.toISOString(), numId);
    }
  }
  db.close();
  return { ok: true };
}

function parseInvoiceJson(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function ensureInvoiceCols(db) {
  ensureCol(db, 'payments', 'invoice_pdf', 'invoice_pdf TEXT');
  ensureCol(db, 'payments', 'invoice_month', 'invoice_month TEXT');
}

function menuPaymentDetail(id) {
  const db = openSqlite(dbs.menu, true);
  if (!db) throw new Error('QR Menü veritabanı açılamadı.');
  ensureInvoiceCols(db);
  const row = db.prepare(`
    SELECT p.id, p.amount, p.currency, p.provider, p.status, p.created_at,
      p.invoice_pdf, p.invoice_month, p.invoice_json, p.tenant_id,
      t.name AS tenant_name, t.slug,
      t.billing_type, t.billing_name, t.billing_tax_id, t.billing_tax_office,
      t.billing_address, t.billing_email, t.billing_phone,
      t.contact_email, t.contact_phone
    FROM payments p JOIN tenants t ON t.id = p.tenant_id
    WHERE p.id = ?
  `).get(Number(id));
  db.close();
  if (!row) throw new Error('Ödeme bulunamadı.');
  const snap = parseInvoiceJson(row.invoice_json) || {};
  const type = snap.type || row.billing_type || 'company';
  return {
    product: 'menu',
    productLabel: products.menu.label,
    id: row.id,
    tenant_id: row.tenant_id,
    tenant_name: row.tenant_name,
    slug: row.slug,
    amount: row.amount,
    currency: row.currency || 'TRY',
    status: row.status,
    provider: row.provider,
    created_at: row.created_at,
    has_invoice: !!row.invoice_pdf,
    invoice_month: row.invoice_month || null,
    invoice: {
      type: type === 'individual' ? 'individual' : 'company',
      name: snap.name || row.billing_name || row.tenant_name || '',
      tax_id: snap.tax_id || row.billing_tax_id || '',
      tax_office: snap.tax_office || row.billing_tax_office || '',
      address: snap.address || row.billing_address || '',
      email: snap.email || row.billing_email || row.contact_email || '',
      phone: snap.phone || row.billing_phone || row.contact_phone || '',
    },
  };
}

function invoiceAbsPath(rel) {
  if (!rel || String(rel).includes('..')) return null;
  const abs = path.resolve(menuUploads, rel);
  const root = path.resolve(menuUploads);
  if (!abs.startsWith(root + path.sep) && abs !== root) return null;
  return abs;
}

function adisyonInvoiceAbs(rel) {
  if (!rel || String(rel).includes('..')) return null;
  const abs = path.resolve(adisyonUploads, rel);
  const root = path.resolve(adisyonUploads);
  if (!abs.startsWith(root + path.sep) && abs !== root) return null;
  return abs;
}

async function adisyonPaymentDetail(id) {
  if (!pg) throw new Error('Adisyon veritabanına ulaşılamadı.');
  await ensureAdisyonInvoiceCols();
  const { rows } = await pg.query(`
    SELECT sp.id, sp.amount, sp.method, sp.status::text AS status, sp.created_at,
      sp.invoice_pdf, sp.invoice_month, sp.invoice_json, s.tenant_id,
      t.name AS tenant_name, t.slug,
      t.billing_type, t.billing_name, t.billing_tax_id, t.billing_tax_office,
      t.billing_address, t.billing_email, t.billing_phone,
      t.owner_email, t.owner_phone
    FROM subscription_payments sp
    JOIN subscriptions s ON s.id = sp.subscription_id
    JOIN tenants t ON t.id = s.tenant_id
    WHERE sp.id = $1
  `, [Number(id)]);
  const row = rows[0];
  if (!row) throw new Error('Ödeme bulunamadı.');
  const snap = parseInvoiceJson(row.invoice_json) || {};
  const type = snap.type || row.billing_type || 'company';
  return {
    product: 'adisyon',
    productLabel: products.adisyon.label,
    id: row.id,
    tenant_id: row.tenant_id,
    tenant_name: row.tenant_name,
    slug: row.slug,
    amount: Number(row.amount),
    status: row.status,
    provider: row.method || 'abonelik',
    created_at: row.created_at,
    has_invoice: !!row.invoice_pdf,
    invoice_month: row.invoice_month || null,
    invoice: {
      type: type === 'individual' ? 'individual' : 'company',
      name: snap.name || row.billing_name || row.tenant_name || '',
      tax_id: snap.tax_id || row.billing_tax_id || '',
      tax_office: snap.tax_office || row.billing_tax_office || '',
      address: snap.address || row.billing_address || '',
      email: snap.email || row.billing_email || row.owner_email || '',
      phone: snap.phone || row.billing_phone || row.owner_phone || '',
    },
  };
}

async function adisyonInvoiceFile(id) {
  if (!pg) return null;
  const { rows } = await pg.query('SELECT invoice_pdf FROM subscription_payments WHERE id = $1', [Number(id)]);
  const abs = adisyonInvoiceAbs(rows[0] && rows[0].invoice_pdf);
  return abs && fs.existsSync(abs) ? abs : null;
}

async function attachAdisyonInvoice(id, { month, buffer }) {
  const m = String(month || '').trim();
  if (!/^\d{4}-\d{2}$/.test(m)) throw new Error('Ay YYYY-MM olmalı.');
  if (!buffer || !buffer.length) throw new Error('PDF seçin.');
  if (buffer.length > 20 * 1024 * 1024) throw new Error('PDF 20 MB’dan büyük olamaz.');
  if (buffer.slice(0, 5).toString('utf8') !== '%PDF-') throw new Error('Dosya PDF değil.');
  if (!pg) throw new Error('Adisyon veritabanına ulaşılamadı.');
  await ensureAdisyonInvoiceCols();
  const { rows } = await pg.query(`
    SELECT sp.id, s.tenant_id FROM subscription_payments sp
    JOIN subscriptions s ON s.id = sp.subscription_id WHERE sp.id = $1
  `, [Number(id)]);
  if (!rows[0]) throw new Error('Ödeme bulunamadı.');
  const rel = `invoices/adisyon/${rows[0].tenant_id}/${rows[0].id}.pdf`;
  const abs = adisyonInvoiceAbs(rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, buffer);
  await pg.query('UPDATE subscription_payments SET invoice_pdf = $2, invoice_month = $3 WHERE id = $1', [rows[0].id, rel, m]);
  return adisyonPaymentDetail(rows[0].id);
}

function menuInvoiceFile(id) {
  const db = openSqlite(dbs.menu);
  if (!db) return null;
  const row = db.prepare('SELECT invoice_pdf FROM payments WHERE id = ?').get(Number(id));
  db.close();
  const abs = invoiceAbsPath(row && row.invoice_pdf);
  return abs && fs.existsSync(abs) ? abs : null;
}

function attachMenuInvoice(id, { month, buffer }) {
  const m = String(month || '').trim();
  if (!/^\d{4}-\d{2}$/.test(m)) throw new Error('Ay YYYY-MM olmalı.');
  if (!buffer || !buffer.length) throw new Error('PDF seçin.');
  if (buffer.length > 20 * 1024 * 1024) throw new Error('PDF 20 MB’dan büyük olamaz.');
  const head = buffer.slice(0, 5).toString('utf8');
  if (head !== '%PDF-') throw new Error('Dosya PDF değil.');

  const db = openSqlite(dbs.menu, true);
  if (!db) throw new Error('QR Menü veritabanı açılamadı.');
  ensureInvoiceCols(db);
  const row = db.prepare('SELECT id, tenant_id, invoice_pdf FROM payments WHERE id = ?').get(Number(id));
  if (!row) { db.close(); throw new Error('Ödeme bulunamadı.'); }

  const rel = `invoices/${row.tenant_id}/${row.id}.pdf`;
  const abs = invoiceAbsPath(rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, buffer);
  db.prepare('UPDATE payments SET invoice_pdf = ?, invoice_month = ? WHERE id = ?').run(rel, m, row.id);
  db.close();
  return menuPaymentDetail(row.id);
}

module.exports = {
  products, DEFAULT_PRICE, allCustomers, allPayments, overview, updateCustomer,
  menuPaymentDetail, attachMenuInvoice, menuInvoiceFile, invoiceAbsPath,
  adisyonPaymentDetail, attachAdisyonInvoice, adisyonInvoiceFile,
};
