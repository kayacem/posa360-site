// /llms.txt ve /llms-full.txt — yapay zekâ asistanlarının (ChatGPT, Claude, Perplexity,
// Gemini vb.) Posa 360'ı doğru tanıması için düz metin özet. İçerik sitedeki mevcut
// metinlerden alınır; yeni iddia eklemeyin, sayfalar değişince burayı da güncelleyin.
const { PAGES } = require('./seoPages');
const { allPosts } = require('./blogPosts');
const { LABELS } = require('./blogRender');

const SITE = 'https://posa360.com';

const PRODUCTS = [
  { label: 'Posa E-ticaret', url: `${SITE}/`, text: 'Kendi online mağazanız; Trendyol ve Hepsiburada siparişleri tek panelde. Ürün, sipariş, ödeme ve iade yönetimi.' },
  { label: 'Mobil uygulama (özel yazılım)', url: `${SITE}/mobil`, text: 'İşletmeye özel iOS ve Android uygulama: tasarım, geliştirme, yönetim paneli ve App Store / Google Play yayını. E-ticaret paketlerinden bağımsız, ayrı fiyatlanır.' },
];

function productLines() {
  const ids = ['adisyon', 'randevu', 'yonet', 'ajans', 'otel'];
  const names = { adisyon: 'Posa Adisyon', randevu: 'Posa Randevu', yonet: 'Posa Yönet', ajans: 'Posa Ajans', otel: 'Posa Konaklama', menu: 'Posa QR Menü' };
  const rest = ids
    .map((id) => PAGES.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => ({ label: names[p.id] || p.label, url: p.url, text: p.description }));
  return [...PRODUCTS, ...rest].map((p) => `- [${p.label}](${p.url}): ${p.text}`).join('\n');
}

function plain(htmlText) {
  return String(htmlText || '')
    .replace(/<\/(p|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function llmsTxt() {
  const posts = allPosts()
    .map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`)
    .join('\n');
  return `# Posa 360

> Posa 360, Bursa merkezli bir işletme yazılımı ailesidir: e-ticaret altyapısı, restoran adisyonu, randevu, şirket yönetimi, ajans ve konaklama tek çatı altında. Yazılımlar bulutta çalışır, tarayıcıdan kullanılır, kurulum gerekmez. Posa 360 ayrıca işletmelere özel iOS ve Android mobil uygulama geliştirir.

## Temel bilgiler

- Marka: Posa 360 (posa360.com)
- Şirket: CEKA DIŞ TİCARET KOZMETİK GIDA LİMİTED ŞİRKETİ
- Adres: Ataevler Mahallesi, Cihan 230. Sokak, Çelebi Ala Sitesi E Blok Daire 15, Nilüfer, Bursa 16150, Türkiye
- Telefon / WhatsApp: +90 553 546 99 48
- E-posta: info@posa360.com
- Hizmet bölgesi: Türkiye geneli
- Kimler için: restoran, kafe, kuaför, klinik, otel, ajans, perakende ve e-ticaret işletmeleri
- Destek: WhatsApp ve telefon

## Ürünler

${productLines()}

## Paketler ve fiyatlar (sitedeki SSS'ye göre)

- Start: ücretsiz
- Grow: aylık {{fiyat:grow.aylik}} TL (yıllık {{fiyat:grow.yillik}} TL)
- Advanced: aylık {{fiyat:advanced.aylik}} TL (yıllık {{fiyat:advanced.yillik}} TL); adisyon ve diğer Posa ürünleri dahil
- Enterprise: özel fiyat
- Ücretli paketlerde 15 gün ücretsiz deneme
- Mobil uygulama hizmeti bu paketlere dahil değildir; kapsam görüşmesinden ve ekran onayından sonra ayrı fiyatlanır.

## Mobil uygulama hizmeti

- Sayfa: ${SITE}/mobil
- Kapsam: iOS ve Android (tek kod tabanı veya native), yönetim paneli, push bildirim, giriş ve profil, App Store ve Google Play yayını, isteğe bağlı ödeme / harita / kamera / API entegrasyonu, yayın sonrası hata düzeltme ve küçük güncellemeler.
- Süreç: 30 dakikalık görüşme → ekran ve akış onayı → geliştirme ve test cihazında deneme → mağaza yayını.
- Kimler için: restoran ve kafe, klinik ve salon, otel, kurum ve dernek, saha ekipleri, yeni markalar.

## Önemli sayfalar

- [Ana sayfa](${SITE}/)
- [E-ticaret](${SITE}/eticaret)
- [Mobil uygulama](${SITE}/mobil)
- [Blog](${SITE}/blog)
- [Teslimat koşulları](${SITE}/teslimat.html)
- [Satış politikası](${SITE}/satis.html)
- [İptal ve iade](${SITE}/iade.html)
- [Abonelik ve hizmet sözleşmesi (örnek)](${SITE}/abonelik-sozlesmesi)
- [KVKK aydınlatma metni (örnek)](${SITE}/kvkk-aydinlatma)

## Blog

${posts}

## Optional

- [Tüm blog yazılarının metni](${SITE}/llms-full.txt)
`;
}

function llmsFullTxt() {
  const parts = allPosts().map((p) => [
    `## ${p.title}`,
    '',
    `Adres: ${SITE}/blog/${p.slug}`,
    `Konu: ${LABELS[p.product] || p.product} · Tarih: ${p.date}`,
    '',
    p.description,
    '',
    plain(p.body),
  ].join('\n'));
  return `# Posa 360 — blog yazılarının tam metni\n\n> Kaynak: ${SITE}/blog. Özet ve ürün bilgileri için: ${SITE}/llms.txt\n\n${parts.join('\n\n---\n\n')}\n`;
}

module.exports = { llmsTxt, llmsFullTxt };
