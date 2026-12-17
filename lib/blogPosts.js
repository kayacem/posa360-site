const POSTS = [
  {
    slug: 'eticaret-sik-sorulan-sorular',
    product: 'eticaret',
    title: 'E-ticaret sık sorulan sorular',
    description: 'Kendi mağaza, Trendyol, stok, kargo, e-fatura, fiyat ve geçiş. E-ticaret altyapısı hakkında net cevaplar.',
    date: '2026-12-12',
    body: `
<p>Online satışa geçerken aynı sorular dönüyor: kendi sitem mi, pazaryeri mi, stok nasıl eşitlenir, kargo kim keser? Kısa cevaplar aşağıda. Detay için ilgili yazıya veya posa360.com üzerinden Grow / Advanced paketine bakın.</p>
<h2>E-ticaret altyapısı nedir?</h2>
<p>Ürünü koyduğunuz vitrin, sepet, ödeme, kargo ve sipariş listesinin çalıştığı yazılımdır. Posa’da bu vitrin tarayıcıdan açılır; kasa cihazı veya kurulum peşinatı yoktur.</p>
<h2>Kendi sitem şart mı, yoksa sadece Trendyol yeter mi?</h2>
<p>Pazaryeri müşteri getirir, komisyon keser. Kendi siteniz markayı ve müşteri kaydını size bırakır. İkisi birden tek panelde yürürse stok çift yazılmaz. Posa Advanced’da Trendyol, Hepsiburada ve kendi mağaza aynı sipariş listesine düşer.</p>
<h2>Stok nasıl eşitlenir?</h2>
<p>Sipariş hangi kanaldan gelirse gelsin stok aynı kayıttan düşer. Eşitlenmezse bir ürüne iki satış gider, pazaryeri ceza keser. Panelde tek stok, çok kanal.</p>
<h2>Ödeme ve kargo nasıl bağlanır?</h2>
<p>iyzico ve PayTR kart tahsilatı; havale ve kapıda ödeme de açılır. Kargo Yurtiçi, Aras, MNG, Sürat, PTT ve diğer firmalarla şehir kuralına göre çıkar.</p>
<h2>e-Fatura zorunlu mu?</h2>
<p>Ciro eşiğini geçen mükellef e-fatura / e-arşive geçer. Siparişten fatura ayrı Excel’de yürürse ay sonu şaşar. Advanced pakette e-fatura siparişle aynı yerdedir.</p>
<h2>Eski siteden (ikas, Ticimax, IdeaSoft, T-Soft) geçilir mi?</h2>
<p>Ürün, kategori ve müşteri taşınır. Adresler 301 ile korunur. Ücretli pakette kalan süre 12 aya kadar hediye. Taşıma genelde iki günü geçmez. posa360.com/#gecis üzerinden talep bırakın.</p>
<h2>Paketler ve fiyat nedir?</h2>
<p>Start ücretsizdir. Grow aylık {{fiyat:grow.aylik}} TL (yıllık {{fiyat:grow.yillik}} TL): kendi mağaza, alan adı, stok, kargo, 7/24 destek. Advanced aylık {{fiyat:advanced.aylik}} TL (yıllık {{fiyat:advanced.yillik}} TL): pazaryeri, e-fatura ve tüm Posa ürünleri. Enterprise özel fiyat. Ücretli paketlerde 15 gün ücretsiz deneme, kart gerekmez.</p>
<h2>Kurulum ve cihaz gerekir mi?</h2>
<p>Hayır. Tarayıcı yeter. Kurulumu biz yaparız; peşinat yoktur.</p>
<h2>Nasıl başlarım?</h2>
<p>posa360.com/#paketler üzerinden 14 gün deneyin veya WhatsApp 0553 546 9948.</p>`,
  },
  {
    slug: 'eticaret-altyapisi-nedir',
    product: 'eticaret',
    title: 'E-ticaret altyapısı nedir, neden kendi mağazanız gerekir?',
    description: 'Pazaryeri komisyon keser. Kendi vitrin, sepet ve ödeme sizin kaydınızdır. Altyapı bunu tarayıcıdan yürütür.',
    date: '2026-12-11',
    body: `
<p>E-ticaret altyapısı; ürün, sepet, ödeme, kargo ve siparişin durduğu yazılımdır. Instagram’dan DM ile satış altyapı değildir: stok, fatura ve iade kaydı yoktur.</p>
<p>Sadece pazaryeri kullanmak kolay görünür. Komisyon, reklam ve hesap kapanması riski sizin vitrininiz olmadığı için büyür. Kendi mağazanız domain, müşteri e-postası ve tekrar satışı size bırakır.</p>
<p>İyi altyapı üç işi aynı panelde bitirir: vitrin, sipariş, stok. Üçü ayrı yazılımsa kopyala-yapıştır başlar.</p>
<p>Posa 360’ta mağaza tarayıcıdan açılır. Start ücretsizdir; Grow’da alan adı, kargo ve 7/24 destek gelir. Kurulum peşinatı yoktur.</p>`,
  },
  {
    slug: 'trendyol-hepsiburada-tek-panel',
    product: 'eticaret',
    title: 'Trendyol ve Hepsiburada siparişleri tek panele nasıl düşer?',
    description: 'İki pazaryeri, bir liste. Stok aynı kayıttan düşmezse fazla satış ve ceza gelir.',
    date: '2026-12-10',
    body: `
<p>Trendyol bir panel, Hepsiburada başka panel, kendi siteniz üçüncü Excel: kargo günü karışır. Sipariş tek listede olmalı; kaynak sütunu yeter.</p>
<p>Bağlantı API ile kurulur. Gelen sipariş mağaza siparişi gibi işlenir: stok düşer, kargo etiketi çıkar, fatura kesilir.</p>
<p>İade ve iptal de aynı yerden görünmeli. Ayrı panellerde “kim kesti, kim iade aldı” kaybolur.</p>
<p>Posa Advanced’da Trendyol ve Hepsiburada kendi mağazanızla aynı sipariş listesine düşer. Bağlantıyı birlikte açarız.</p>`,
  },
  {
    slug: 'pazaryeri-stok-nasil-esitlenir',
    product: 'eticaret',
    title: 'Pazaryeri stoğu kendi sitenizle nasıl eşitlenir?',
    description: 'Aynı SKU üç kanalda satılırsa tek adet kalmamalı. Eşitleme fazla satışı keser.',
    date: '2026-12-10',
    body: `
<p>Bir üründen 4 adet var. Trendyol 3, siteniz 2 satarsa eksiye düşersiniz. Pazaryeri gecikme ve ceza keser.</p>
<p>Eşitleme, stoğu tek kaynaktan okuyup her kanala yazmaktır. Sipariş gelince kaynak düşer, diğerleri güncellenir. Gece Excel’i yetişmez.</p>
<p>Varyant (beden, renk) ayrı SKU gibi sayılmalı. Tek satırda “M/L karışık” eşitlemeyi bozar.</p>
<p>Posa’da stok mağaza ve pazaryeri için aynı kayıttır. Fazla satış riski bu yüzden düşer.</p>`,
  },
  {
    slug: 'eticaret-odeme-kargo',
    product: 'eticaret',
    title: 'E-ticarette ödeme ve kargo nasıl bağlanır?',
    description: 'iyzico / PayTR tahsilatı, kargo etiketi siparişle çıkar. Ayrı kargo paneli gün kaybettirir.',
    date: '2026-12-09',
    body: `
<p>Müşteri kartı girdiğinde tahsilat ödeme kuruluşunda biter; kart bilgisi sizin sunucunuzda durmaz. iyzico ve PayTR bu işi görür. Havale ve kapıda ödeme de aynı sipariş kaydına yazılır.</p>
<p>Kargo: depo adresi, desi, şehir kuralı. Sipariş onayınca etiket üretilmezse operasyon WhatsApp’a kayar.</p>
<p>Yurtiçi, Aras, MNG, Sürat, PTT ve diğer firmalar panelden seçilir. Ülke ve il kuralı “şu ile ücretsiz, buna gitmez” diye durur.</p>
<p>Posa Grow’da ödeme ve kargo kendi mağazanıza bağlanır. Advanced aynı siparişi pazaryerinden de alır.</p>`,
  },
  {
    slug: 'e-fatura-eticaret',
    product: 'eticaret',
    title: 'e-Fatura e-ticarette neden siparişle aynı yerde olmalı?',
    description: 'Sipariş bir yerde, fatura muhasebecideyse ay sonu kapanmaz. e-Fatura siparişten üretilir.',
    date: '2026-12-09',
    body: `
<p>e-Fatura / e-arşiv, ciro eşiğini geçenler için yasal yükümlülüktür. Satış kaydı ile fatura kaydı ayrı yürürse KDV ve iade şaşar.</p>
<p>Doğru akış: sipariş onay → fatura kes → kargo. İptalde fatura da iptal veya iade faturası olur; stok geri yazılır.</p>
<p>Toplu kesim, gün sonu kuyruğunu bitirir. Tek tek GİB ekranına girmek küçük mağazada bile saat çalar.</p>
<p>Posa Advanced e-faturayı siparişle aynı panele koyar. Muhasebe satırı da aynı çatıdadır.</p>`,
  },
  {
    slug: 'ikas-ticimax-posa-gecis',
    product: 'eticaret',
    title: 'ikas, Ticimax veya IdeaSoft’tan Posa’ya nasıl geçilir?',
    description: 'Ürün, kategori ve müşteri taşınır. 301 ile SEO kalır. Kalan süre 12 aya kadar hediye.',
    date: '2026-12-08',
    body: `
<p>Eski altyapı yetmeyince “sıfırdan ürün girmek” korkutur. Taşıma doğru yapılırsa vitrin iki günde ayağa kalkar.</p>
<p>Aktarılanlar: ürün, kategori, müşteri, sipariş geçmişi mümkünse. Adresler 301 ile yeni yapıya yönlenir; Google sıralaması kopya içerik cezasına düşmez.</p>
<p>ikas, Ticimax, IdeaSoft, T-Soft ve benzeri vitrinlerden geçişte kurulumu biz yaparız. Ücretli pakette eski aboneliğin kalan süresi 12 aya kadar hediye yazılır.</p>
<p>Talep: posa360.com/#gecis veya 0553 546 9948. “Geçiş talebi bırakın” formuna mevcut altyapının adını yazmanız yeter.</p>`,
  },
  {
    slug: 'posa-eticaret-fiyatlari',
    product: 'eticaret',
    title: 'Posa 360 e-ticaret fiyatları: ücretsiz, {{fiyat:grow.aylik}} ve {{fiyat:advanced.aylik}} TL',
    description: 'Start ücretsiz. Grow {{fiyat:grow.aylik}} TL/ay, Advanced {{fiyat:advanced.aylik}} TL/ay. 15 gün deneme, kart gerekmez.',
    date: '2026-12-08',
    body: `
<p>Fiyatı gizli “teklif alın” ile başlatmak küçük mağazayı yorar. Posa’da kartlar açıktır.</p>
<p>Start: ücretsiz vitrin, sipariş, iyzico/PayTR, bir ekip hesabı. Kart gerekmez.</p>
<p>Grow: aylık {{fiyat:grow.aylik}} TL, yıllık {{fiyat:grow.yillik}} TL (2 ay bedava). Alan adı, stok, kargo, 7/24 destek, kurulumu biz yaparız. 15 gün ücretsiz deneyin.</p>
<p>Advanced: aylık {{fiyat:advanced.aylik}} TL, yıllık {{fiyat:advanced.yillik}} TL. Grow’daki her şey plus Trendyol, Hepsiburada, e-fatura, adisyon, randevu, konaklama, yönet, ajans, muhasebe.</p>
<p>Enterprise özel fiyattır: çoklu lokasyon, özel entegrasyon, SLA. Yıllık ödemede 2 yıl alımda 1 yıl hediye. Paketler: posa360.com/#paketler.</p>`,
  },

  {
    slug: 'restoran-adisyon-sistemi-nasil-secilir',
    product: 'adisyon',
    title: 'Restoran için adisyon sistemi nasıl seçilir?',
    description: 'Bulut POS, mutfak ekranı ve kasa. Restoran adisyon yazılımı alırken bakılacak beş kriter.',
    date: '2026-08-20',
    body: `
<p>Adisyon yazılımı restoranı hızlandırır ya da kasiyeri yavaşlatır. Seçim, “en çok özellik” değil günlük servis temposuna uyumdur.</p>
<p>Önce siparişin yolu net olsun: garson alır, mutfak görür, kasa kapatır. Bu üç adım aynı ekranda kopuyorsa hesap hatası ve soğuk yemek artar. Posa Adisyon’da masa, sipariş, mutfak ve kasa aynı bulut hesapta durur; kasa cihazına kilitlenmezsiniz.</p>
<p>İkinci kriter çevrimdışı değil, erişimdir. Şube veya evden ciroya bakacaksanız tarayıcı yeterli olmalıdır. Üçüncü: fiyat ve menü değişimi. Kampanya günü ürünü tek tek kasa kasa gezdirmek kayıptır.</p>
<p>Dördüncü: canlı demo. Kurulum ücreti ve yıllık sözleşme dayatan yazılım, küçük işletmeye pahalı gelir. WhatsApp’tan yazıp sistemi gerçek servisle görmek, videodan daha çok şey söyler.</p>
<p>Beşinci: fatura ve yasal iz. Adisyon kaydı sonra muhasebeye gidecekse dışa aktarım veya net günlük kapanış şarttır. Posa Adisyon bu işi abonelikle, posaadisyon.com üzerinden verir.</p>`,
  },
  {
    slug: 'mutfak-ekrani-neden-ayni-yerde-olmali',
    product: 'adisyon',
    title: 'Mutfak ekranı neden kasa ile aynı yerde olmalı?',
    description: 'Sipariş kâğıdı kaybolur, ekran kaybolmaz. Mutfak display ile kasa aynı sistemde olursa servis hızlanır.',
    date: '2026-08-21',
    body: `
<p>Kâğıt sipariş mutfakta ıslanır, yırtılır veya yanlış masaya gider. Ekran siparişi sıraya koyar: gelen, hazır, teslim.</p>
<p>Kasa ayrı, mutfak ayrı yazılımsa garson iki yere iş girer. Çift giriş hem zaman hem hata demektir. Aynı adisyon kaydı hem fişi hem mutfak satırını üretir.</p>
<p>Yoğun akşamda “kim aldı, kim yetiştiremedi” sorusu kayıtla biter. İptal ve ikram da aynı fişte görünür; kapanışta sürpriz kalmaz.</p>
<p>Posa Adisyon mutfak ve kasayı aynı hesaptan açar. Tablette mutfak, telefonda garson, bilgisayarda kasa — tek menü, tek stok mantığı.</p>`,
  },
  {
    slug: 'kafe-masa-siparis-akisi',
    product: 'adisyon',
    title: 'Kafede masa ve sipariş akışı nasıl sadeleşir?',
    description: 'Küçük kafede POS şişmemeli. Masa aç, ürün ekle, hesabı kapat. Fazlası eğitim maliyeti.',
    date: '2026-08-22',
    body: `
<p>Kafe yazılımı restoran kadar karmaşık olmak zorunda değil. Sabah kahve, öğle tost, akşam tatlı — menü kısa, tempo yüksek.</p>
<p>İyi akış üç tuştur: masa seç, ürün ekle, öde. Varyant (süt, boy) varsa tek satırda seçilir. On menü katmanı yeni personeli durdurur.</p>
<p>Hesap bölme ve bahşiş günlük gerçektir. Bunlar “gelişmiş modül” değil, kapanışın parçası olmalı.</p>
<p>Posa Adisyon kafe temposuna göre sade tutulur. Cihaz şartı yoktur; mevcut tablet yeter. Menüyü günde birkaç kez değiştirmek de kasa turu gerektirmez.</p>`,
  },
  {
    slug: 'adisyon-abonelik-mi-cihaz-mi',
    product: 'adisyon',
    title: 'Adisyon: aylık abonelik mi, kasa cihazı mı?',
    description: 'Kasa cihazı peşin pahalıdır, yazılım güncellenmez. Abonelikte güncelleme fiyata dahildir.',
    date: '2026-08-23',
    body: `
<p>Klasik kasa: cihaz alırsınız, lisans kilitlenir, arıza olunca servis beklenir. Menü değişimi teknisyen ister.</p>
<p>Bulut adisyon: tarayıcı, aylık ücret, yedekleme sizin işiniz değildir. Çalındıysa yeni telefonda aynı hesaba girersiniz.</p>
<p>Beş yıl maliyeti karşılaştırın. Cihaz + gizli bakım, aboneliğin üzerine çıkar; özellikle tek şubede.</p>
<p>Posa Adisyon cihaz satmaz. posaadisyon.com’dan kayıt, sonra aylık kullanım. Yazıcı ve çekmece zaten çoğu kafede vardır; yazılım onları bekler, tersi değil.</p>`,
  },

  {
    slug: 'kuafor-randevu-no-show',
    product: 'randevu',
    title: 'Kuaförde randevuya gelmeyen müşteri nasıl azalır?',
    description: 'Boş koltuk ciro kaybıdır. Hatırlatma, depozito ve net takvim gelmeyen müşteriyi düşürür.',
    date: '2026-08-20',
    body: `
<p>Randevu gelmeyen müşteri, o saati başka misafire satamadığınız anlamına gelir. Telefonla “yarın 14:00” yetmez; unutulur.</p>
<p>Yazılı takvim personel ve hizmeti kilitler: boya 90 dakika, kesim 40. Çakışma azalır. Hatırlatma SMS veya panel notu, gelmeme oranını düşürür.</p>
<p>Sık no-show’da ön ödeme veya iptal kuralı konuşulur. Kuralı yazılı tutmak tartışmayı kısaltır.</p>
<p>Posa Randevu kuaför, klinik ve stüdyo için takvim + müşteri kartı verir. Demo için WhatsApp’tan yazın: randevu.posa360.com.</p>`,
  },
  {
    slug: 'klinik-randevu-personel-hizmet',
    product: 'randevu',
    title: 'Klinikte personel ve hizmet nasıl planlanır?',
    description: 'Doktor / uzman saati hizmet süresine bağlanmazsa kuyruk veya boşluk oluşur.',
    date: '2026-08-21',
    body: `
<p>Klinik randevusu “isim yazmak” değildir. Hizmet süresi, oda ve uzman aynı slota sığmalı.</p>
<p>Kontrol 15 dakika, işlem 45 ise aynı takvimde iki blok gerekir. Personel izne çıkınca o bloklar kapanmalı; yoksa hasta kapıda bekler.</p>
<p>Müşteri kartında not (alerji, önceki işlem) bir sonraki randevuyu hızlandırır. Excel’de bu not kaybolur.</p>
<p>Posa Randevu personel, hizmet ve müşteriyi aynı panelde tutar. Klinik ve güzellik stüdyosu aynı mantıkla kurulur.</p>`,
  },
  {
    slug: 'online-randevu-musteriye-ne-katar',
    product: 'randevu',
    title: 'Online randevu müşteriye ne katar?',
    description: 'Mesai dışı da slot görmek, telefon trafiğini keser. Salon yine onaylayabilir.',
    date: '2026-08-22',
    body: `
<p>Müşteri 22:00’de “yarın yer var mı” diye yazar. Cevap sabah gelirse o kişi başka yere gider.</p>
<p>Uygun saatleri görmek, seçmek, kaydolmak — telefon hattını boşaltır. Salon isterse onay adımı koyar; her slot otomatik kilitlenmek zorunda değildir.</p>
<p>İptal de yazılı olur. “Ben aradım, duymadınız” tartışması azalır.</p>
<p>Posa Randevu takvimi işletme panelinden yönetir. Online yüz, sizin verdiğiniz hizmet ve personel listesine dayanır.</p>`,
  },
  {
    slug: 'randevu-yazilimi-secim-kriterleri',
    product: 'randevu',
    title: 'Randevu yazılımı seçerken 5 kriter',
    description: 'Takvim, personel, müşteri, hatırlatma, fiyat. Beşi yoksa yazılım yarımdır.',
    date: '2026-08-23',
    body: `
<p>Güzel takvim yeterli değil. Personel izni, hizmet süresi ve müşteri geçmişi yoksa yine deftere dönersiniz.</p>
<p>1) Çakışma kontrolü. 2) Hizmet süreleri. 3) Müşteri notu. 4) Basit hatırlatma. 5) Şeffaf fiyat.</p>
<p>Kurumsal “klinik suite” küçük salona ağır gelir. Tersi, tek Google Sheet, iki kalfada bozulur.</p>
<p>Posa Randevu bu orta ölçek içindir: salon ve klinik, aylık abonelik, randevu.posa360.com.</p>`,
  },

  {
    slug: 'kucuk-sirkette-crm-excel',
    product: 'yonet',
    title: 'Küçük şirkette CRM neden Excel’den iyidir?',
    description: 'Excel ucuz görünür, sürüm çakışması pahalıdır. CRM tek müşteri kaydı tutar.',
    date: '2026-08-20',
    body: `
<p>Satış listesi üç dosyada yürüyorsa kim aradı, kim teklif verdi belirsizdir. CRM tek karttır: kişi, not, sonraki adım.</p>
<p>Excel paylaşılınca kilitlenir veya üzerine yazılır. Yetki de yoktur; stajyer tüm fiyatları görür.</p>
<p>Küçük ekipte CRM “kurumsal canavar” olmak zorunda değil. Müşteri, görev, basit pipeline yeter.</p>
<p>Posa Yönet CRM’i stok ve finansla aynı panelde tutar. yonet.posa360.com — demo için WhatsApp'tan yazın.</p>`,
  },
  {
    slug: 'stok-ve-finans-ayni-panel',
    product: 'yonet',
    title: 'Stok ve finansı aynı panelde tutmak',
    description: 'Satılan ürün kasaya yazılır, stoktan düşmezse ay sonu şaşırır.',
    date: '2026-08-21',
    body: `
<p>Satış bir yerde, stok başka yerdeyse “kâğıt üstünde var, rafta yok” başlar. Aynı işlem hem ciroyu hem adedi hareket ettirmeli.</p>
<p>Finans tarafı: kasa, fatura, basit gider. Muhasebe programının yerini tutmaz; günlük görünürlük verir.</p>
<p>Ay sonunda Excel birleştirmek, hatayı geç fark ettirir.</p>
<p>Posa Yönet stok, satış ve finansı tek kiracı hesabında toplar. Küçük ticaret ve atölye için.</p>`,
  },
  {
    slug: 'ekip-gorev-takibi',
    product: 'yonet',
    title: 'Ekip görev takibi ile iş kaybını azaltmak',
    description: 'WhatsApp grubu görev sistemi değildir. Sahip, tarih ve durum yazılmalı.',
    date: '2026-08-22',
    body: `
<p>Mesaj kaybolur, “ben yapmıştım” kalır. Görev: başlık, sahip, son tarih, bitti/devam.</p>
<p>Küçük ekipte Kanban şart değil; liste + filtre yeter. Müşteri kartına bağlı görev, satışı unutturmaz.</p>
<p>Yönetici pazartesi “ne açık” diye sormak yerine paneli açar.</p>
<p>Posa Yönet görevleri CRM ve işlerle aynı yerde tutar. Ayrı bir proje aracı öğrenmeye gerek kalmaz.</p>`,
  },
  {
    slug: 'sirket-yonetim-yazilimina-gecis',
    product: 'yonet',
    title: 'Şirket yönetim yazılımına geçiş: kısa rehber',
    description: 'Hepsini bir günde taşımayın. Müşteri ve stokla başlayın, finansı ikinci haftaya bırakın.',
    date: '2026-08-23',
    body: `
<p>Büyük göç başarısız olur. İlk hafta müşteri kartları ve açık işler. İkinci hafta stok. Üçüncü: kasa hareketi.</p>
<p>Eski Excel’i bir ay arşiv tutun, silmeyin. Personel iki gün yan yana bakınca alışır.</p>
<p>Hedef “tüm dünyayı modellemek” değil, günlük üç soruyu cevaplamak: kim borçlu, ne eksik, bu hafta ne açık.</p>
<p>Posa Yönet bu sırayla doldurulabilir. Canlı demo ile kurulum stresi olmadan bakabilirsiniz.</p>`,
  },

  {
    slug: 'ajans-musteri-fatura-takibi',
    product: 'ajans',
    title: 'Ajans müşteri ve fatura takibi',
    description: 'İş bitti, fatura unutuldu. Ajans yazılımı işi ve tahsilatı aynı hatta tutar.',
    date: '2026-08-20',
    body: `
<p>Ajans temposu: brief, iş, revizyon, yayın, fatura. Excel’de iş “bitti” görünür, fatura satırı yoktur.</p>
<p>Müşteri kartında açık işler ve bekleyen tutar yan yana durmalı. Aylık ciro, tahsil edilmemişle karışmamalı.</p>
<p>Küçük ajans CRM + fatura notu yeter; tam ERP şişirir.</p>
<p>Posa Ajans müşteri, iş ve fatura izini tek panelde verir. ajans.posa360.com.</p>`,
  },
  {
    slug: 'ajans-is-pipeline',
    product: 'ajans',
    title: 'Ajans iş akışı nasıl sade tutulur?',
    description: 'On aşamalı pipeline dolmaz. Teklif, üretim, onay, bitti — çoğu ajansa yeter.',
    date: '2026-08-21',
    body: `
<p>Satış metodolojisi kopyalamak panoyu boş bırakır. Dört durum: teklif, yapılıyor, müşteri onayı, kapandı.</p>
<p>Her işin müşterisi, sorumlusu ve tarihi olsun. “Genel işler” sütunu çöplüktür.</p>
<p>Haftalık 15 dakikalık bakış: hangi iş faturasız kapandı?</p>
<p>Posa Ajans bu sade hattı tutmak için tasarlandı; reklam ve üretim ajansları aynı kabuğu kullanır.</p>`,
  },
  {
    slug: 'ajans-operasyon-tek-panel',
    product: 'ajans',
    title: 'Ajans operasyonu için tek panel',
    description: 'Drive + WhatsApp + Excel üçgeni dosya kaybettirir. Tek panel referans olur.',
    date: '2026-08-22',
    body: `
<p>Dosya linki mesajda kaybolur. Müşteri “şu iş ne oldu” deyince üç yer aranır.</p>
<p>Tek panel: müşteri, iş başlığı, durum, fatura notu. Dosyalar yine Drive’da olabilir; kayıt paneldedir.</p>
<p>Yeni freelancer’a erişim vermek, tüm Google Drive’ı açmaktan iyidir.</p>
<p>Posa Ajans bu referans katmanıdır. Demo ile mevcut işlerinizi taşıyıp taşıyamayacağınızı görebilirsiniz.</p>`,
  },
  {
    slug: 'ajans-nakit-akisi',
    product: 'ajans',
    title: 'Ajans yazılımı ile nakit akışı',
    description: 'Ciro yüksek, kasa boş. İş kapanışı ile tahsilat ayrı izlenmeli.',
    date: '2026-08-23',
    body: `
<p>Ajanslar işi teslim eder, 45 gün sonra tahsil eder. Tablo yalnızca “bu ay yapılan iş” ise yanıltır.</p>
<p>Açık faturalar, müşteri bazlı bakiye, bu hafta takip listesi — üçü nakit konuşmasını değiştirir.</p>
<p>Muhasebecinin e-fatura programı kalır; sizin paneliniz tahsilat disiplinidir.</p>
<p>Posa Ajans fatura ve iş bağını koparmaz. Böylece “kimden para bekliyoruz” bir filtre olur.</p>`,
  },

  {
    slug: 'otel-resepsiyon-oda-rezervasyon',
    product: 'otel',
    label: 'Konaklama',
    title: 'Otel resepsiyonu: oda ve rezervasyon',
    description: 'Defter çakışması overbooking doğurur. Oda durumu ve rezervasyon aynı takvimde olmalı.',
    date: '2026-08-20',
    body: `
<p>Küçük otelde en pahalı hata aynı odayı iki misafire vermektir. Defter ve WhatsApp rezervasyonu çakışır.</p>
<p>Oda kartı: tip, durum (boş, dolu, temizlik). Rezervasyon: giriş, çıkış, misafir. İkisi kilitlenirse overbooking azalır.</p>
<p>Resepsiyon değişince “o oda kime” sorusu panele kalır, kişiye değil.</p>
<p>Posa Konaklama otel.posa360.com — oda, rezervasyon, giriş-çıkış.</p>`,
  },
  {
    slug: 'check-in-check-out-hizlandirma',
    product: 'otel',
    title: 'Check-in ve check-out nasıl hızlanır?',
    description: 'Kimlik ve oda anahtarı beklerken kuyruk oluşur. Kayıt önceden doluysa işlem kısalır.',
    date: '2026-08-21',
    body: `
<p>Misafir beklerken form doldurtmak hem yavaş hem hatalıdır. Rezervasyonda isim, telefon, gece sayısı hazır olmalı.</p>
<p>Çıkışta minibar ve hasar notu oda kartına yazılır; sonra tartışılmaz.</p>
<p>Ev idaresi “çıktı, temizle” durumunu görmezse oda geç açılır, yeni giriş aksar.</p>
<p>Posa Konaklama check-in/out’u rezervasyona bağlar. Küçük tesis, büyük PMS öğrenmeden yürür.</p>`,
  },
  {
    slug: 'kucuk-otel-pms',
    product: 'otel',
    title: 'Küçük otel için PMS ne işe yarar?',
    description: 'PMS kanal yöneticisi olmak zorunda değil. Oda + rezervasyon + misafir yeter.',
    date: '2026-08-22',
    body: `
<p>Booking entegrasyonu sonraki adımdır. Önce evdeki gerçeği yazın: hangi oda dolu, kim geliyor.</p>
<p>20 odalık tesiste kurumsal PMS eğitimi personeli yorar. Sade panel, gece vardiyasında da açılır.</p>
<p>Rapor: doluluk, bu hafta girişler. Excel’e aylık kopya yeter; günlük operasyon panelde kalır.</p>
<p>Posa Konaklama bu sade PMS katmanıdır. Sezon öncesi kurulumu birlikte yaparız.</p>`,
  },
  {
    slug: 'ev-idaresi-oda-durumu',
    product: 'otel',
    title: 'Ev idaresi ve oda durumu',
    description: 'Temizlik bitmeden oda “boş” görünürse misafir kirli odaya girer.',
    date: '2026-08-23',
    body: `
<p>Resepsiyon “boş”, kat görevlisi “henüz süpürülmedi”. Durum alanı: kirli, temizleniyor, hazır, dolu.</p>
<p>Çıkış otomatik “kirli” yapmazsa unutulur. Hazır olunca resepsiyon yeni girişi açar.</p>
<p>Bu kadarlık ev idaresi, ayrı bir housekeeping uygulaması gerektirmez.</p>
<p>Posa Konaklama oda durumunu rezervasyonla aynı ekranda tutar. Küçük ekip için yeter.</p>`,
  },

  {
    slug: 'qr-kod-menu-nedir',
    product: 'menu',
    title: 'QR kod menü nedir, restoran neden geçmeli?',
    description: 'Masadaki kod menüyü telefonda açar. Baskı maliyeti ve güncel olmayan fiyat biter.',
    date: '2026-08-20',
    body: `
<p>QR menü: masa etiketi, telefon kamerası, tarayıcıda liste. Uygulama indirmek zorunda değildir.</p>
<p>Karton menü zam geciktirir; silinip yeniden basılır. Dijitalde fiyat o anda değişir.</p>
<p>Turist ve genç misafir zaten kamerayı çıkarır. Personel “menü nerede” turunu azaltır.</p>
<p>Posa QR Menü, Advanced paketin içindedir: aylık {{fiyat:advanced.aylik}} ₺ (yıllık {{fiyat:advanced.yillik}} ₺), adisyon ve diğer Posa ürünleri dahil. menu.posa360.com.</p>`,
  },
  {
    slug: 'dijital-menu-fiyat-guncelleme',
    product: 'menu',
    title: 'Dijital menüde fiyatı anında güncellemek',
    description: 'Yağ, et, döviz. Fiyat değişince tüm masalar eski kartonu göstermemeli.',
    date: '2026-08-21',
    body: `
<p>Haftalık zam döneminde eski menü şikayet çıkarır. Dijital kayıt tek kaynaktır: panelden fiyat, telefonda yeni rakam.</p>
<p>Kategori kapatmak da aynı yerden olur (tükendi, sezon dışı). “Yok” diye bağıran garson azalır.</p>
<p>Fotoğraf ve alerjen notu da fiyatla birlikte durur; ayrı PDF yönetilmez.</p>
<p>Posa QR Menü kafe adını ve slug’ı panelden değiştirir; QR yeni adrese gider.</p>`,
  },
  {
    slug: 'qr-menu-maliyeti',
    product: 'menu',
    title: 'QR menü maliyeti: tek paket neyi kapsar?',
    description: 'Baskı, grafik ve kurye menü maliyeti yılda binleri bulur. Tek paket sabittir.',
    date: '2026-08-22',
    body: `
<p>Karton menüyü yılda birkaç kez yenilemek; tasarım + baskı + zaman. Tek şubede bile birikir.</p>
<p>QR menü ayrı satılmaz; Advanced pakette aylık {{fiyat:advanced.aylik}} TL (yıllık {{fiyat:advanced.yillik}} TL): menü, kategori, ürün, QR ve diğer Posa ürünleri. Gizli kurulum yok.</p>
<p>Adisyon ve QR aynı pakette. Sipariş kasadan gider; QR vitrindir. İkisi Posa 360 çatısında dahildir.</p>
<p>Kayıt: menu.posa360.com. Masa sayısı değil, menü yönetimi fiyatlanır.</p>`,
  },
  {
    slug: 'foto-alerjen-dijital-menu',
    product: 'menu',
    title: 'Fotoğraflı ve alerjen notlu dijital menü',
    description: 'Görsel satış artırır, alerjen notu riski düşürür. İkisi kâğıtta yer kaplar, telefonda sığar.',
    date: '2026-08-23',
    body: `
<p>Fotoğraf, “bu neydi” turunu keser. Kötü stok fotoğrafı tersine işler; kendi çekiminiz yeter.</p>
<p>Alerjen (gluten, fıstık, laktoz) hukuken ve vicdanen gerekir. Dipnotu her ürün kartında tutmak, genel uyarıdan iyidir.</p>
<p>Kâğıtta her satıra ikon sığmaz. Telefonda açılır kapanır.</p>
<p>Posa QR Menü ürün kartına görsel ve açıklama alır. Güncelleme anlıktır; yeni baskı beklenmez.</p>`,
  },
];

// Cem (2026-12-16): QR Menü müşteriye gösterilmez; yazılar silinmedi, yalnız yayından kalktı.
const HIDDEN_PRODUCTS = new Set(['menu']);
const visible = (p) => !HIDDEN_PRODUCTS.has(p.product);

function allPosts() {
  return POSTS.filter(visible).sort((a, b) => (a.date < b.date ? 1 : -1));
}

function postBySlug(slug) {
  return POSTS.find((p) => p.slug === slug && visible(p)) || null;
}

function postsByProduct(product) {
  return POSTS.filter((p) => p.product === product && visible(p));
}

module.exports = { allPosts, postBySlug, postsByProduct, POSTS };
