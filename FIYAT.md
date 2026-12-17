# Paket fiyatları — tek kaynak

Grow ve Advanced fiyatları **tek dosyada**: `/opt/posa/fiyatlar.json` (sunucu, git dışı).

```json
{ "grow": { "aylik": 1890, "yillik": 18900 }, "advanced": { "aylik": 2990, "yillik": 29900 } }
```

## Fiyat değiştirmek

1. `/opt/posa/fiyatlar.json` içindeki sayıları değiştirip kaydedin (TL, nokta yok: `2990`).
2. Başka bir şey yapmayın. Yeniden başlatma gerekmez.

## Nereler buradan okur

| Yer | Nasıl |
| --- | --- |
| posa360.com (ana sayfa, satış politikası, blog, llms.txt) | `lib/fiyat.js`, sayfa sunulurken `{{fiyat:...}}` doldurulur |
| kayit.posa360.com + mağaza abonelik ödemesi (PayTR/havale tutarı) | eticaret `server/fiyat.mjs` (`billing.mjs` PACKS, `signup.mjs` PLANS) |
| posaadisyon.com sayfaları | `apps/web/public-sablon/` şablonlarından `posa-fiyat.path` → `scripts/fiyat-yay.js` üretir |
| posaadisyon.com yeni kayıt / adisyon ödemesi | adisyon DB `plans` id 4 "Posa 360 Advanced", `fiyat-yay.js` eşitler |

Türetilen rakamlar (yıllık ödemenin aylık karşılığı, 12 aylık toplam, kazanç) otomatik hesaplanır.

## Yer tutucular

`{{fiyat:grow.aylik}}`, `{{fiyat:advanced.yillik}}`, `yillikAylik`, `aylik12`, `kazanc`; sona `.ham`
eklenirse biçimsiz sayı (`2990`, JSON-LD için). posaadisyon sayfasında fiyat metnini değiştirmek için
`public/` yerine `public-sablon/` dosyasını düzenleyin, sonra `systemctl start posa-fiyat`.

## Kurulum (bir kez)

```
install -m 644 deploy/posa-fiyat.service deploy/posa-fiyat.path /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now posa-fiyat.path
```
