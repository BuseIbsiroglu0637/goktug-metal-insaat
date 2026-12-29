/* Siteyi üretir: node kur/kur.mjs  →  site/ */
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { firma, menu, film, hizmetler, surec, isler, turler, gorseller, adres as hamAdres, uzanti } from './veri.mjs';
import { cizim } from './cizim.mjs';

const kok = dirname(fileURLToPath(import.meta.url)), cikti = join(kok, '..', 'site');
const oku = d => readFileSync(join(kok, d), 'utf8');
const yaz = (d, s) => { const y = join(cikti, d); mkdirSync(dirname(y), { recursive: true }); writeFileSync(y, s); };
const k = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/* Yayın adresi belliyse: ana sayfa bağlantısı ./ olur, uzantı barındırmaya uyar, 404 sayfası her derinlikte çalışsın diye kök yol kullanır. */
const adres = hamAdres.trim().replace(/\/+$/, ''), temiz = d => d === 'index.html' ? '' : d.replace(/\.html$/, uzanti);
const bagla = (s, dosya) => {
  if (!adres) return s;
  s = s.replace(/href="([a-z]+\.html)(?=["?#])/g, (_, d) => `href="${temiz(d) || './'}`);
  return dosya !== '404.html' ? s : s.replace(/(href|src)="(?!https?:|tel:|sms:|mailto:|#)(?:\.\/)?/g, `$1="${new URL(adres + '/').pathname}`);
};
const ozet = s => createHash('sha256').update(s).digest('hex').slice(0, 8);

const css = oku('stil.css'), js = oku('site.js'), filmJs = oku('film.js');
const yerel = existsSync(join(kok, 'gorsel.json')) ? JSON.parse(oku('gorsel.json')) : {};
const surumCss = ozet(css), surumJs = ozet(js), surumFilm = ozet(filmJs);
/* Film dosyaları: geniş ve telefon için beşer aralık. Kare sayısı her dosyanın başında yazar (araclar/film-paket.py). */
const filmDosya = t => [0, 1, 2, 3, 4].map(i => readFileSync(join(kok, 'gorsel', 'film', `${t}-${i}.bin`)));
const genisFilm = filmDosya('genis'), telefonFilm = filmDosya('telefon'), kareler = genisFilm.map(b => b.readUInt16LE(8)), surumKare = ozet(Buffer.concat([...genisFilm, ...telefonFilm]));
if (telefonFilm.some((b, i) => b.readUInt16LE(8) !== kareler[i])) throw new Error('Geniş ve telefon filmlerinin kare sayıları farklı');

/* ---------- küçük parçalar ---------- */
const simge = {
  ok: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  telefon: '<path d="M6.5 3.5h3l1.6 4.2-2 1.5a12.5 12.5 0 0 0 5.7 5.7l1.5-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
  instagram: '<rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/>',
  dur: '<path class="d" d="M8.500 5v14M15.500 5v14"/><path class="o" d="M8 5l11 7-11 7z"/>',
  kapat: '<path d="M5 5l14 14M19 5L5 19"/>',
  geri: '<path d="M15 5l-7 7 7 7"/>', ileri: '<path d="M9 5l7 7-7 7"/>',
  kopya: '<rect x="8.500" y="8.500" width="12" height="12"/><path d="M15.500 8.500v-5h-12v12h5"/>',
  mesaj: '<path d="M4 5h16v11.500h-9L6.500 20v-3.500H4z"/>',
};
const ik = ad => `<svg class="ik ik-${ad}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${simge[ad]}</svg>`;
const simgeLogo = (() => { let n = 0; const ham = oku('logo/simge.svg'); return () => { const e = 'l' + n++; return ham.replace(/(id="|url\(#)s(a|g)/g, `$1${e}$2`).replace('<svg ', '<svg aria-hidden="true" focusable="false" '); }; })();
const tamLogo = oku('logo/tam.svg').replace('<svg ', `<svg role="img" aria-label="${k(firma.ad)}" `);
const unvan = k(firma.ad).replace('&amp; ', '&amp;&nbsp;');   /* satır sonunda & tek başına kalmasın */
const tel = (t, sinif = '') => `<a${sinif ? ` class="${sinif}"` : ''} href="tel:${t.no}">${t.yaz}</a>`;

/* ---------- görseller ---------- */
const uzakAdres = (g, w, h, kenar) => g.uzak.includes('images.pexels.com')
  ? `${g.uzak}?auto=compress&amp;cs=tinysrgb${h ? `&amp;fit=crop${kenar ? `&amp;crop=${kenar}` : ''}&amp;h=${h}` : ''}&amp;w=${w}`
  : g.uzak.replace(/width=\d+/, `width=${w}`);
/* Kutusunu kırparak dolduran görsele gereken genişlik: kutunun eni ya da boyu × görselin oranı. Her satır [en, boy, en geniş ekran]. */
const doldur = (ad, ...l) => { const g = yerel[ad] ?? gorseller[ad]; return l.map(([en, boy, m]) => `${m ? `(max-width: ${m}px) ` : ''}max(${en}, ${boy} * ${(g.en / g.boy).toFixed(2)})`).join(', '); };
function gorsel(ad, { sizes = '100vw', sinif = '', oncelik = false, dikey = false, alt } = {}) {
  const g = gorseller[ad]; if (!g) throw new Error('Görsel yok: ' + ad);
  const m = yerel[ad], a = k(alt ?? g.alt), yukle = oncelik ? 'fetchpriority="high"' : 'loading="lazy"';
  const ort = `${sinif ? `class="${sinif}" ` : ''}alt="${a}" ${yukle} decoding="async" style="object-position:${g.odak}"`;
  const dik = '(max-aspect-ratio: 4/5)';
  if (m) {
    const set = (l, u, on = '') => l.map(w => `img/${ad}${on}-${w}.${u} ${w}w`).join(', ');
    const son = m.w.at(-1), orta = m.w.find(w => w >= 1280) ?? son;
    return `<picture>${dikey && m.d ? `<source media="${dik}" type="image/avif" srcset="${set(m.d, 'avif', '-d')}" sizes="100vw"><source media="${dik}" type="image/webp" srcset="${set(m.d, 'webp', '-d')}" sizes="100vw">` : ''}<source type="image/avif" srcset="${set(m.w, 'avif')}" sizes="${sizes}"><img src="img/${ad}-${orta}.webp" srcset="${set(m.w, 'webp')}" sizes="${sizes}" width="${m.en}" height="${m.boy}" ${ort}></picture>`;
  }
  const wler = [640, 960, 1280, 1920, 2560].filter(w => w <= g.en), pex = g.uzak.includes('images.pexels.com');
  return `<picture>${dikey && pex ? `<source media="${dik}" srcset="${uzakAdres(g, ...(g.dik ?? [1200, 1200]))}">` : ''}<img src="${uzakAdres(g, 1280)}" srcset="${wler.map(w => `${uzakAdres(g, w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${g.en}" height="${g.boy}" ${ort}></picture>`;
}
const isBul = id => isler.find(i => i.id === id);
function isFoto(id, { sizes = '(max-width: 640px) 100vw, 33vw', oncelik = false } = {}) {
  const i = isBul(id), m = yerel['is/' + id];
  const set = u => m.w.map(w => `img/is/${id}-${w}.${u} ${w}w`).join(', ');
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="img/is/${id}-${m.w.at(-1)}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${i.en}" height="${i.boy}" alt="${k(i.ad)}" ${oncelik ? 'fetchpriority="high" ' : 'loading="lazy" '}decoding="async" style="object-position:${i.odak}"></picture>`;
}

/* ---------- ortak bölümler ---------- */
const ust = aktif => `<header class="ust"><div class="kap">
<a class="marka" href="index.html" aria-label="${k(firma.ad)}, ana sayfa">${simgeLogo()}<span aria-hidden="true">GÖKTUĞ<small>METAL &amp; İNŞAAT</small></span></a>
<button class="menu-ac" type="button" aria-expanded="false" aria-controls="menu"><span class="yz">Menü</span><i aria-hidden="true"></i></button>
<nav id="menu" aria-label="Ana menü"><ul>${menu.map(([h, a]) => `<li><a href="${h}"${h === aktif ? ' aria-current="page"' : ''}>${a}</a></li>`).join('')}</ul><p class="menu-tel"><span>Telefonla arayın</span>${firma.tel.map(t => tel(t)).join('')}</p></nav>
<a class="dgm ara" href="tel:${firma.tel[0].no}" aria-label="Telefonla arayın: ${firma.tel[0].yaz}">${ik('telefon')}<span>${firma.tel[0].yaz}</span></a>
</div></header>`;

const cagri = (baslik = 'Sıradaki yapı sizinki olsun') => `<section class="cagri" aria-labelledby="cagri-b">${gorsel('film-sundurma', { alt: '', sizes: doldur('film-sundurma', ['100vw', '700px']), dikey: true })}<div class="kap">
<h2 id="cagri-b">${baslik}</h2>
<p>Yapının yeri, yaklaşık ölçüsü ve varsa bir fotoğraf ya da çizim, ilk değerlendirme için yeterlidir.</p>
<div class="dugmeler"><a class="dgm" href="iletisim.html">İşinizi anlatın${ik('ok')}</a><span class="teller">${firma.tel.map(t => tel(t)).join('')}</span></div>
</div></section>`;

const alt = `<footer class="alt"><div class="kap">
<div class="alt-ust"><a class="lg" href="index.html" aria-label="${k(firma.ad)}, ana sayfa">${tamLogo.replace('role="img"', 'aria-hidden="true"')}</a>
<nav aria-label="Sayfalar"><h2>Sayfalar</h2><ul>${menu.map(([h, a]) => `<li><a href="${h}">${a}</a></li>`).join('')}</ul></nav>
<nav aria-label="Hizmetler"><h2>Hizmetler</h2><ul>${hizmetler.map(h => `<li><a href="hizmetler.html#${h.id}">${h.ad}</a></li>`).join('')}</ul></nav>
<div><h2>İletişim</h2><ul>${firma.tel.map(t => `<li>${tel(t)}</li>`).join('')}${firma.eposta ? `<li><a href="mailto:${firma.eposta}">${firma.eposta}</a></li>` : ''}<li><a href="${firma.instagram.url}" rel="noopener">Instagram ${firma.instagram.yaz}</a></li><li>${firma.adres ? k(firma.adres) : firma.sehir}</li></ul></div></div>
<div class="alt-son"><p>© ${firma.yil} ${k(firma.ad)}</p><p>Giriş filmi bilgisayar canlandırmasıdır. Kendi şantiyelerimizden olduğu belirtilen fotoğraflar dışındaki görseller temsilidir.</p></div>
</div></footer>`;

const isletme = {
  '@type': 'HomeAndConstructionBusiness', '@id': (adres || '') + '/#firma', name: firma.ad,
  description: 'Liman, konut, çatı ve sundurma için çelik yapı imalatı, kaynak ve montaj.',
  telephone: firma.tel.map(t => t.no), address: { '@type': 'PostalAddress', addressLocality: firma.sehir, addressRegion: firma.sehir, addressCountry: 'TR', ...(firma.adres ? { streetAddress: firma.adres } : {}) },
  sameAs: [firma.instagram.url], ...(firma.eposta ? { email: firma.eposta } : {}), ...(adres ? { url: adres + '/', logo: adres + '/ikon-512.png', image: adres + '/paylas.jpg' } : {}),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Hizmetler', itemListElement: hizmetler.map(h => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: h.ad, description: h.yazi } })) },
};
function sayfa({ dosya, baslik, aciklama, govde, sinif = '', yol, dizin = true, son = cagri(), bas = '' }) {
  const url = adres ? `${adres}/${temiz(dosya)}` : '';
  const graf = [isletme]; if (adres && dosya === 'index.html') graf.push({ '@type': 'WebSite', '@id': adres + '/#site', name: firma.ad, url: adres + '/' }); if (yol) graf.push({ '@type': 'BreadcrumbList', itemListElement: [['index.html', 'Ana sayfa'], [dosya, yol]].map(([h, a], i) => ({ '@type': 'ListItem', position: i + 1, name: a, ...(adres ? { item: `${adres}/${temiz(h)}` } : {}) })) });
  yaz(dosya, bagla(`<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${k(baslik)}</title>
<meta name="description" content="${k(aciklama)}">
<meta name="robots" content="${dizin ? 'max-image-preview:large' : 'noindex'}">
${url && dizin ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${adres}/paylas.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="${k(firma.ad)}">
<meta property="og:title" content="${k(baslik)}">
<meta property="og:description" content="${k(aciklama)}">
<meta name="theme-color" content="#0b1420">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="ikon-180.png">
<link rel="preload" href="font/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="font/archivo-ek.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="stil.css?v=${surumCss}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graf }).replace(/</g, '\\u003c')}</script>
<script src="site.js?v=${surumJs}" type="module"></script>${bas}
</head>
<body${sinif ? ` class="${sinif}"` : ''}>
<a class="atla" href="#icerik">İçeriğe geç</a>
${ust(dosya)}
<main id="icerik" tabindex="-1">
${govde}
</main>
${son}
${alt}
</body>
</html>
`, dosya));
}
const yolIzi = ad => `<nav class="yol" aria-label="Sayfa yolu"><ol><li><a href="index.html">Ana sayfa</a></li><li aria-current="page">${ad}</li></ol></nav>`;

/* ---------- ANA SAYFA ---------- */
/* Sayfa boyanmadan önce karar verilir: canlı film mi, fotoğraflı düz düzen mi. film.js açılamazsa sınıf geri alınır. */
const filmBas = `
<script>{const k=document.documentElement;matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 421px)').matches&&!(navigator.connection&&navigator.connection.saveData)&&'WebGL2RenderingContext'in window&&CSS.supports('height','1lvh')&&k.classList.add('canli');addEventListener('load',()=>{document.querySelector('.film')._durum||k.classList.remove('canli')})}</script>
<script src="film.js?v=${surumFilm}" type="module"></script>`;
const boylar = yerel['film-acilis'];
const filmGovde = `<section class="film" aria-labelledby="baslik" data-kare="${kareler.join(' ')}" data-surum="${surumKare}" data-ilk="film-acilis" data-genis="${boylar.w.join(' ')}" data-telefon="${boylar.d.join(' ')}">
<div class="perde">
<div class="ilk"><div class="gorus">${gorsel('film-acilis', { sizes: 'max(100vw, min(178vh, 127vw))', oncelik: true, dikey: true })}<canvas class="tuval" aria-hidden="true"></canvas></div>
<div class="kap"><div class="giris yuz acik"><h1 id="baslik">Liman, konut, çatı ve sundurma için çelik yapı</h1>
<p class="giris-yazi">İmalat, kaynak ve montajda 20 yılı aşkın tecrübe. Kastamonu.</p>
<div class="dugmeler"><a class="dgm" href="iletisim.html">İşinizi anlatın${ik('ok')}</a><a class="dgm ci" href="projeler.html">Yapılan işler</a></div></div></div></div>
<div class="kap on"><div class="ray"><nav aria-label="Filmdeki yapılar"><ol>${film.map(f => `<li><a href="#${f.id}"><i></i><span>${f.ad}</span></a></li>`).join('')}</ol></nav><button class="dur durdu" type="button" aria-label="Akışı oynat">${ik('dur')}</button></div>
<ol class="asamalar">${film.map((f, i) => `<li class="yuz" data-gorsel="film-${f.id}">${gorsel('film-' + f.id, { sizes: i === film.length - 1 ? '(max-width: 1420px) 92vw, 1340px' : '(max-width: 560px) 92vw, 660px' })}<h2>${f.baslik ?? f.ad}</h2>${f.yazi ? `<p>${f.yazi}</p>` : `<div class="dugmeler"><a class="dgm" href="iletisim.html">İşinizi anlatın${ik('ok')}</a></div>`}</li>`).join('')}</ol>
<p class="ipucu" aria-hidden="true">Kurulumu izlemek için kaydırın${ik('ok')}</p></div>
</div>
${film.map((f, i) => `<span class="durak" id="${f.id}" style="--k:${i + 1}"></span>`).join('')}
</section>`;

const pano = `<div class="pano">${hizmetler.map(h => `<a href="hizmetler.html#${h.id}">${gorsel('pano-' + h.id, { sizes: doldur('pano-' + h.id, ['42vw', 'min(50vw, 310px)', 760], ['50vw', '384px', 960], ['max(688px, 37.5vw)', 'clamp(480px, 74vh, 688px)']), alt: '' })}<span class="yz"><strong>${h.kisa}</strong>${ik('ok')}<span>${h.tek.replace(/\S+$/, s => `<b>${s}${ik('ok')}</b>`)}</span></span></a>`).join('')}</div>`;

const birlesimBolum = `<section class="dugum" aria-labelledby="dugum-b">
<div class="kap"><div class="soz"><h2 id="dugum-b">Bulonlu kolon ve kiriş birleşimi</h2>
<p>Kiriş, alın levhasıyla kolona bulonlanır. Levha kalınlığı, bulon çapı ve kaynak boyu projedeki hesaba göre belirlenir.</p></div>
${cizim('birlesim', 'Kolona alın levhası ve bulonlarla bağlanan kiriş; kaynak ve berkitme levhaları işaretli')}</div></section>`;

sayfa({
  dosya: 'index.html', sinif: 'ana', bas: filmBas, son: cagri('Ölçünüzü gönderin'),
  baslik: `Çelik konstrüksiyon, Kastamonu | ${firma.ad}`,
  aciklama: `${firma.ad}, Kastamonu: liman, konut, çelik çatı, sundurma, boru hattı ve yangın merdiveni. İmalat, kaynak ve montajda 20 yılı aşkın tecrübe.`,
  govde: `${filmGovde}
<section class="tanit"><div class="kap">
<div class="soz"><p class="iri">Kastamonu’da çelik yapı imalatı, kaynak ve montaj yapıyoruz. <span>Yerinde ölçü alıyor, parçaları atölyede hazırlıyor, sahada kuruyoruz.</span></p><a class="bag" href="kurumsal.html">Hakkımızda${ik('ok')}</a></div>
<figure>${isFoto('celik-ev', { sizes: '(max-width: 960px) 90vw, min(37vw, 532px)' })}<figcaption>Kendi şantiyemizden: çelik konstrüksiyon ev</figcaption></figure>
</div></section>
<section class="hizmet" aria-labelledby="hz-b"><div class="kap bas"><h2 id="hz-b">Hizmetler</h2><p>Listede olmayan metal ve çelik işleri için de ölçü ya da fotoğraf göndermeniz yeterli.</p></div>
${pano}</section>
<section class="isler" aria-labelledby="is-b"><div class="kap"><div class="bas"><h2 id="is-b">Yapılan işler</h2><p>Kendi şantiyelerimizden fotoğraflar. Yenilerini Instagram’da paylaşıyoruz.</p></div>
<div class="duvar">${['makas-montaj', 'kazik-kaynagi', 'iskele', 'giris-sacagi', 'boru-yamac'].map((id, i) => `<figure>${isFoto(id, { sizes: i ? doldur('is/' + id, ['45vw', '45vw', 960], ['min(24vw, 322px)', 'min(24vw, 322px)']) : '(max-width: 960px) 90vw, min(50vw, 692px)' })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div>
<a class="bag" href="projeler.html">Bütün fotoğraflar${ik('ok')}</a></div></section>`,
});

/* ---------- KURUMSAL ---------- */
const surecBolum = `<section class="surec" aria-labelledby="sr-b"><div class="kap"><h2 id="sr-b">Nasıl çalışıyoruz</h2>
<ol>${surec.map((s, i) => `<li><div class="kare">${s.gorsel ? gorsel(s.gorsel, { sizes: doldur(s.gorsel, ['92vw', '69vw', 960], ['min(30vw, 428px)', 'min(22.5vw, 321px)']) }) : cizim('makas', 'Çelik depo ölçü çizimi: boy, en ve saçak yüksekliği')}</div><h3>${s.ad}</h3><p>${s.yazi}</p></li>`).join('')}</ol></div></section>`;
sayfa({
  dosya: 'kurumsal.html', yol: 'Kurumsal',
  baslik: `Kurumsal | ${firma.ad}, Kastamonu`,
  aciklama: "Göktuğ Metal & İnşaat, Kastamonu: çelik yapı imalatı, kaynak ve montaj. Çalışma alanları, iletişim bilgileri ve şantiyelerden fotoğraflar.",
  govde: `<section class="kapak">${gorsel('kurumsal', { oncelik: true, dikey: true })}<div class="kap">${yolIzi('Kurumsal')}<h1>${unvan} hakkında</h1></div></section>
<section class="firma"><div class="kap">
<div class="soz"><p class="iri">İmalat, kaynak ve montajda 20 yılı aşkın tecrübe.</p>
<p>İskele, rıhtım ve kıyı yapılarının çelik işlerini, çelik ev ve çok katlı yapı karkaslarını, çelik çatıları ve sundurmaları yapıyoruz. Büyük çaplı çelik boruların yerleştirilmesi ve ek kaynağı, yangın merdiveni ve ölçüye göre özel imalat da yaptığımız işler arasında.</p></div>
<dl class="kunye"><div><dt>Firma</dt><dd>${k(firma.ad)}</dd></div><div><dt>Yer</dt><dd>${firma.adres ? k(firma.adres) : firma.sehir}</dd></div><div><dt>Faaliyet alanı</dt><dd>Çelik yapı imalatı, kaynak ve montaj</dd></div><div><dt>Tecrübe</dt><dd>20 yılı aşkın</dd></div><div><dt>Telefon</dt><dd>${firma.tel.map(t => tel(t)).join('<br>')}</dd></div><div><dt>Instagram</dt><dd><a href="${firma.instagram.url}" rel="noopener">${firma.instagram.yaz}</a></dd></div></dl>
</div></section>
${surecBolum}
${birlesimBolum}
<section class="alanlar" aria-labelledby="al-b"><div class="kap"><h2 id="al-b">Çalışma alanları</h2>
<ul>${hizmetler.map(h => `<li><a href="hizmetler.html#${h.id}">${cizim(h.cizim, '', { olcu: false, oran: 1.25 })}<h3>${h.ad}</h3><p>${h.tek}</p></a></li>`).join('')}</ul></div></section>
<section class="serit" aria-labelledby="sn-b"><div class="kap bas"><h2 id="sn-b">Şantiyelerimizden</h2><p>Bu fotoğrafların hepsi kendi işlerimizden.</p></div>
<div class="kaydir" tabindex="0" role="group" aria-label="Şantiye fotoğrafları, yana kaydırılır">${['sundurma', 'boru-kaynak', 'giris-sacagi', 'celik-ev', 'makas-montaj', 'iskele', 'boru-yamac'].map(id => `<figure>${isFoto(id, { sizes: doldur('is/' + id, ['min(78vw, 376px)', 'min(94vw, 452px)']) })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div>
<div class="kap"><a class="bag" href="projeler.html">Bütün fotoğraflar${ik('ok')}</a></div></section>`,
});

/* ---------- HİZMETLER ---------- */
sayfa({
  dosya: 'hizmetler.html', yol: 'Hizmetler',
  baslik: `Çelik çatı, çelik ev, sundurma | ${firma.ad}, Kastamonu`,
  aciklama: `Kastamonu’daki ${firma.ad}: çelik çatı, çelik konstrüksiyon ev, sundurma, yangın merdiveni, boru hattı, iskele ve rıhtım işleri. Her hizmetin ölçüleri çizim üzerinde.`,
  govde: `<section class="acilis"><div class="kap">${yolIzi('Hizmetler')}<h1>Çelik konstrüksiyon hizmetleri</h1><p class="iri">Kastamonu’da çelik çatı, sundurma, ev karkası, boru hattı ve liman işleri yapıyoruz. Listede olmayan metal ve çelik işleri için de ölçü ya da fotoğraf göndermeniz yeterli.</p>
<nav class="dizin" aria-label="Hizmet listesi"><ul>${hizmetler.map(h => `<li><a href="#${h.id}">${cizim(h.cizim, '', { olcu: false, oran: 1.25 })}<span>${h.kisa}</span></a></li>`).join('')}</ul></nav></div></section>
${hizmetler.map((h, i) => `<section class="hz" id="${h.id}" aria-labelledby="${h.id}-b"><div class="gor">${gorsel('buyuk-' + h.id, { dikey: true, sizes: doldur('buyuk-' + h.id, ['100vw', 'clamp(438px, 78vh, 766px)']) })}<div class="kap"><h2 id="${h.id}-b">${h.ad}</h2></div></div>
<div class="kap ic"><div class="soz"><p class="iri">${h.yazi}</p><h3>Göndereceğiniz ölçüler</h3><ul class="gerek">${h.olculer.map(([, ad, b]) => `<li>${ad}${b ? ` <span>${b}</span>` : ''}</li>`).join('')}</ul>
<a class="dgm" href="iletisim.html?is=${h.id}#of-b">Ölçü gönderin${ik('ok')}</a></div>
<figure class="plan">${cizim(h.cizim, `${h.ad} için ölçü çizimi: ${h.olculer.map(o => o[1].toLocaleLowerCase('tr')).join(', ')}`)}</figure>
<div class="ornek"><h3>Yaptığımız işlerden</h3><div>${h.is.map((id, i) => `<figure>${isFoto(id, { sizes: h.is.length % 2 && !i ? doldur('is/' + id, ['92vw', '55vw', 960], ['min(43vw, 588px)', 'min(26vw, 353px)']) : doldur('is/' + id, ['45vw', '34vw', 960], ['min(21vw, 286px)', 'min(16vw, 215px)']) })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div></div></div></section>`).join('\n')}`,
});

/* ---------- YAPILAN İŞLER ---------- */
sayfa({
  dosya: 'projeler.html', yol: 'Yapılan işler',
  baslik: `Yapılan işler, şantiye fotoğrafları | ${firma.ad}`,
  aciklama: 'Deniz üstünde kazık kaynağı, çelik ev karkası, makas montajı, boru hattı ve yangın merdiveni: Göktuğ Metal & İnşaat şantiyelerinden gerçek fotoğraflar.',
  govde: `<section class="acilis sade"><div class="kap">${yolIzi('Yapılan işler')}<h1>Yapılan işler</h1><p class="iri">Kendi şantiyelerimizden fotoğraflar. Yenilerini <a href="${firma.instagram.url}" rel="noopener">Instagram hesabımızda</a> paylaşıyoruz.</p>
<div class="suz" role="group" aria-label="İş türüne göre göster" hidden>${turler.map(([id, ad], i) => `<button type="button" data-tur="${id}" aria-pressed="${!i}">${ad}</button>`).join('')}</div>
<p class="gizli" role="status" data-durum></p></div></section>
<section class="galeri" aria-label="Fotoğraflar"><div class="kap"><ul>${isler.map((x, i) => `<li data-tur="${x.tur}"><figure><a href="img/is/${x.id}-${yerel['is/' + x.id]?.w.at(-1)}.webp" data-buyut data-en="${x.en}" data-boy="${x.boy}">${isFoto(x.id, { sizes: '(max-width: 640px) 90vw, (max-width: 960px) 45vw, min(30vw, 432px)', oncelik: !i })}</a><figcaption>${x.ad}</figcaption></figure></li>`).join('')}</ul></div></section>
<dialog class="isik" aria-label="Fotoğraf"><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><button type="button" class="kapat" aria-label="Kapat">${ik('kapat')}</button><button type="button" class="geri" aria-label="Önceki fotoğraf">${ik('geri')}</button><button type="button" class="ileri" aria-label="Sonraki fotoğraf">${ik('ileri')}</button></dialog>`,
});

/* ---------- İLETİŞİM ---------- */
sayfa({
  dosya: 'iletisim.html', yol: 'İletişim', sinif: 'iletisim', son: '',
  baslik: `İletişim ve ölçü formu | ${firma.ad}, Kastamonu`,
  aciklama: `Göktuğ Metal & İnşaat: ${firma.tel.map(t => t.yaz).join(', ')}. Yapının yerini ve yaklaşık ölçüsünü yazın, mesajınız hazır olsun.`,
  govde: `<div class="iki"><section class="kunyelik"><div>${yolIzi('İletişim')}<h1>İşinizi anlatın</h1><p class="iri">Yapının yeri, yaklaşık ölçüsü ve varsa bir fotoğraf ya da çizim, ilk değerlendirme için yeterlidir.</p>
<ul class="yollar">${firma.tel.map(t => `<li>${ik('telefon')}${tel(t)}</li>`).join('')}${firma.eposta ? `<li>${ik('mesaj')}<a href="mailto:${firma.eposta}">${firma.eposta}</a></li>` : ''}<li>${ik('instagram')}<a href="${firma.instagram.url}" rel="noopener">${firma.instagram.yaz}</a></li></ul>
<p class="yer">${firma.adres ? k(firma.adres) : firma.sehir}</p></div></section>
<section class="olcu-form" aria-labelledby="of-b"><h2 id="of-b">Ölçü formu</h2><p>Bildiğiniz kadarını yazın, mesajınız hazırlansın. Göndermek size kalır; bu sayfa yazdıklarınızı kaydetmez.</p>
<form data-tel="${firma.tel[0].no}"${firma.whatsapp ? ` data-wa="${firma.whatsapp}"` : ''}>
<fieldset class="turler"><legend>İş türü</legend><div>${hizmetler.map((h, i) => `<label><input type="radio" name="is" value="${h.id}" data-ad="${k(h.ad)}"${i === 2 ? ' checked' : ''}><span>${h.kisa}</span></label>`).join('')}<label><input type="radio" name="is" value="diger" data-ad="Özel iş"><span>Başka bir iş</span></label></div></fieldset>
<div class="olculer">${hizmetler.map((h, i) => `<div data-is="${h.id}"${i === 2 ? '' : ' hidden'}><div class="plan">${cizim(h.cizim, `${h.ad} ölçü çizimi`)}</div><div class="alanlar3">${h.olculer.map(([id, ad, b]) => `<label>${ad}<span class="birim"><input type="text" inputmode="decimal" autocomplete="off" maxlength="12" data-olcu="${id}" data-ad="${ad}" data-birim="${b}"><i>${b}</i></span></label>`).join('')}</div></div>`).join('')}</div>
<div class="iki-alan"><label>Yapının yeri<input type="text" name="yer" autocomplete="off" maxlength="80" placeholder="İl, ilçe"></label><label>Adınız<input type="text" name="ad" autocomplete="name" maxlength="60"></label></div>
<label>Eklemek istedikleriniz<textarea name="not" rows="4" maxlength="600"></textarea></label>
<div class="sonuc"><h3 id="mj-b">Mesajınız</h3><output aria-live="off" aria-labelledby="mj-b"></output><div class="dugmeler">${firma.whatsapp ? `<a class="dgm" data-wa href="https://wa.me/${firma.whatsapp}" rel="noopener">${ik('mesaj')}WhatsApp ile gönderin</a>` : ''}${firma.eposta ? `<a class="dgm ci" data-eposta href="mailto:${firma.eposta}">${ik('mesaj')}E-posta ile gönderin</a>` : ''}<a class="dgm" data-sms href="sms:${firma.tel[0].no}">${ik('mesaj')}SMS ile gönderin</a><button class="dgm" type="button" data-kopya>${ik('kopya')}<span>Mesajı kopyalayın</span></button><a class="dgm ci" href="${firma.instagram.url}" rel="noopener">${ik('instagram')}Instagram’ı açın</a></div>
<p class="ek">${firma.whatsapp ? 'Fotoğraf ya da çizimi WhatsApp mesajına ekleyebilirsiniz.' : 'Kopyaladığınız mesajı Instagram’dan gönderebilir, fotoğraf ya da çizim ekleyebilirsiniz.'}</p><p class="gizli" role="status" data-durum></p></div>
</form><noscript><p>Mesajın hazırlanması için tarayıcınızda JavaScript açık olmalıdır. Telefonla da ulaşabilirsiniz: ${firma.tel.map(t => t.yaz).join(', ')}.</p></noscript></section></div>`,
});

/* ---------- 404 ---------- */
sayfa({
  dosya: '404.html', baslik: `Sayfa bulunamadı | ${firma.ad}`, aciklama: 'Aradığınız sayfa bulunamadı.', dizin: false, son: '',
  govde: `<section class="acilis yok"><div class="kap"><h1>Sayfa bulunamadı</h1><p class="iri">Adres değişmiş ya da yanlış yazılmış olabilir.</p><div class="dugmeler"><a class="dgm" href="index.html">Ana sayfaya dönün${ik('ok')}</a><a class="dgm ci" href="hizmetler.html">Hizmetler</a></div>${cizim('makas', '', { olcu: false })}</div></section>`,
});

/* ---------- dosyalar ---------- */
yaz('stil.css', css); yaz('site.js', js); yaz('film.js', filmJs);
cpSync(join(kok, 'font'), join(cikti, 'font'), { recursive: true });
for (const d of ['gorsel', 'ikon']) if (existsSync(join(kok, d))) cpSync(join(kok, d), d === 'gorsel' ? join(cikti, 'img') : cikti, { recursive: true });
yaz('favicon.svg', oku('logo/simge.svg').replace(/viewBox="[^"]*"/, 'viewBox="100 28 1092 740"').replace('<defs>', '<rect x="100" y="-148" width="1092" height="1092" fill="#0b1420"/><defs>').replace('viewBox="100 28 1092 740"', 'viewBox="100 -148 1092 1092"'));
yaz('robots.txt', `User-agent: *\nAllow: /\n${adres ? `Sitemap: ${adres}/sitemap.xml\n` : ''}`);
if (adres) yaz('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['index.html', ...menu.map(m => m[0])].map(u => `<url><loc>${adres}/${temiz(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('Site hazır:', cikti, '| yerel görsel:', Object.keys(yerel).length, '| eksik:', Object.keys(gorseller).filter(a => !yerel[a]).length);
