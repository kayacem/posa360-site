// posa360.com başvuru formları (paket, altyapı geçişi, mobil uygulama).
// Eskiden eticaret.posa360.com motoruna (/api/app/basvuru, Postgres) gidiyordu;
// artık bu sitenin kendi SQLite dosyasında tutulur ve Cem paneline düşer.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const FILE = process.env.LEADS_DB || path.join(__dirname, '..', 'data', 'basvurular.db');

const PLANS = {
  ucretsiz: 'Posa Start',
  baslangic: 'Posa Grow',
  profesyonel: 'Posa Advanced',
  kurumsal: 'Posa Enterprise',
  gecis: 'Altyapı geçişi',
  mobil: 'Mobil uygulama',
  posa360: 'Posa Grow',
};

let db = null;
function conn() {
  if (db) return db;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  db = new Database(FILE);
  db.pragma('journal_mode = WAL');
  db.exec(`CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref TEXT NOT NULL,
    created_at TEXT NOT NULL,
    name TEXT NOT NULL,
    company TEXT,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    plan TEXT NOT NULL,
    billing TEXT NOT NULL,
    ip TEXT,
    status TEXT NOT NULL DEFAULT 'yeni'
  )`);
  return db;
}

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

function validate(body) {
  const b = body || {};
  if (b.website) return { error: 'Geçersiz istek' }; // bal küpü alanı
  const name = clean(b.name, 120);
  const email = clean(b.email, 160).toLowerCase();
  const phone = clean(b.phone, 40);
  const company = clean(b.company, 400);
  const plan = clean(b.plan, 40).toLowerCase();
  const billing = b.billing === 'yearly' ? 'yearly' : 'monthly';
  if (!name || !email || !phone) return { error: 'Ad, e-posta ve telefon zorunlu' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'E-posta adresi geçersiz' };
  if (phone.replace(/\D/g, '').length < 10) return { error: 'Telefon numarası geçersiz' };
  if (!PLANS[plan]) return { error: 'Paket seçin' };
  return { data: { name, email, phone, company, plan, billing } };
}

function add(data, ip) {
  const ref = `P360-${require('crypto').randomBytes(3).toString('hex').toUpperCase()}`;
  const created_at = new Date().toISOString();
  const info = conn().prepare(`INSERT INTO leads (ref, created_at, name, company, email, phone, plan, billing, ip)
    VALUES (@ref, @created_at, @name, @company, @email, @phone, @plan, @billing, @ip)`)
    .run({ ...data, company: data.company || null, ref, created_at, ip: ip || null });
  return { id: info.lastInsertRowid, ref, created_at };
}

function list(limit = 500) {
  return conn().prepare('SELECT * FROM leads ORDER BY id DESC LIMIT ?').all(limit)
    .map((r) => ({ ...r, planLabel: PLANS[r.plan] || r.plan }));
}

function setStatus(id, status) {
  if (!['yeni', 'arandi', 'kapandi'].includes(status)) throw new Error('Geçersiz durum');
  const r = conn().prepare('UPDATE leads SET status = ? WHERE id = ?').run(status, Number(id));
  if (!r.changes) throw new Error('Başvuru bulunamadı');
}

function summary(row) {
  return [
    `Yeni başvuru ${row.ref}`,
    `${PLANS[row.plan] || row.plan}${row.plan === 'gecis' || row.plan === 'mobil' ? '' : ` · ${row.billing === 'yearly' ? 'yıllık' : 'aylık'}`}`,
    `${row.name}${row.company ? ` · ${row.company}` : ''}`,
    `${row.email} · ${row.phone}`,
  ].join('\n');
}

module.exports = { PLANS, validate, add, list, setStatus, summary };
