const { allPosts, postBySlug } = require('./blogPosts');

const LABELS = {
  eticaret: 'E-ticaret',
  adisyon: 'Adisyon',
  randevu: 'Randevu',
  yonet: 'Yönet',
  ajans: 'Ajans',
  otel: 'Konaklama',
  menu: 'QR Menü',
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

const ORG = {
  '@type': 'Organization',
  '@id': 'https://posa360.com/#org',
  name: 'Posa 360',
  url: 'https://posa360.com/',
  logo: { '@type': 'ImageObject', url: 'https://posa360.com/logo-posa360-icon.png' },
};
const OG_IMAGE = 'https://posa360.com/og-posa360.png';

function crumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem', position: i + 1, name: it.name, item: it.url,
    })),
  };
}

function schemaFor({ title, description, url, post, posts }) {
  const graph = [ORG];
  if (post) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      headline: post.title,
      description,
      url,
      mainEntityOfPage: url,
      inLanguage: 'tr-TR',
      datePublished: post.date,
      dateModified: post.updated || post.date,
      image: OG_IMAGE,
      author: { '@id': ORG['@id'] },
      publisher: { '@id': ORG['@id'] },
      isPartOf: { '@id': 'https://posa360.com/blog#blog' },
      articleSection: LABELS[post.product] || post.product,
    });
    graph.push(crumbs([
      { name: 'Posa 360', url: 'https://posa360.com/' },
      { name: 'Blog', url: 'https://posa360.com/blog' },
      { name: post.title, url },
    ]));
  } else {
    graph.push({
      '@type': 'Blog',
      '@id': 'https://posa360.com/blog#blog',
      name: title,
      description,
      url,
      inLanguage: 'tr-TR',
      publisher: { '@id': ORG['@id'] },
      blogPost: (posts || []).map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        url: `https://posa360.com/blog/${p.slug}`,
        datePublished: p.date,
      })),
    });
    graph.push(crumbs([
      { name: 'Posa 360', url: 'https://posa360.com/' },
      { name: 'Blog', url: 'https://posa360.com/blog' },
    ]));
  }
  // </script> kaçışı: JSON içinde "<" geçerse etiketi kapatmasın
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function layout({ title, description, url, body, post, posts }) {
  const jsonld = schemaFor({ title, description, url, post, posts });
  const articleMeta = post
    ? `\n  <meta property="article:published_time" content="${esc(post.date)}">\n  <meta property="article:modified_time" content="${esc(post.updated || post.date)}">\n  <meta property="article:section" content="${esc(LABELS[post.product] || post.product)}">`
    : '';
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(url)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
  <meta property="og:type" content="${url.endsWith('/blog') ? 'website' : 'article'}">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:site_name" content="Posa 360">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="https://posa360.com/og-posa360.png">${articleMeta}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://posa360.com/og-posa360.png">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/logo-posa360-icon.png" type="image/png" sizes="512x512">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css?v=20260831h">
  <link rel="stylesheet" href="/legal.css?v=20260831h">
  <link rel="stylesheet" href="/blog.css?v=20261212a">
  <link rel="stylesheet" href="/support.css">
  <script type="application/ld+json">${jsonld}</script>
</head>
<body>
  <header>
    <a class="brand" href="/">
      <img class="brand-lockup" src="/logo-posa360-lockup.png" alt="Posa 360">
    </a>
    <input type="checkbox" id="nav-toggle">
    <label class="nav-toggle" for="nav-toggle" aria-label="Menü"><span></span></label>
    <nav>
      <a href="/">E-ticaret</a>
      <a href="/mobil">Mobil uygulama</a>
      <a href="/blog">Blog</a>
      <a href="https://posaadisyon.com">Adisyon</a>
      <a href="https://randevu.posa360.com">Randevu</a>
      <a href="https://yonet.posa360.com">Yönet</a>
      <a href="https://ajans.posa360.com">Ajans</a>
      <a href="https://otel.posa360.com">Konaklama</a>
      <a href="https://menu.posa360.com">QR Menü</a>
      <a class="nav-cta" href="https://wa.me/905535469948?text=Merhaba%2C%20Posa%20360%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum." target="_blank" rel="noopener">Destek</a>
    </nav>
  </header>
  <main class="blog-wrap">${body}</main>
  <footer class="legal-foot">
    <div class="addr">© 2026 Posa 360</div>
    <div class="foot-links">
      <a href="https://wa.me/905535469948?text=Merhaba%2C%20Posa%20360%20destek" target="_blank" rel="noopener">WhatsApp</a>
      <a href="https://posaadisyon.com">Posa Adisyon</a>
      <a href="https://qrdugunfoto.com">QR Düğün Foto</a>
      <a href="https://www.instagram.com/posa360com/">Instagram</a>
      <a href="/blog">Blog</a>
      <a href="/teslimat.html">Teslimat</a>
      <a href="/satis.html">Satış politikası</a>
      <a href="/iade.html">İptal ve iade</a>
      <a href="/abonelik-sozlesmesi">Abonelik sözleşmesi</a>
      <a href="/kvkk-aydinlatma">KVKK aydınlatma</a>
    </div>
  </footer>
  <a class="wa-support" href="https://wa.me/905535469948?text=Merhaba%2C%20Posa%20360%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum." target="_blank" rel="noopener" aria-label="WhatsApp destek">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.5 2 2 6.3 2 11.7c0 1.7.5 3.4 1.4 4.8L2 22l5.6-1.5c1.4.8 3 1.2 4.4 1.2 5.5 0 10-4.3 10-9.7S17.5 2 12 2zm0 17.7c-1.3 0-2.6-.3-3.8-1l-.3-.2-3.3.9.9-3.2-.2-.3C4.6 14.6 4.2 13.2 4.2 11.7 4.2 7.6 7.7 4.2 12 4.2s7.8 3.4 7.8 7.5-3.5 8-7.8 8zm4.3-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.1-.3.2-.5.1-1-.4-1.9-1.1-2.5-2-.2-.3 0-.4.1-.6l.4-.5c.1-.1.1-.3 0-.5l-.7-1.6c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.7.7-1 1.6-1 2.6 0 .3 0 .6.1.9.3 1.3 1.2 2.6 2.5 3.6 1.5 1.1 3.2 1.6 4.6 1.6.5 0 1-.1 1.4-.2.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z"/></svg>
    <span>Hemen bilgi alın<br><small>0553 546 9948</small></span>
  </a>
</body>
</html>`;
}

function listPage() {
  const posts = allPosts();
  const cards = posts.map((p) => `
    <a class="blog-card" href="/blog/${p.slug}">
      <small>${esc(LABELS[p.product] || p.product)} · ${esc(p.date)}</small>
      <h2>${esc(p.title)}</h2>
      <p>${esc(p.description)}</p>
    </a>`).join('');
  const body = `
    <p class="eyebrow">Blog</p>
    <h1>E-ticaret soruları, kısa cevaplar</h1>
    <p class="lead">Kendi mağaza, Trendyol, kargo, e-fatura ve geçiş. Adisyon, randevu ve QR menü yazıları da burada.</p>
    <div class="blog-grid">${cards}</div>`;
  return layout({
    title: 'Blog — Posa 360',
    description: 'E-ticaret altyapısı, Trendyol, kargo, e-fatura ve sık sorulan sorular. Posa 360 blog.',
    url: 'https://posa360.com/blog',
    body,
    posts,
  });
}

function postPage(slug) {
  const p = postBySlug(slug);
  if (!p) return null;
  const body = `
    <p class="eyebrow"><a href="/blog">Blog</a> · ${esc(LABELS[p.product] || p.product)}</p>
    <h1>${esc(p.title)}</h1>
    <p class="muted"><time datetime="${esc(p.date)}">${esc(p.date)}</time></p>
    <article class="prose">${p.body}</article>
    <p class="back"><a href="/blog">← Tüm yazılar</a></p>`;
  return layout({
    title: `${p.title} — Posa 360`,
    description: p.description,
    url: `https://posa360.com/blog/${p.slug}`,
    body,
    post: p,
  });
}

module.exports = { listPage, postPage, LABELS };
