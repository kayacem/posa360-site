#!/usr/bin/env node
// Fiyat tek kaynaktan (/opt/posa/fiyatlar.json) statik yerlere yayılır:
//  1) posaadisyon.com: apps/web/public-sablon/**.html şablonlarındaki {{fiyat:...}} doldurulup
//     apps/web/public/ altına yazılır (yalnız değişen dosyalar).
//  2) Adisyon API: yeni kayıtların planı (Posa 360 Advanced, id 4) price_monthly = advanced.aylik.
// posa360.com, kayit.posa360.com ve mağaza ödemeleri dosyayı zaten çalışırken okur.
// posa-fiyat.path dosya değişince bunu kendiliğinden çalıştırır; elle: node scripts/fiyat-yay.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const fiyat = require('../lib/fiyat');

const WEB = process.env.FIYAT_WEB_DIR || '/opt/posa/apps/web';
const SABLON = path.join(WEB, 'public-sablon');
const HEDEF = path.join(WEB, 'public');
const ENV = process.env.FIYAT_DB_ENV || '/opt/posa/.env';
const PLAN_ID = Number(process.env.FIYAT_ADISYON_PLAN_ID || 4);
const DRY = process.argv.includes('--dry');

function strict() {
  // Bozuk dosyada hiçbir şeyi değiştirme.
  const j = JSON.parse(fs.readFileSync(fiyat.fiyatFile(), 'utf8'));
  for (const id of ['grow', 'advanced']) {
    for (const k of ['aylik', 'yillik']) {
      const n = Number(j?.[id]?.[k]);
      if (!Number.isFinite(n) || n <= 0) throw new Error(`fiyatlar.json: ${id}.${k} geçersiz`);
    }
  }
  return fiyat.fiyatlar();
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function sayfalar() {
  if (!fs.existsSync(SABLON)) return { yazilan: 0, toplam: 0 };
  let yazilan = 0;
  const files = walk(SABLON);
  for (const src of files) {
    const rel = path.relative(SABLON, src);
    const dst = path.join(HEDEF, rel);
    const html = fiyat.render(fs.readFileSync(src, 'utf8'));
    if (/\{\{fiyat:/.test(html)) throw new Error(`doldurulamayan yer tutucu: ${rel}`);
    const eski = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null;
    if (eski === html) continue;
    if (!DRY) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      const tmp = `${dst}.tmp-${process.pid}`;
      fs.writeFileSync(tmp, html, { mode: 0o644 });
      try {
        const st = fs.statSync(src);
        fs.chownSync(tmp, st.uid, st.gid);
      } catch {}
      fs.renameSync(tmp, dst);
    }
    yazilan += 1;
  }
  return { yazilan, toplam: files.length };
}

function dbUrl() {
  const txt = fs.readFileSync(ENV, 'utf8');
  const m = txt.match(/^DATABASE_URL=["']?([^"'\n]+)/m);
  if (!m) throw new Error('DATABASE_URL yok');
  return m[1].replace(/\?schema=public$/, '');
}

function adisyonPlan(aylik) {
  if (!fs.existsSync(ENV)) return 'atlandı (env yok)';
  const sql = `UPDATE plans SET price_monthly = ${Number(aylik).toFixed(2)} WHERE id = ${PLAN_ID} AND price_monthly <> ${Number(aylik).toFixed(2)}`;
  if (DRY) return `dry: ${sql}`;
  const out = execFileSync('psql', [dbUrl(), '-v', 'ON_ERROR_STOP=1', '-At', '-c', sql], { encoding: 'utf8' });
  return out.trim();
}

try {
  const f = strict();
  const s = sayfalar();
  const db = adisyonPlan(f.advanced.aylik);
  console.log(`fiyat-yay: grow ${f.grow.aylik}/${f.grow.yillik}, advanced ${f.advanced.aylik}/${f.advanced.yillik}; posaadisyon ${s.yazilan}/${s.toplam} sayfa; adisyon planı: ${db}`);
} catch (e) {
  console.error(`fiyat-yay: HATA ${e.message}`);
  process.exit(1);
}
