const path = require('path');

const ROOT = process.env.POSA_ROOT || '/opt/posa';

module.exports = {
  products: {
    adisyon: { label: 'Adisyon', url: 'https://posaadisyon.com' },
    randevu: { label: 'Randevu', url: 'https://randevu.posa360.com' },
    yonet: { label: 'Yönet', url: 'https://yonet.posa360.com' },
    ajans: { label: 'Ajans', url: 'https://ajans.posa360.com' },
    otel: { label: 'Konaklama', url: 'https://otel.posa360.com' },
    menu: { label: 'QR Menü', url: 'https://menu.posa360.com' },
  },
  menuUploads: process.env.MENU_UPLOADS || path.join(ROOT, 'apps/menu/uploads'),
  adisyonUploads: process.env.UPLOAD_DIR || path.join(ROOT, 'uploads'),
  dbs: {
    menu: process.env.MENU_DB || path.join(ROOT, 'apps/menu/db/menu.db'),
    randevu: process.env.RANDEVU_DB || path.join(ROOT, 'apps/randevu/data/salon.db'),
    yonet: process.env.YONET_DB || path.join(ROOT, 'apps/yonet/db/sirket_panel.db'),
    ajans: process.env.AJANS_DB || path.join(ROOT, 'apps/ajans/data/ajans.db'),
    otel: process.env.OTEL_DB || path.join(ROOT, 'apps/otel/db/konak.db'),
  },
};
