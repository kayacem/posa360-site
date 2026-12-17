const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const {
  overview, allCustomers, allPayments, products, updateCustomer,
  menuPaymentDetail, attachMenuInvoice, menuInvoiceFile,
  adisyonPaymentDetail, attachAdisyonInvoice, adisyonInvoiceFile,
} = require('./lib/catalog');
const seo = require('./lib/seo');
const { llmsTxt, llmsFullTxt } = require('./lib/llms');
const telegram = require('../../lib/telegram-notify');
const leads = require('./lib/leads');
const { listPage, postPage } = require('./lib/blogRender');
const fiyat = require('./lib/fiyat');

// Fiyat yer tutucularını ({{fiyat:...}}) tek kaynaktan doldurarak HTML gönderir.
function sendHtml(res, abs) {
  fs.readFile(abs, 'utf8', (err, html) => {
    if (err) return res.status(404).type('html').send('<h1>Sayfa bulunamadı</h1>');
    res.type('html').send(fiyat.render(html));
  });
}
const {
  safeEqual, checkPassword, checkTotp, parseAllowIps, ipAllowed, limiter, securityHeaders,
} = require('./lib/security');

const PORT = Number(process.env.PORT || 3016);
const USER = String(process.env.CEM_ADMIN_USER || 'cem');
const PASS_HASH = String(process.env.CEM_ADMIN_PASSWORD_HASH || '');
const PASS_PLAIN = String(process.env.CEM_ADMIN_PASSWORD || '');
const TOTP = String(process.env.CEM_TOTP_SECRET || '');
const GATE = String(process.env.CEM_GATE_KEY || '');
const ALLOW_IPS = parseAllowIps(process.env.CEM_ALLOW_IPS);
const SECRET = String(process.env.SESSION_SECRET || '');

if (SECRET.length < 32) {
  console.error('SESSION_SECRET en az 32 karakter olmalı.');
  process.exit(1);
}
if (!PASS_HASH && !PASS_PLAIN) {
  console.error('CEM_ADMIN_PASSWORD_HASH veya CEM_ADMIN_PASSWORD gerekli.');
  process.exit(1);
}

const app = express();
const loginLimit = limiter(15 * 60 * 1000, 5, 30 * 60 * 1000);
const leadLimit = limiter(60 * 60 * 1000, 5, 60 * 60 * 1000);

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
app.use(session({
  name: 'posa.cem.sid',
  secret: SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/cem',
  },
}));

function clientIp(req) {
  return String(req.ip || '').replace(/^::ffff:/, '') || 'x';
}

function deny(res, api) {
  if (api) return res.status(404).json({ error: 'Not found' });
  return res.status(404).type('text').send('Not found');
}

function hasGate(req) {
  if (!GATE) return true;
  if (req.session && req.session.cemGate) return true;
  const k = String(req.query.k || '');
  return k && safeEqual(k, GATE);
}

app.use('/cem', (req, res, next) => {
  securityHeaders(req, res, () => {});
  if (!ipAllowed(clientIp(req), ALLOW_IPS)) return deny(res, req.path.startsWith('/api'));
  next();
});

function requireCem(req, res, next) {
  if (req.session && req.session.cem) return next();
  return res.status(401).json({ error: 'Giriş gerekli.' });
}

app.post('/cem/api/login', async (req, res) => {
  const ip = clientIp(req);
  const hit = loginLimit(ip);
  if (hit.blocked) {
    return res.status(429).json({ error: 'Çok fazla deneme. 30 dakika bekleyin.' });
  }
  const user = String(req.body.user || '').trim();
  const password = String(req.body.password || '');
  const otp = String(req.body.otp || '');
  const userOk = safeEqual(user, USER);
  const passOk = await checkPassword(password, PASS_HASH, PASS_PLAIN);
  const otpOk = checkTotp(otp, TOTP);
  if (!userOk || !passOk || !otpOk) {
    return res.status(401).json({ error: 'Kullanıcı, şifre veya doğrulama kodu hatalı.' });
  }
  req.session.cem = { user };
  res.json({ ok: true, user });
});

app.post('/cem/api/logout', (req, res) => {
  const gate = req.session && req.session.cemGate;
  req.session.regenerate((err) => {
    if (err) return req.session.destroy(() => res.json({ ok: true }));
    if (gate) req.session.cemGate = true;
    res.json({ ok: true });
  });
});

app.get('/cem/api/me', (req, res) => {
  if (!req.session.cem) return res.status(401).json({ error: 'Giriş gerekli.' });
  res.json({ user: req.session.cem.user });
});

app.get('/cem/api/overview', requireCem, async (req, res) => {
  try { res.json(await overview()); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/cem/api/customers', requireCem, async (req, res) => {
  try {
    const all = await allCustomers();
    const key = req.query.product;
    res.json({ products, customers: key && all[key] ? all[key] : Object.values(all).flat() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/cem/api/payments', requireCem, async (req, res) => {
  try { res.json({ payments: await allPayments() }); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/cem/api/payments/:product/:id', requireCem, async (req, res) => {
  try {
    if (req.params.product === 'menu') return res.json(menuPaymentDetail(req.params.id));
    if (req.params.product === 'adisyon') return res.json(await adisyonPaymentDetail(req.params.id));
    return res.status(400).json({ error: 'Bu üründe fatura yok.' });
  } catch (e) { res.status(404).json({ error: e.message }); }
});

app.get('/cem/api/payments/:product/:id/invoice', requireCem, async (req, res) => {
  try {
    const abs = req.params.product === 'menu'
      ? menuInvoiceFile(req.params.id)
      : req.params.product === 'adisyon'
        ? await adisyonInvoiceFile(req.params.id)
        : null;
    if (!abs) return res.status(404).send('PDF yok');
    const detail = req.params.product === 'menu'
      ? menuPaymentDetail(req.params.id)
      : await adisyonPaymentDetail(req.params.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="fatura-${detail.invoice_month || detail.id}.pdf"`);
    res.sendFile(abs);
  } catch (e) { res.status(404).send(e.message); }
});

app.post('/cem/api/payments/:product/:id/invoice', requireCem, express.raw({ type: 'application/pdf', limit: '20mb' }), async (req, res) => {
  try {
    const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || []);
    const payload = { month: req.query.month, buffer: buf };
    if (req.params.product === 'menu') return res.json(attachMenuInvoice(req.params.id, payload));
    if (req.params.product === 'adisyon') return res.json(await attachAdisyonInvoice(req.params.id, payload));
    return res.status(400).json({ error: 'Bu üründe fatura yok.' });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.patch('/cem/api/customers/:product/:id', requireCem, async (req, res) => {
  try {
    await updateCustomer(req.params.product, req.params.id, req.body || {});
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get('/cem/api/seo', requireCem, (req, res) => {
  try { res.json(seo.dashboard()); } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/cem/api/seo/scan', requireCem, async (req, res) => {
  try { res.json({ ok: true, results: await seo.scanAll() }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/cem/api/seo/apply/:id', requireCem, (req, res) => {
  try { res.json(seo.applySuggestion(req.params.id)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.post('/cem/api/seo/reject/:id', requireCem, (req, res) => {
  try { res.json(seo.rejectSuggestion(req.params.id)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.get('/cem/api/basvurular', requireCem, (req, res) => {
  try {
    res.json({ leads: leads.list() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.patch('/cem/api/basvurular/:id', requireCem, (req, res) => {
  try {
    leads.setStatus(req.params.id, String((req.body || {}).status || ''));
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get(['/cem', '/cem/'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'cem', 'index.html'));
});

// Tek adres kuralı: aynı sayfanın kopya adresleri kalıcı olarak asıl adrese yönlenir.
const CANONICAL_PATHS = {
  '/mobil/': '/mobil',
  '/mobil-uygulama': '/mobil',
  '/mobil-uygulama/': '/mobil',
  '/eticaret/': '/eticaret',
  '/blog/': '/blog',
  '/index.html': '/',
  '/abonelik-sozlesmesi/': '/abonelik-sozlesmesi',
  '/kvkk-aydinlatma/': '/kvkk-aydinlatma',
  '/kullanim-kosullari': '/abonelik-sozlesmesi',
  '/kullanim-kosullari/': '/abonelik-sozlesmesi',
  '/kvkk': '/kvkk-aydinlatma',
  '/kvkk/': '/kvkk-aydinlatma',
};
// Express varsayılanda sondaki "/" farkını görmezden gelir; bu yüzden yol birebir karşılaştırılır.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const to = Object.prototype.hasOwnProperty.call(CANONICAL_PATHS, req.path) ? CANONICAL_PATHS[req.path] : null;
  if (!to) return next();
  const q = req.originalUrl.indexOf('?');
  return res.redirect(301, to + (q >= 0 ? req.originalUrl.slice(q) : ''));
});

app.get('/llms.txt', (req, res) => {
  res.type('text/plain; charset=utf-8').set('Cache-Control', 'public, max-age=3600').send(fiyat.render(llmsTxt()));
});
app.get('/llms-full.txt', (req, res) => {
  res.type('text/plain; charset=utf-8').set('Cache-Control', 'public, max-age=3600').send(fiyat.render(llmsFullTxt()));
});
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(seo.robotsTxt());
});
app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml').send(seo.sitemapXml());
});
// Mağaza girişi: her mağazanın paneli kendi adresinde (ad.posa360.com/ps-admin).
app.get('/giris', (req, res) => {
  sendHtml(res, path.join(__dirname, 'public', 'giris.html'));
});
// Eski adresler (eticaret.posa360.com motorundan kalan). nginx'teki posa360-musteri-login
// include'u kaldırılınca bu yönlendirmeler devreye girer.
app.get(['/login', '/musteri', '/musteri/login'], (req, res) => res.redirect(301, '/giris'));
app.get('/musteri/basvuru', (req, res) => res.redirect(302, '/?paketler=1#paketler'));

app.get('/eticaret', (req, res) => {
  sendHtml(res, path.join(__dirname, 'public', 'eticaret.html'));
});
app.get('/mobil', (req, res) => {
  sendHtml(res, path.join(__dirname, 'public', 'mobil.html'));
});
app.get('/abonelik-sozlesmesi', (req, res) => {
  sendHtml(res, path.join(__dirname, 'public', 'abonelik-sozlesmesi.html'));
});
app.get('/kvkk-aydinlatma', (req, res) => {
  sendHtml(res, path.join(__dirname, 'public', 'kvkk-aydinlatma.html'));
});
app.get('/blog', (req, res) => {
  res.type('html').send(fiyat.render(listPage()));
});
app.get('/blog/:slug', (req, res) => {
  const html = postPage(req.params.slug);
  // Yayından kalkan (gizli ürün) yazıları blog listesine yönlendir.
  if (!html && require('./lib/blogPosts').POSTS.some((p) => p.slug === req.params.slug)) {
    return res.redirect(301, '/blog');
  }
  if (!html) return res.status(404).type('html').send('<h1>Yazı bulunamadı</h1>');
  res.type('html').send(fiyat.render(html));
});

// Kök dizindeki .html dosyaları fiyat yer tutucularıyla doldurulur.
app.get(/^\/[a-z0-9-]+\.html$/, (req, res, next) => {
  const abs = path.join(__dirname, 'public', req.path.slice(1));
  if (!fs.existsSync(abs)) return next();
  sendHtml(res, abs);
});
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.get('/', (req, res) => sendHtml(res, path.join(__dirname, 'public', 'index.html')));

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

async function notifyLead(row) {
  try {
    const { token, chat } = telegram.creds();
    if (!token) return;
    const id = await telegram.resolveChatId(token, chat);
    if (!id) return;
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: id, text: leads.summary(row), disable_web_page_preview: true }),
    });
  } catch (e) {
    console.error('basvuru telegram', e.message);
  }
}

// Paket / altyapı geçişi / mobil uygulama formları. /api/app/basvuru eski adres:
// nginx include kaldırılana kadar oraya gelen istek eski motora gider, sonra buraya.
app.post(['/api/basvuru', '/api/app/basvuru'], (req, res) => {
  const ip = clientIp(req);
  if (leadLimit(ip).blocked) {
    return res.status(429).json({ error: 'Çok fazla deneme. Bir saat sonra tekrar deneyin ya da WhatsApp\'tan yazın.' });
  }
  const v = leads.validate(req.body);
  if (v.error) return res.status(400).json({ error: v.error });
  try {
    const out = leads.add(v.data, ip);
    notifyLead({ ...v.data, ...out });
    res.status(201).json({ ok: true, ref: out.ref });
  } catch (e) {
    console.error('basvuru', e.message);
    res.status(500).json({ error: 'Başvuru alınamadı, WhatsApp\'tan yazabilirsiniz.' });
  }
});

app.listen(PORT, () => {
  try { seo.reapplyApplied(); } catch (e) { console.error('seo reapply', e.message); }
  const every = Number(process.env.SEO_SCAN_MS || 12 * 60 * 60 * 1000);
  setTimeout(() => {
    seo.scanAll().catch((e) => console.error('seo scan', e.message));
  }, 20 * 1000);
  setInterval(() => {
    seo.scanAll().catch((e) => console.error('seo scan', e.message));
  }, every);
  const { token } = telegram.creds();
  if (token) {
    telegram.resolveChatId(token, telegram.creds().chat).then((id) => {
      if (id) console.log('telegram chat hazır');
      else console.log('telegram: chat bekleniyor — bota /start veya kanala admin ekleyin');
    }).catch(() => {});
  }
  console.log(`Posa 360 http://localhost:${PORT}`);
});
