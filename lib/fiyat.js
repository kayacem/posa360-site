// Posa 360 paket fiyatları — tek kaynak: /opt/posa/fiyatlar.json (POSA_FIYAT_FILE ile değişir).
// HTML/metinlerde {{fiyat:grow.aylik}} gibi yer tutucular sunulurken doldurulur; dosya
// değişince (mtime) yeni fiyat yeniden başlatmadan kullanılır.
// Alanlar: aylik, yillik, yillikAylik (yıllık/12), aylik12 (aylık×12), kazanc (aylik12 − yıllık).
// Sona ".ham" eklenirse biçimsiz sayı (JSON-LD için): {{fiyat:advanced.aylik.ham}} → 2990
const fs = require('fs');

const DEFAULT_FIYAT = {
  grow: { aylik: 1890, yillik: 18900 },
  advanced: { aylik: 2990, yillik: 29900 },
};

let cache = { file: '', mtime: -1, data: DEFAULT_FIYAT };

function fiyatFile() {
  return String(process.env.POSA_FIYAT_FILE || '/opt/posa/fiyatlar.json');
}

const valid = (n) => Number.isFinite(n) && n > 0 && n < 10000000;

function fiyatlar() {
  const file = fiyatFile();
  let mtime = -2;
  try { mtime = fs.statSync(file).mtimeMs; } catch { mtime = -2; }
  if (cache.file === file && cache.mtime === mtime) return cache.data;
  let data = DEFAULT_FIYAT;
  if (mtime !== -2) {
    try {
      const j = JSON.parse(fs.readFileSync(file, 'utf8'));
      data = {};
      for (const id of Object.keys(DEFAULT_FIYAT)) {
        const a = Number(j && j[id] && j[id].aylik);
        const y = Number(j && j[id] && j[id].yillik);
        data[id] = { aylik: valid(a) ? a : DEFAULT_FIYAT[id].aylik, yillik: valid(y) ? y : DEFAULT_FIYAT[id].yillik };
      }
    } catch {
      data = cache.file === file ? cache.data : DEFAULT_FIYAT;
    }
  }
  cache = { file, mtime, data };
  return data;
}

function tl(n) {
  return Math.round(Number(n) || 0).toLocaleString('tr-TR');
}

function alan(p, key) {
  switch (key) {
    case 'aylik': return p.aylik;
    case 'yillik': return p.yillik;
    case 'yillikAylik': return Math.round(p.yillik / 12);
    case 'aylik12': return p.aylik * 12;
    case 'kazanc': return p.aylik * 12 - p.yillik;
    default: return null;
  }
}

const TOKEN = /\{\{fiyat:(grow|advanced)\.(aylik|yillik|yillikAylik|aylik12|kazanc)(\.ham)?\}\}/g;

function render(text) {
  const f = fiyatlar();
  return String(text).replace(TOKEN, (_m, id, key, ham) => {
    const v = alan(f[id], key);
    return ham ? String(Math.round(v)) : tl(v);
  });
}

module.exports = { fiyatlar, render, tl, DEFAULT_FIYAT, fiyatFile };
