const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { PAGES, pageById } = require('./seoPages');
const { allPosts } = require('./blogPosts');

const DATA_DIR = process.env.POSA360_DATA || path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'seo.db');

let db;

function getDb() {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_FILE);
  db.exec(`
    CREATE TABLE IF NOT EXISTS audits (
      id INTEGER PRIMARY KEY,
      page_id TEXT NOT NULL,
      url TEXT NOT NULL,
      score INTEGER NOT NULL,
      found TEXT NOT NULL,
      issues TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS suggestions (
      id INTEGER PRIMARY KEY,
      page_id TEXT NOT NULL,
      field TEXT NOT NULL,
      current_value TEXT,
      proposed TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      decided_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_sug_status ON suggestions(status);
  `);
  return db;
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function pick(html, re) {
  const m = html.match(re);
  return m ? String(m[1] || m[2] || '').trim() : '';
}

function parsePage(html, headers = {}) {
  const title = pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const description = pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
    || pick(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const canonical = pick(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const h1 = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, '').trim();
  const ogTitle = pick(html, /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i);
  const ogDesc = pick(html, /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
  const ogImage = pick(html, /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i);
  const jsonld = /application\/ld\+json/i.test(html);
  return {
    title,
    description,
    canonical,
    h1,
    ogTitle,
    ogDesc,
    ogImage,
    jsonld,
    robotsHeader: String(headers['x-robots-tag'] || ''),
    bytes: Buffer.byteLength(html),
  };
}

function scoreFound(found) {
  const issues = [];
  let score = 100;
  if (!found.title) { issues.push({ field: 'title', reason: 'Title yok' }); score -= 20; }
  else if (found.title.length < 20) { issues.push({ field: 'title', reason: 'Title çok kısa' }); score -= 8; }
  else if (found.title.length > 65) { issues.push({ field: 'title', reason: 'Title 65 karakteri aşıyor' }); score -= 6; }
  if (!found.description) { issues.push({ field: 'description', reason: 'Description yok' }); score -= 20; }
  else if (found.description.length < 70) { issues.push({ field: 'description', reason: 'Description kısa (70+ olmalı)' }); score -= 8; }
  else if (found.description.length > 160) { issues.push({ field: 'description', reason: 'Description 160 karakteri aşıyor' }); score -= 6; }
  if (!found.h1) { issues.push({ field: 'h1', reason: 'H1 yok' }); score -= 12; }
  if (!found.canonical) { issues.push({ field: 'canonical', reason: 'Canonical yok' }); score -= 10; }
  if (!found.ogTitle) { issues.push({ field: 'og:title', reason: 'Open Graph title yok' }); score -= 6; }
  if (!found.ogDesc) { issues.push({ field: 'og:description', reason: 'Open Graph description yok' }); score -= 6; }
  if (!found.ogImage) { issues.push({ field: 'og:image', reason: 'Open Graph görseli yok' }); score -= 6; }
  if (!found.jsonld) { issues.push({ field: 'jsonld', reason: 'Schema.org JSON-LD yok' }); score -= 8; }
  return { score: Math.max(0, score), issues };
}

async function fetchHtml(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Posa360-SEO/1.0' },
    });
    const html = await res.text();
    return { ok: res.ok, status: res.status, html, headers: Object.fromEntries(res.headers) };
  } finally {
    clearTimeout(t);
  }
}

function proposeFor(page, found, issue) {
  if (issue.field === 'title' || issue.field === 'og:title') {
    return page.title;
  }
  if (issue.field === 'description' || issue.field === 'og:description') {
    return page.description;
  }
  if (issue.field === 'canonical') return page.url;
  if (issue.field === 'og:image') return page.image;
  if (issue.field === 'jsonld') {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: page.title.split('—')[0].trim(),
      url: page.url,
      description: page.description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
    });
  }
  if (issue.field === 'h1') return null;
  return page.title;
}

async function auditPage(page) {
  const got = await fetchHtml(page.url);
  if (!got.ok) {
    return {
      page_id: page.id,
      url: page.url,
      score: 0,
      found: { error: `HTTP ${got.status}` },
      issues: [{ field: 'fetch', reason: `Sayfa açılmadı (${got.status})` }],
    };
  }
  const found = parsePage(got.html, got.headers);
  const { score, issues } = scoreFound(found);
  return { page_id: page.id, url: page.url, score, found, issues };
}

function saveAudit(row) {
  const d = getDb();
  d.prepare(`
    INSERT INTO audits (page_id, url, score, found, issues, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(row.page_id, row.url, row.score, JSON.stringify(row.found), JSON.stringify(row.issues), new Date().toISOString());
}

function addSuggestion(pageId, field, current, proposed, reason) {
  if (!proposed) return;
  const d = getDb();
  const exists = d.prepare(`
    SELECT id FROM suggestions
    WHERE page_id = ? AND field = ? AND status = 'pending'
  `).get(pageId, field);
  if (exists) {
    d.prepare('UPDATE suggestions SET proposed = ?, current_value = ?, reason = ?, created_at = ? WHERE id = ?')
      .run(proposed, current || '', reason, new Date().toISOString(), exists.id);
    return exists.id;
  }
  const info = d.prepare(`
    INSERT INTO suggestions (page_id, field, current_value, proposed, reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, 'pending', ?)
  `).run(pageId, field, current || '', proposed, reason, new Date().toISOString());
  return info.lastInsertRowid;
}

async function scanAll() {
  const results = [];
  for (const page of PAGES) {
    try {
      const row = await auditPage(page);
      saveAudit(row);
      for (const issue of row.issues) {
        const proposed = proposeFor(page, row.found, issue);
        if (proposed) addSuggestion(page.id, issue.field, row.found[issue.field] || row.found.title, proposed, issue.reason);
      }
      results.push(row);
    } catch (e) {
      const row = {
        page_id: page.id, url: page.url, score: 0,
        found: { error: e.message },
        issues: [{ field: 'fetch', reason: e.message }],
      };
      saveAudit(row);
      results.push(row);
    }
  }
  return results;
}

function latestAudits() {
  const d = getDb();
  const rows = d.prepare(`
    SELECT a.* FROM audits a
    JOIN (SELECT page_id, MAX(id) AS id FROM audits GROUP BY page_id) x ON x.id = a.id
  `).all();
  return rows.map((r) => ({
    ...r,
    found: JSON.parse(r.found),
    issues: JSON.parse(r.issues),
    label: (pageById(r.page_id) || {}).label || r.page_id,
    product: (pageById(r.page_id) || {}).product || '',
  }));
}

function listSuggestions(status) {
  const d = getDb();
  const rows = status
    ? d.prepare('SELECT * FROM suggestions WHERE status = ? ORDER BY id DESC').all(status)
    : d.prepare('SELECT * FROM suggestions ORDER BY id DESC LIMIT 80').all();
  return rows.map((r) => ({
    ...r,
    label: (pageById(r.page_id) || {}).label || r.page_id,
    url: (pageById(r.page_id) || {}).url || '',
  }));
}

function upsertTag(html, attr, key, value) {
  const re = new RegExp(`<meta[^>]*${attr}=["']${key}["'][^>]*>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${esc(value)}">`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<\/head>/i, `  ${tag}\n</head>`);
}

function applyToHtml(html, field, value, page) {
  if (field === 'title') {
    if (/<title[^>]*>[\s\S]*?<\/title>/i.test(html)) {
      return html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title>${esc(value)}</title>`);
    }
    return html.replace(/<\/head>/i, `  <title>${esc(value)}</title>\n</head>`);
  }
  if (field === 'description') return upsertTag(html, 'name', 'description', value);
  if (field === 'og:title') return upsertTag(html, 'property', 'og:title', value);
  if (field === 'og:description') return upsertTag(html, 'property', 'og:description', value);
  if (field === 'og:image') return upsertTag(html, 'property', 'og:image', value);
  if (field === 'canonical') {
    const tag = `<link rel="canonical" href="${esc(value)}">`;
    if (/<link[^>]+rel=["']canonical["'][^>]*>/i.test(html)) {
      return html.replace(/<link[^>]+rel=["']canonical["'][^>]*>/i, tag);
    }
    return html.replace(/<\/head>/i, `  ${tag}\n</head>`);
  }
  if (field === 'jsonld') {
    const block = `<script type="application/ld+json">${value}</script>`;
    if (/<script type="application\/ld\+json">[\s\S]*?<\/script>/i.test(html)) {
      return html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, block);
    }
    return html.replace(/<\/head>/i, `  ${block}\n</head>`);
  }
  if (page && field === 'h1') return html;
  return html;
}

function applySuggestion(id) {
  const d = getDb();
  const row = d.prepare('SELECT * FROM suggestions WHERE id = ?').get(Number(id));
  if (!row) throw new Error('Öneri bulunamadı.');
  if (row.status !== 'pending') throw new Error('Bu öneri zaten işlendi.');
  const page = pageById(row.page_id);
  if (!page || !page.file) throw new Error('Bu sayfa dosyadan güncellenemiyor.');
  if (!fs.existsSync(page.file)) throw new Error('HTML dosyası yok.');
  if (row.field === 'h1' || row.field === 'fetch') throw new Error('Bu alan otomatik yazılamaz.');
  const html = fs.readFileSync(page.file, 'utf8');
  const next = applyToHtml(html, row.field, row.proposed, page);
  if (next === html) throw new Error('Dosyada değişiklik yapılamadı.');
  fs.writeFileSync(page.file, next);
  d.prepare("UPDATE suggestions SET status = 'applied', decided_at = ? WHERE id = ?")
    .run(new Date().toISOString(), row.id);
  return { ok: true, page: page.id, field: row.field };
}

function rejectSuggestion(id) {
  const d = getDb();
  const row = d.prepare('SELECT * FROM suggestions WHERE id = ?').get(Number(id));
  if (!row) throw new Error('Öneri bulunamadı.');
  d.prepare("UPDATE suggestions SET status = 'rejected', decided_at = ? WHERE id = ?")
    .run(new Date().toISOString(), row.id);
  return { ok: true };
}

// Panelden önceden uygulanmış öneriler her açılışta HTML'e yeniden yazılır.
// Sayfanın kendisi sonradan elle güncellendiyse (ör. yeni title/JSON-LD), eski öneri
// bu güncellemeyi ezmesin: yalnızca bugünkü önerinin aynısıysa ve JSON-LD için
// sayfada hiç JSON-LD yoksa yeniden yazılır.
function stillWanted(row, page, html) {
  if (row.field === 'jsonld') return !/application\/ld\+json/i.test(html);
  const now = proposeFor(page, {}, { field: row.field });
  return now === row.proposed;
}

function reapplyApplied() {
  const d = getDb();
  const rows = d.prepare("SELECT * FROM suggestions WHERE status = 'applied' ORDER BY id").all();
  let n = 0;
  for (const row of rows) {
    const page = pageById(row.page_id);
    if (!page || !page.file || !fs.existsSync(page.file)) continue;
    if (row.field === 'h1' || row.field === 'fetch') continue;
    const html = fs.readFileSync(page.file, 'utf8');
    if (!stillWanted(row, page, html)) continue;
    const next = applyToHtml(html, row.field, row.proposed, page);
    if (next !== html) {
      fs.writeFileSync(page.file, next);
      n += 1;
    }
  }
  return n;
}

function dashboard() {
  const audits = latestAudits();
  const pending = listSuggestions('pending');
  const avg = audits.length
    ? Math.round(audits.reduce((s, a) => s + a.score, 0) / audits.length)
    : null;
  const byProduct = {};
  for (const a of audits) {
    const key = a.product || 'hub';
    if (!byProduct[key]) byProduct[key] = { product: key, n: 0, score: 0, issues: 0 };
    byProduct[key].n += 1;
    byProduct[key].score += a.score;
    byProduct[key].issues += (a.issues || []).length;
  }
  const products = Object.values(byProduct).map((p) => ({
    ...p,
    score: p.n ? Math.round(p.score / p.n) : 0,
  }));
  return {
    avg,
    pages: audits,
    pending,
    recent: listSuggestions(),
    products,
    blogCount: allPosts().length,
    lastScan: audits[0] ? audits.reduce((m, a) => (a.created_at > m ? a.created_at : m), audits[0].created_at) : null,
  };
}

const SITE = 'https://posa360.com';

function sitemapXml() {
  const posts = allPosts();
  const latest = posts.length ? posts[0].date : '';
  // Bu site haritası yalnızca posa360.com adreslerini içerir; diğer ürünlerin
  // (posaadisyon.com, *.posa360.com) kendi site haritaları vardır.
  const own = PAGES.filter((p) => p.url.startsWith(`${SITE}/`));
  const pri = (p) => {
    if (p.url === `${SITE}/`) return '1.0';
    if (p.id === 'hub-mobil' || p.id === 'hub-eticaret') return '0.9';
    return '0.3';
  };
  const urls = [
    ...own.map((p) => ({ loc: p.url, pri: pri(p), freq: p.id.startsWith('hub-') && pri(p) === '0.3' ? 'yearly' : 'weekly' })),
    { loc: `${SITE}/blog`, pri: '0.8', freq: 'weekly', lastmod: latest },
    ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, pri: '0.7', freq: 'monthly', lastmod: p.updated || p.date })),
  ];
  const body = urls.map((u) => {
    const lm = u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : '';
    return `  <url><loc>${u.loc}</loc>${lm}<changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// Arama motorları ve yapay zekâ arama/asistan botları açıkça izinli.
// Kendi grubu olan bot "*" grubunu okumaz; kurallar bu yüzden tek grupta.
const BOTS = [
  '*',
  'Googlebot', 'Bingbot', 'Google-Extended', 'Applebot', 'Applebot-Extended',
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'CCBot', 'meta-externalagent', 'DuckAssistBot', 'YandexBot',
];

function robotsTxt() {
  const agents = BOTS.map((b) => `User-agent: ${b}`).join('\n');
  return `${agents}\nAllow: /\nDisallow: /cem\nDisallow: /cem/\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n\n# Yapay zekâ asistanları için özet: ${SITE}/llms.txt\n`;
}

module.exports = {
  getDb,
  scanAll,
  dashboard,
  listSuggestions,
  applySuggestion,
  rejectSuggestion,
  reapplyApplied,
  sitemapXml,
  robotsTxt,
  parsePage,
};
