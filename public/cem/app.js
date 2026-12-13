const state = { view: 'ozet', q: '', overview: null, customers: [], payments: [], seo: null, leads: [] };
const TITLES = {
  ozet: 'Özet', adisyon: 'Adisyon', randevu: 'Randevu', yonet: 'Yönet',
  ajans: 'Ajans', otel: 'Konaklama', menu: 'QR Menü', odemeler: 'Ödemeler', basvurular: 'Başvurular', seo: 'SEO',
};

function money(n) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n || 0);
}
function when(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}
function badge(c) {
  if (c.expired) return '<span class="badge warn">Doldu</span>';
  if (c.billing === 'paid') return `<span class="badge paid">Ödedi${c.days_left != null ? ` · ${c.days_left}g` : ''}</span>`;
  if (c.billing === 'trial') return `<span class="badge trial">Deneme${c.days_left != null ? ` · ${c.days_left}g` : ''}</span>`;
  return `<span class="badge">${c.billing || c.status || '—'}</span>`;
}
function contact(c) {
  const bits = [];
  if (c.email) bits.push(`<a href="mailto:${c.email}">${c.email}</a>`);
  if (c.phone) bits.push(`<a href="tel:${c.phone}">${c.phone}</a>`);
  return bits.join('<br>') || '<span class="muted">—</span>';
}
function canInvoice(p) {
  return p.product === 'menu' || p.product === 'adisyon' || p.productLabel === 'Adisyon' || p.productLabel === 'QR Menü';
}

function match(row) {
  const q = state.q.trim().toLocaleLowerCase('tr-TR');
  if (!q) return true;
  return [row.name, row.contact, row.email, row.phone, row.slug, row.tenant_name, row.productLabel]
    .filter(Boolean).join(' ').toLocaleLowerCase('tr-TR').includes(q);
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw Object.assign(new Error('auth'), { auth: true });
  if (!res.ok) throw new Error(data.error || 'İşlem başarısız');
  return data;
}

function showLogin() {
  document.getElementById('loginView').classList.remove('hidden');
  document.getElementById('appView').classList.add('hidden');
}
function showApp() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('appView').classList.remove('hidden');
}

function customerTable(list) {
  const rows = list.filter(match);
  if (!rows.length) return '<div class="table-card"><p class="muted">Kayıt yok.</p></div>';
  return `<div class="table-card"><table>
    <thead><tr><th>İşletme</th><th>İletişim</th><th>Kayıt</th><th>Abonelik</th><th>Fiyat / ay</th><th>Hesap</th></tr></thead>
    <tbody>${rows.map((c) => `<tr>
      <td><strong>${c.name}</strong><br><span class="muted">${c.slug ? `<a href="${c.href}" target="_blank" rel="noopener">${c.slug}</a>` : c.productLabel}</span></td>
      <td>${contact(c)}</td>
      <td class="muted">${when(c.created_at)}</td>
      <td>
        ${badge(c)}
        <div class="sub-days">
          <button type="button" class="btn small ghost" data-days="${c.product}" data-id="${c.id}" data-delta="-30">−30g</button>
          <button type="button" class="btn small" data-days="${c.product}" data-id="${c.id}" data-delta="30">+30g</button>
        </div>
      </td>
      <td>
        <form class="price-form" data-product="${c.product}" data-id="${c.id}">
          <input type="number" min="0" step="1" name="price" value="${c.monthly_price}">
          <button class="btn small" type="submit">Kaydet</button>
        </form>
      </td>
      <td>
        <span class="badge ${c.enabled ? 'ok' : 'warn'}">${c.enabled ? 'Aktif' : 'Pasif'}</span>
        <button class="btn small ${c.enabled ? 'ghost' : ''}" data-toggle="${c.product}" data-id="${c.id}" data-next="${c.enabled ? 'pasif' : 'active'}">${c.enabled ? 'Pasif yap' : 'Aktif yap'}</button>
      </td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function monthLabel(ym) {
  if (!ym) return '—';
  const [y, m] = String(ym).split('-');
  const d = new Date(Number(y), Number(m) - 1, 1);
  if (Number.isNaN(d.getTime())) return ym;
  return d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
}

function monthOptions(selected) {
  const now = new Date();
  const opts = [];
  for (let i = 0; i < 18; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    opts.push(`<option value="${val}" ${val === selected ? 'selected' : ''}>${monthLabel(val)}</option>`);
  }
  return opts.join('');
}

function paymentTable(list) {
  const rows = list.filter(match);
  if (!rows.length) return '<div class="table-card"><p class="muted">Ödeme yok.</p></div>';
  return `<div class="table-card"><table>
    <thead><tr><th>Tarih</th><th>Ürün</th><th>Müşteri</th><th>Tutar</th><th>Fatura</th><th></th></tr></thead>
    <tbody>${rows.map((p) => `<tr>
      <td>${when(p.created_at)}</td>
      <td>${p.productLabel}</td>
      <td>${p.tenant_name}</td>
      <td><strong>${money(p.amount)}</strong></td>
      <td>${p.has_invoice ? `<span class="badge ok">${monthLabel(p.invoice_month)}</span>` : '<span class="muted">Yok</span>'}</td>
      <td>${canInvoice(p) ? `<button class="btn small ghost" data-pay="${p.product}" data-id="${p.id}">Detay</button>` : '<span class="muted">—</span>'}</td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const LEAD_STATUS = { yeni: 'Yeni', arandi: 'Arandı', kapandi: 'Kapandı' };
function leadTable(list) {
  const q = state.q.trim().toLocaleLowerCase('tr-TR');
  const rows = list.filter((l) => !q || [l.ref, l.name, l.company, l.email, l.phone, l.planLabel]
    .filter(Boolean).join(' ').toLocaleLowerCase('tr-TR').includes(q));
  if (!rows.length) return '<div class="table-card"><p class="muted">Başvuru yok.</p></div>';
  return `<div class="table-card"><table>
    <thead><tr><th>Tarih</th><th>Paket</th><th>Kişi</th><th>İletişim</th><th>Durum</th></tr></thead>
    <tbody>${rows.map((l) => `<tr>
      <td>${when(l.created_at)}<br><small class="muted">${esc(l.ref)}</small></td>
      <td>${esc(l.planLabel)}${l.plan === 'gecis' || l.plan === 'mobil' ? '' : `<br><small class="muted">${l.billing === 'yearly' ? 'yıllık' : 'aylık'}</small>`}</td>
      <td><strong>${esc(l.name)}</strong>${l.company ? `<br><small class="muted">${esc(l.company)}</small>` : ''}</td>
      <td><a href="mailto:${esc(l.email)}">${esc(l.email)}</a><br><a href="tel:${esc(l.phone)}">${esc(l.phone)}</a></td>
      <td><select data-lead="${esc(l.id)}">${Object.entries(LEAD_STATUS).map(([k, v]) => `<option value="${k}" ${k === l.status ? 'selected' : ''}>${v}</option>`).join('')}</select></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function invoiceLine(label, value) {
  return `<div><small>${label}</small><strong>${value || '—'}</strong></div>`;
}

async function showPaymentDetail(product, id) {
  const box = document.getElementById('content');
  box.innerHTML = '<p class="muted">Yükleniyor…</p>';
  try {
    const p = await api(`/cem/api/payments/${product}/${id}`);
    const inv = p.invoice || {};
    const type = inv.type === 'individual' ? 'Bireysel' : 'Firma';
    box.innerHTML = `
      <button class="btn small ghost pay-back" type="button" id="payBack">← Ödemeler</button>
      <div class="pay-detail">
        <div class="table-card">
          <h2>Fatura bilgileri</h2>
          <p class="muted">${p.tenant_name} · ${p.productLabel} · ${money(p.amount)} · ${when(p.created_at)}</p>
          <div class="bill-grid">
            ${invoiceLine('Tür', type)}
            ${invoiceLine(inv.type === 'individual' ? 'Ad soyad' : 'Unvan', inv.name)}
            ${invoiceLine(inv.type === 'individual' ? 'TCKN' : 'VKN', inv.tax_id)}
            ${invoiceLine('Vergi dairesi', inv.tax_office)}
            ${invoiceLine('Adres', inv.address)}
            ${invoiceLine('E-posta', inv.email)}
            ${invoiceLine('Telefon', inv.phone)}
          </div>
        </div>
        <div class="table-card">
          <h2>Fatura PDF</h2>
          <p class="muted">Kestiğin e-faturayı ay seçip yükle. Müşteri Abonelik → Fatura görüntüle ile bu PDF’i açar.</p>
          ${p.has_invoice ? `<p class="ok-line">Yüklü: ${monthLabel(p.invoice_month)} · <a href="/cem/api/payments/${product}/${id}/invoice" target="_blank" rel="noopener">PDF’i aç</a></p>` : '<p class="muted">Henüz PDF yok.</p>'}
          <label>Ay
            <select id="invMonth">${monthOptions(p.invoice_month)}</select>
          </label>
          <label>PDF
            <input id="invFile" type="file" accept="application/pdf">
          </label>
          <button class="btn" type="button" id="invUpload">${p.has_invoice ? 'PDF’i değiştir' : 'PDF yükle'}</button>
          <p class="error" id="invError"></p>
        </div>
      </div>`;
    document.getElementById('payBack').addEventListener('click', () => showView('odemeler'));
    document.getElementById('invUpload').addEventListener('click', () => uploadInvoice(product, id));
  } catch (e) {
    if (e.auth) showLogin();
    else box.innerHTML = `<p class="error" style="display:block">${e.message}</p><button class="btn small ghost" id="payBack">← Ödemeler</button>`;
    const back = document.getElementById('payBack');
    if (back) back.addEventListener('click', () => showView('odemeler'));
  }
}

async function uploadInvoice(product, id) {
  const err = document.getElementById('invError');
  const file = document.getElementById('invFile').files[0];
  const month = document.getElementById('invMonth').value;
  err.style.display = 'none';
  if (!file) { err.textContent = 'PDF seç.'; err.style.display = 'block'; return; }
  if (file.size > 20 * 1024 * 1024) {
    err.textContent = 'PDF en fazla 20 MB olabilir.';
    err.style.display = 'block';
    return;
  }
  const btn = document.getElementById('invUpload');
  btn.disabled = true;
  try {
    const res = await fetch(`/cem/api/payments/${product}/${id}/invoice?month=${encodeURIComponent(month)}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/pdf' },
      body: await file.arrayBuffer(),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) throw Object.assign(new Error('auth'), { auth: true });
    if (res.status === 413) throw new Error('Dosya çok büyük. En fazla 20 MB yükleyin.');
    if (!res.ok) throw new Error(data.error || `Yüklenemedi (${res.status})`);
    await showPaymentDetail(product, id);
  } catch (ex) {
    if (ex.auth) showLogin();
    else { err.textContent = ex.message; err.style.display = 'block'; }
    btn.disabled = false;
  }
}

function seoScoreClass(n) {
  if (n >= 80) return 'ok';
  if (n >= 60) return 'trial';
  return 'warn';
}

function renderSeo(box) {
  const s = state.seo || { pages: [], pending: [], products: [], avg: null };
  const pages = (s.pages || []).filter((p) => {
    const q = state.q.trim().toLocaleLowerCase('tr-TR');
    if (!q) return true;
    return [p.label, p.url, p.page_id].join(' ').toLocaleLowerCase('tr-TR').includes(q);
  });
  box.innerHTML = `
    <div class="stats-row">
      <div class="stat-card"><small>Ortalama</small><strong>${s.avg == null ? '—' : s.avg}</strong></div>
      <div class="stat-card"><small>Bekleyen öneri</small><strong>${(s.pending || []).length}</strong></div>
      <div class="stat-card"><small>Blog yazısı</small><strong>${s.blogCount || 0}</strong></div>
    </div>
    <div class="seo-actions">
      <button class="btn" id="seoScan">Taramayı çalıştır</button>
      <span class="muted">${s.lastScan ? `Son tarama: ${when(s.lastScan)}` : 'Henüz tarama yok'}</span>
    </div>
    <div class="prod-grid">
      ${(s.products || []).map((p) => `
        <div class="stat-card">
          <small>${p.product}</small>
          <strong>${p.score}</strong>
          <p>${p.n} sayfa · ${p.issues} eksik</p>
        </div>`).join('')}
    </div>
    <div class="table-card" style="margin-bottom:16px">
      <h3 style="margin-bottom:10px">Sayfalar</h3>
      <table>
        <thead><tr><th>Sayfa</th><th>Skor</th><th>Eksikler</th></tr></thead>
        <tbody>${pages.map((p) => `<tr>
          <td><strong>${p.label}</strong><br><a href="${p.url}" target="_blank" rel="noopener">${p.url}</a></td>
          <td><span class="badge ${seoScoreClass(p.score)}">${p.score}</span></td>
          <td>${(p.issues || []).length ? p.issues.map((i) => i.reason).join('<br>') : '<span class="muted">Tamam</span>'}</td>
        </tr>`).join('') || '<tr><td colspan="3" class="muted">Tarama çalıştırın.</td></tr>'}</tbody>
      </table>
    </div>
    <div class="table-card">
      <h3 style="margin-bottom:10px">Onay bekleyen</h3>
      ${(s.pending || []).length ? `<table>
        <thead><tr><th>Sayfa</th><th>Alan</th><th>Öneri</th><th></th></tr></thead>
        <tbody>${s.pending.map((g) => `<tr>
          <td><strong>${g.label}</strong><br><span class="muted">${g.field}</span></td>
          <td>${g.reason}</td>
          <td class="seo-prop">${g.proposed}</td>
          <td>
            <button class="btn small" data-apply="${g.id}">Uygula</button>
            <button class="btn small ghost" data-reject="${g.id}">Reddet</button>
          </td>
        </tr>`).join('')}</tbody>
      </table>` : '<p class="muted">Bekleyen öneri yok. Tarama yeni öneri üretir; siz onaylamadan HTML yazılmaz.</p>'}
    </div>`;
  const scanBtn = document.getElementById('seoScan');
  scanBtn.addEventListener('click', async () => {
    scanBtn.disabled = true;
    scanBtn.textContent = 'Taranıyor…';
    try {
      await api('/cem/api/seo/scan', { method: 'POST', body: '{}' });
      await showView('seo');
    } catch (e) {
      alert(e.message);
      scanBtn.disabled = false;
      scanBtn.textContent = 'Taramayı çalıştır';
    }
  });
  box.querySelectorAll('[data-apply]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!confirm('Bu öneri canlı HTML’e yazılacak. Onaylıyor musun?')) return;
      b.disabled = true;
      try {
        await api(`/cem/api/seo/apply/${b.dataset.apply}`, { method: 'POST', body: '{}' });
        await showView('seo');
      } catch (e) { alert(e.message); b.disabled = false; }
    });
  });
  box.querySelectorAll('[data-reject]').forEach((b) => {
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await api(`/cem/api/seo/reject/${b.dataset.reject}`, { method: 'POST', body: '{}' });
        await showView('seo');
      } catch (e) { alert(e.message); b.disabled = false; }
    });
  });
}

function render() {
  document.getElementById('viewTitle').textContent = TITLES[state.view];
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === state.view));
  const box = document.getElementById('content');
  if (state.view === 'ozet' && state.overview) {
    const o = state.overview;
    box.innerHTML = `
      <div class="stats-row">
        <div class="stat-card"><small>Müşteri</small><strong>${o.totalCustomers}</strong></div>
        <div class="stat-card"><small>Ödeme</small><strong>${o.paymentCount}</strong></div>
        <div class="stat-card"><small>Tahsilat</small><strong>${money(o.revenue)}</strong></div>
      </div>
      <div class="prod-grid">
        ${Object.entries(o.products).map(([key, p]) => `
          <button class="prod-card" data-go="${key}">
            <small>${p.label}</small>
            <strong>${p.customers}</strong>
            <p>${p.paid} ödedi · ${p.trial} deneme · ${p.expired} doldu</p>
          </button>`).join('')}
      </div>
      ${paymentTable(o.recent)}`;
    box.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => showView(b.dataset.go)));
    return;
  }
  if (state.view === 'odemeler') {
    box.innerHTML = paymentTable(state.payments);
    box.querySelectorAll('[data-pay]').forEach((b) => {
      b.addEventListener('click', () => showPaymentDetail(b.dataset.pay, b.dataset.id));
    });
    return;
  }
  if (state.view === 'seo') {
    renderSeo(box);
    return;
  }
  if (state.view === 'basvurular') {
    box.innerHTML = leadTable(state.leads);
    box.querySelectorAll('[data-lead]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        sel.disabled = true;
        try {
          await api(`/cem/api/basvurular/${sel.dataset.lead}`, { method: 'PATCH', body: JSON.stringify({ status: sel.value }) });
          const row = state.leads.find((l) => String(l.id) === sel.dataset.lead);
          if (row) row.status = sel.value;
        } catch (e) { alert(e.message); }
        sel.disabled = false;
      });
    });
    return;
  }
  box.innerHTML = customerTable(state.customers);
  bindCustomerActions(box);
}

async function patchCustomer(product, id, body) {
  await api(`/cem/api/customers/${product}/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
  await showView(state.view);
}

function bindCustomerActions(box) {
  box.querySelectorAll('.price-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button');
      btn.disabled = true;
      try {
        await patchCustomer(form.dataset.product, form.dataset.id, {
          monthly_price: Number(form.price.value),
        });
      } catch (ex) {
        alert(ex.message);
        btn.disabled = false;
      }
    });
  });
  box.querySelectorAll('[data-days]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const delta = Number(btn.dataset.delta);
      const label = delta > 0 ? `${delta} gün eklensin mi?` : `${Math.abs(delta)} gün düşülsün mü?`;
      if (!confirm(label)) return;
      btn.disabled = true;
      try {
        await patchCustomer(btn.dataset.days, btn.dataset.id, { add_days: delta });
      } catch (ex) {
        alert(ex.message);
        btn.disabled = false;
      }
    });
  });
  box.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm(btn.dataset.next === 'pasif' ? 'Hesabı pasife al?' : 'Hesabı aktif et?')) return;
      btn.disabled = true;
      try {
        await patchCustomer(btn.dataset.toggle, btn.dataset.id, { status: btn.dataset.next });
      } catch (ex) {
        alert(ex.message);
        btn.disabled = false;
      }
    });
  });
}

async function showView(name) {
  state.view = name;
  try {
    if (name === 'ozet') state.overview = await api('/cem/api/overview');
    else if (name === 'odemeler') state.payments = (await api('/cem/api/payments')).payments;
    else if (name === 'seo') state.seo = await api('/cem/api/seo');
    else if (name === 'basvurular') state.leads = (await api('/cem/api/basvurular')).leads;
    else state.customers = (await api(`/cem/api/customers?product=${name}`)).customers;
    render();
  } catch (e) {
    if (e.auth) showLogin();
    else document.getElementById('content').innerHTML = `<p class="error" style="display:block">${e.message}</p>`;
  }
}

document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => showView(b.dataset.view)));
document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value; render(); });
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await api('/cem/api/logout', { method: 'POST', body: '{}' });
  showLogin();
});
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = document.getElementById('loginError');
  err.style.display = 'none';
  try {
    await api('/cem/api/login', {
      method: 'POST',
      body: JSON.stringify({
        user: document.getElementById('loginUser').value,
        password: document.getElementById('loginPass').value,
        otp: document.getElementById('loginOtp').value,
      }),
    });
    showApp();
    showView('ozet');
  } catch (ex) {
    err.textContent = ex.message;
    err.style.display = 'block';
  }
});

(async function init() {
  try {
    await api('/cem/api/me');
    showApp();
    showView('ozet');
  } catch {
    showLogin();
  }
})();
