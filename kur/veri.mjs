/* Göktuğ Metal & İnşaat – sitenin tüm içeriği tek yerde.
   Metin değiştirmek için bu dosyayı düzenleyip "node kur/kur.mjs" çalıştırın. */

export const firma = {
  ad: 'Göktuğ Metal & İnşaat',
  sehir: 'Kastamonu',
  tel: [
    { yaz: '0541 802 81 66', no: '+905418028166' },
    { yaz: '0541 373 72 42', no: '+905413737242' },
  ],
  instagram: { yaz: '@goktugmetall', url: 'https://www.instagram.com/goktugmetall/' },
  /* Bilgi gelince doldurun; boş kalan alan sitede hiç görünmez. */
  eposta: '',
  adres: '',
  whatsapp: '',
  yil: 2026,
};

/* Sitenin yayın adresi. Render kendi adresini bildirir; alan adı bağlanınca Render'da SITE_ADRESI değişkenine yazın (ör. https://www.ornek.com).
   Boşsa (yerel deneme) canonical, paylaşım görseli ve sitemap yazılmaz. */
export const adres = process.env.SITE_ADRESI || process.env.RENDER_EXTERNAL_URL || '';
/* Barındırma .html uzantısını kaldırıyorsa (ör. Cloudflare Pages) '' yazın. */
export const uzanti = '.html';

export const menu = [
  ['kurumsal.html', 'Kurumsal'],
  ['hizmetler.html', 'Hizmetler'],
  ['projeler.html', 'Yapılan işler'],
  ['iletisim.html', 'İletişim'],
];

/* Giriş filminin durakları. Film dosyaları kur/gorsel/film, durak görüntüleri kur/gorsel/film-* */
export const film = [
  { id: 'liman', ad: 'Liman', yazi: 'Kazıklar çakılır, başlık kirişleri oturur, tabliye kapanır.' },
  { id: 'konut', ad: 'Konut', yazi: 'Kolon ve kirişler kat kat yükselir, cephe panelleri takılır.' },
  { id: 'cati', ad: 'Çelik çatı', yazi: 'Makaslar sırayla yerine konur, aşıklar bağlanır, sac örtü serilir.' },
  { id: 'sundurma', ad: 'Sundurma', yazi: 'Ayaklar dikilir, konsol kirişler bulonlanır, örtü kapanır.' },
  { id: 'saha', ad: 'Bütün saha', baslik: 'Sıradaki yapı sizinki olsun' },
];

export const hizmetler = [
  {
    id: 'liman', ad: 'Liman inşaatı', kisa: 'Liman', cizim: 'iskele',
    yazi: 'İskele, rıhtım ve kıyı yapılarının çelik işleri: boru kazık kaynağı, başlık kirişleri, tabliye taşıyıcıları, korkuluk ve usturmaça bağlantıları.',
    tek: 'İskele, rıhtım ve kıyı yapılarının çelik işleri.',
    olculer: [['boy', 'İskele boyu', 'm'], ['en', 'En', 'm'], ['derinlik', 'Su derinliği', 'm']],
    is: ['kazik-kaynagi', 'iskele'],
  },
  {
    id: 'konut', ad: 'Konut inşaatı', kisa: 'Konut', cizim: 'karkas',
    yazi: 'Çelik konstrüksiyon ev ve çok katlı yapının taşıyıcı karkası: kolonlar, kirişler, çaprazlar, ara kat ve merdiven.',
    tek: 'Çelik konstrüksiyon ev ve çok katlı yapı karkası.',
    olculer: [['boy', 'Boy', 'm'], ['en', 'En', 'm'], ['kat', 'Kat adedi', '']],
    is: ['celik-ev'],
  },
  {
    id: 'cati', ad: 'Çelik çatı', kisa: 'Çelik çatı', cizim: 'makas',
    yazi: 'Depo, atölye ve konut çatıları için makas, aşık ve çaprazlar. Üzerine trapez sac ya da panel örtü gelir.',
    tek: 'Depo, atölye ve konut için makas, aşık ve örtü.',
    olculer: [['boy', 'Boy', 'm'], ['en', 'En', 'm'], ['sacak', 'Saçak yüksekliği', 'm']],
    is: ['makas-montaj', 'makasli-cati'],
  },
  {
    id: 'sundurma', ad: 'Sundurma', kisa: 'Sundurma', cizim: 'sundurma',
    yazi: 'Depo önü, yükleme alanı, bina girişi, teras ve otopark için konsol ya da ayaklı sundurmalar.',
    tek: 'Yükleme alanı, bina girişi, teras ve otopark için.',
    olculer: [['boy', 'Boy', 'm'], ['derinlik', 'Derinlik', 'm'], ['yukseklik', 'Yükseklik', 'm']],
    is: ['sundurma', 'giris-sacagi'],
  },
  {
    id: 'boru', ad: 'Çelik boru hattı', kisa: 'Boru hattı', cizim: 'boru',
    yazi: 'Büyük çaplı çelik boruların hendekte ve kıyıda yerleştirilmesi, eklerinin kaynağı.',
    tek: 'Büyük çaplı boruların yerleştirilmesi ve ek kaynağı.',
    olculer: [['uzunluk', 'Hat uzunluğu', 'm'], ['cap', 'Boru çapı', 'mm'], ['et', 'Et kalınlığı', 'mm']],
    is: ['boru-kaynak', 'boru-yamac', 'boru-dolgu'],
  },
  {
    id: 'merdiven', ad: 'Yangın merdiveni ve özel imalat', kisa: 'Yangın merdiveni', cizim: 'merdiven',
    yazi: 'Dış cephe merdivenleri, platformlar, korkuluklar ve ölçüye göre yapılan diğer işler.',
    tek: 'Dış cephe merdiveni, platform, korkuluk ve ölçüye göre özel imalat.',
    olculer: [['kat', 'Kat adedi', ''], ['yukseklik', 'Merdiven yüksekliği', 'm'], ['en', 'Merdiven eni', 'm']],
    is: ['yangin-merdiveni'],
  },
];

export const surec = [
  { ad: 'Ölçü ve proje', yazi: 'Yerinde ölçü alınır, akslar ve yükler netleşir, imalat çizimi hazırlanır.' },
  { ad: 'Atölyede imalat', yazi: 'Profil ve saclar çizime göre kesilir, delinir, kaynatılır ve boyanır.', gorsel: 'surec-atolye' },
  { ad: 'Sahada montaj', yazi: 'Parçalar kaldırılır, bulonlanır ve kaynatılır. Kotlar ölçülür, yapı teslim edilir.', gorsel: 'surec-montaj' },
];

/* Firmanın kendi fotoğrafları: [dosya, en, boy, başlık, tür, odak] */
/* Sıra, üç ve iki sütunda sütunlar aynı hizada bitsin diye seçildi. */
export const isler = [
  ['celik-ev', 848, 848, 'Çelik konstrüksiyon ev', 'konut', '50% 50%'],
  ['kazik-kaynagi', 662, 668, 'Deniz üstünde çelik kazık kaynağı', 'deniz', '50% 40%'],
  ['boru-yamac', 848, 848, 'Yamaçta çelik boru hattı', 'boru', '50% 40%'],
  ['makasli-cati', 600, 263, 'Makaslı depo çatısı', 'cati', '50% 50%'],
  ['makas-montaj', 848, 768, 'Vinçle makas montajı', 'cati', '60% 30%'],
  ['boru-kaynak', 845, 748, 'Hendekte çelik boru kaynağı', 'boru', '50% 70%'],
  ['giris-sacagi', 848, 638, 'Bina girişinde çelik saçak', 'cati', '50% 30%'],
  ['boru-dolgu', 524, 454, 'Taş dolgu arasında boru hattı', 'boru', '50% 50%'],
  ['iskele', 831, 598, 'Deniz iskelesi', 'deniz', '50% 50%'],
  ['sundurma', 636, 730, 'Ayaklı çatı iskeleti', 'cati', '50% 30%'],
  ['kiyi-hatti', 848, 806, 'Kıyıda boru hattı, havadan', 'boru deniz', '50% 45%'],
  ['yangin-merdiveni', 555, 334, 'Yeditepe Üniversitesi yangın merdiveni', 'merdiven', '50% 50%'],
].map(([id, en, boy, ad, tur, odak]) => ({ id, en, boy, ad, tur, odak }));

export const turler = [
  ['hepsi', 'Tümü'], ['deniz', 'Deniz yapıları'], ['boru', 'Boru hattı'],
  ['cati', 'Çatı ve sundurma'], ['konut', 'Konut'], ['merdiven', 'Yangın merdiveni'],
];

/* Temsili görseller (stok). Dosyaları kur/gorsel içindedir. uzak: fotoğrafın kaynağı (dosyası yoksa oradan yüklenir), odak: kırpma merkezi, dik: dikey ekranda istenen kırpma [en, boy, kenar] */
const pv = p => `https://images.pexels.com/videos/${p}`;
const pf = p => `https://images.pexels.com/photos/${p}`;
export const gorseller = {
  /* giriş filminin durakları; bilgisayar canlandırması */
  'film-acilis':   { uzak: '', en: 2560, boy: 1440, odak: '50% 45%', alt: 'Rıhtımda liman vinci ve arkasında GÖKTUĞ METAL yazısı' },
  'film-liman':    { uzak: '', en: 2560, boy: 1440, odak: '50% 50%', alt: 'Kazıklar üzerinde denize uzanan iskele, arkada liman vinci' },
  'film-konut':    { uzak: '', en: 2560, boy: 1440, odak: '50% 50%', alt: 'Alt katlarına cephe panelleri takılmış çok katlı çelik karkas' },
  'film-cati':     { uzak: '', en: 2560, boy: 1440, odak: '50% 40%', alt: 'Çelik makasları kurulmuş, sac örtüsü serilen hal' },
  'film-sundurma': { uzak: '', en: 2560, boy: 1440, odak: '50% 45%', alt: 'Konsol kirişli çelik sundurma, altında istiflenmiş profiller' },
  'film-saha':     { uzak: '', en: 2560, boy: 1440, odak: '50% 40%', alt: 'Vinç, iskele, çok katlı yapı, hal ve sundurma aynı sahada; arkada GÖKTUĞ METAL yazısı' },

  'pano-liman':    { uzak: pf('12034591/pexels-photo-12034591.jpeg'), en: 2560, boy: 4363, odak: '50% 62%', alt: 'Limanda çelik boru kazıklar' },
  'pano-konut':    { uzak: pf('40252120/pexels-photo-40252120/free-photo-of-modern-residential-construction-with-steel-framework.jpeg'), en: 2560, boy: 1440, odak: '42% 60%', alt: 'İki katlı evin mavi çelik karkası, havadan' },
  'pano-cati':     { uzak: pf('13261149/pexels-photo-13261149.jpeg'), en: 2560, boy: 3413, odak: '50% 38%', alt: 'Astar boyalı kolonlarıyla çelik hal' },
  'pano-sundurma': { uzak: pf('10682522/pexels-photo-10682522.jpeg'), en: 2560, boy: 3755, odak: '60% 62%', alt: 'Trapez sac örtülü çelik sundurma, alttan' },
  'pano-boru':     { uzak: pf('19319100/pexels-photo-19319100/free-photo-of-pipelines-on-the-mountainside.jpeg'), en: 2560, boy: 3413, odak: '50% 70%', alt: 'Yamaçtan inen çelik boru hattı' },
  'pano-merdiven':  { uzak: pf('258166/pexels-photo-258166.jpeg'), en: 2560, boy: 1920, odak: '40% 50%', alt: 'Dış cephede sahanlıklı çelik merdiven' },

  'buyuk-liman':    { uzak: pv('32834595/quang-c-nh-c-ng-ph-c-an-goc-nhin-t-drone-32834595.jpeg'), en: 2560, boy: 1440, odak: '45% 50%', alt: 'Yapımı süren rıhtım, vinçli duba ve çelik kazıklar, havadan' },
  'buyuk-konut':    { uzak: pv('32937881/pexels-photo-32937881.jpeg'), en: 2560, boy: 1440, odak: '50% 60%', alt: 'Çelik karkası kurulan çok katlı bina şantiyesi' },
  'buyuk-cati':     { uzak: pv('33893602/pexels-photo-33893602.jpeg'), en: 2560, boy: 1440, odak: '45% 40%', alt: 'Büyük açıklıklı çelik depo iskeleti, havadan' },
  'buyuk-sundurma': { uzak: pf('9799733/pexels-photo-9799733.jpeg'), en: 2560, boy: 1920, odak: '50% 55%', alt: 'Tek sıra ayaklı çelik otopark sundurması, alttan' },
  'buyuk-boru':     { uzak: pf('24245327/pexels-photo-24245327/free-photo-of-a-bulldozer-moving-large-pipes-on-a-beach-construction-site-with-a-stunning-sunset-backdrop-bulldozer-moving-large-pipes-on-a-beach-construction-site-during-sunset.jpeg'), en: 2560, boy: 1707, odak: '40% 70%', alt: 'Kıyıya taşınan büyük çaplı çelik boru' },
  'buyuk-merdiven': { uzak: pf('41612246/pexels-photo-41612246/free-photo-of-industrial-building-with-exterior-metal-staircase.jpeg'), en: 2560, boy: 1919, odak: '50% 45%', alt: 'Bina cephesinde çelik yangın merdiveni' },

  'surec-atolye': { uzak: pv('31016923/2025-istanbul-31016923.jpeg'), en: 2560, boy: 1440, odak: '70% 50%', alt: 'Atölyede çelik profile kaynak yapılırken saçılan kıvılcımlar' },
  'surec-montaj': { uzak: pv('8078745/architecture-builder-construction-drone-camera-8078745.jpeg'), en: 1920, boy: 1080, odak: '57% 50%', alt: 'Baretli iki montajcı, vinçle tutulan çelik kolonu yerine oturtuyor' },
  'kurumsal':     { uzak: pf('2314023/pexels-photo-2314023.jpeg'), en: 2560, boy: 1705, odak: '50% 50%', dik: [900, 1600, 'right'], alt: 'Montajı süren çelik çerçeve ve iki mobil vinç, tepeden' },
};
