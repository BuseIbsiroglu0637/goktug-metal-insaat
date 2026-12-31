
/* Siteyi üretir: node kur/kur.mjs → site/ */

import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import {
    firma,
    menu,
    film,
    hizmetler,
    surec,
    isler,
    turler,
    gorseller,
    adres as hamAdres,
    uzanti
} from './veri.mjs';

import { cizim } from './cizim.mjs';

import { ik } from './components/icons.mjs';
import { k, tel } from './core/helpers.mjs';

import { ust } from './components/header.mjs';
import { alt } from './components/footer.mjs';
import { createCta } from './components/cta.mjs';

import { notFoundPage } from './pages/not-found.mjs';
import { contactPage } from './pages/contact.mjs';
import { projectsPage } from './pages/projects.mjs';
import { corporatePage } from './pages/corporate.mjs';
import { servicesPage } from './pages/services.mjs';
import { homePage } from './pages/home.mjs';

import { hero } from './components/home/hero.mjs';
import { serviceCards } from './components/home/service-cards.mjs';

import { loadMediaRegistry } from './core/media/registry.mjs';
import { createResponsive } from './core/media/responsive.mjs';
import { createMediaRenderer } from './core/media/renderer.mjs';
import { createProjectImages } from './core/media/project-images.mjs';
import { validateMediaRegistry } from './core/media/validator.mjs';


/* ---------- temel dosya işlemleri ---------- */

const kok = dirname(fileURLToPath(import.meta.url));
const cikti = join(kok, '..', 'site');

const oku = d => readFileSync(join(kok, d), 'utf8');

const yaz = (d, s) => {
    const y = join(cikti, d);

    mkdirSync(dirname(y), {
        recursive: true
    });

    writeFileSync(y, s);
};


/* ---------- yayın adresi ---------- */

/*
Yayın adresi belliyse:
Ana sayfa bağlantısı ./ olur.
Uzantı barındırmaya uyar.
404 sayfası her derinlikte çalışsın diye kök yol kullanır.
*/

const adres = hamAdres.trim().replace(/\/+$/, '');

const temiz = d =>
    d === 'index.html'
        ? ''
        : d.replace(/\.html$/, uzanti);

const bagla = (s, dosya) => {

    if (!adres) return s;

    s = s.replace(
        /href="([a-z]+\.html)(?=["?#])/g,
        (_, d) => `href="${temiz(d) || './'}`
    );

    return dosya !== '404.html'
        ? s
        : s.replace(
            /(href|src)="(?!https?:|tel:|sms:|mailto:|#)(?:\.\/)?/g,
            `$1="${new URL(adres + '/').pathname}`
        );
};

const ozet = s =>
    createHash('sha256')
        .update(s)
        .digest('hex')
        .slice(0, 8);


/* ---------- kaynak dosyalar ---------- */

const css = oku('stil.css');
const js = oku('site.js');
const filmJs = oku('film.js');


/* ---------- görsel kayıt sistemi ---------- */

const yerel = loadMediaRegistry(kok);


/* ---------- görsel bütünlük denetimi ---------- */

const mediaValidation = validateMediaRegistry(kok, yerel);

if (!mediaValidation.valid) {
    throw new Error(
        'Görsel bütünlük denetimi başarısız:\n' +
        mediaValidation.errors.join('\n')
    );
}

console.log(
    `Görsel denetimi PASS: ${mediaValidation.totalRecords} kayıt, ` +
    `${mediaValidation.checkedFiles} dosya`
);


/* ---------- dosya sürümleri ---------- */

const surumCss = ozet(css);
const surumJs = ozet(js);
const surumFilm = ozet(filmJs);


/* ---------- film dosyaları ---------- */

/*
Geniş ve telefon için beşer aralık.
Kare sayısı her dosyanın başında yazar.
(araclar/film-paket.py)
*/

const filmDosya = t =>
    [0, 1, 2, 3, 4].map(i =>
        readFileSync(
            join(kok, 'gorsel', 'film', `${t}-${i}.bin`)
        )
    );

const genisFilm = filmDosya('genis');
const telefonFilm = filmDosya('telefon');

const kareler = genisFilm.map(b => b.readUInt16LE(8));

const surumKare = ozet(
    Buffer.concat([
        ...genisFilm,
        ...telefonFilm
    ])
);

if (
    telefonFilm.some(
        (b, i) => b.readUInt16LE(8) !== kareler[i]
    )
) {
    throw new Error(
        'Geniş ve telefon filmlerinin kare sayıları farklı'
    );
}


/* ---------- görseller ---------- */

const doldur = createResponsive(yerel);

const gorsel = createMediaRenderer(yerel);

const { isBul, isFoto } = createProjectImages(yerel);


/* ---------- ortak bölümler ---------- */

const cagri = createCta({
    gorsel,
    doldur,
    tel
});


/* ---------- işletme yapılandırılmış verisi ---------- */

const isletme = {
    '@type': 'HomeAndConstructionBusiness',

    '@id': (adres || '') + '/#firma',

    name: firma.ad,

    description:
        'Liman, konut, çatı ve sundurma için çelik yapı imalatı, kaynak ve montaj.',

    telephone: firma.tel.map(t => t.no),

    address: {
        '@type': 'PostalAddress',

        addressLocality: firma.sehir,
        addressRegion: firma.sehir,
        addressCountry: 'TR',

        ...(firma.adres
            ? { streetAddress: firma.adres }
            : {})
    },

    sameAs: [
        firma.instagram.url
    ],

    ...(firma.eposta
        ? { email: firma.eposta }
        : {}),

    ...(adres
        ? {
            url: adres + '/',
            logo: adres + '/ikon-512.png',
            image: adres + '/paylas.jpg'
        }
        : {}),

    hasOfferCatalog: {
        '@type': 'OfferCatalog',

        name: 'Hizmetler',

        itemListElement: hizmetler.map(h => ({
            '@type': 'Offer',

            itemOffered: {
                '@type': 'Service',
                name: h.ad,
                description: h.yazi
            }
        }))
    }
};


/* ---------- sayfa üretim motoru ---------- */

function sayfa({
    dosya,
    baslik,
    aciklama,
    govde,
    sinif = '',
    yol,
    dizin = true,
    son = cagri(),
    bas = ''
}) {

    const url = adres
        ? `${adres}/${temiz(dosya)}`
        : '';

    const graf = [isletme];

    if (adres && dosya === 'index.html') {
        graf.push({
            '@type': 'WebSite',
            '@id': adres + '/#site',
            name: firma.ad,
            url: adres + '/'
        });
    }

    if (yol) {
        graf.push({
            '@type': 'BreadcrumbList',

            itemListElement: [
                ['index.html', 'Ana sayfa'],
                [dosya, yol]
            ].map(([h, a], i) => ({
                '@type': 'ListItem',

                position: i + 1,

                name: a,

                ...(adres
                    ? { item: `${adres}/${temiz(h)}` }
                    : {})
            }))
        });
    }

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


/* ---------- sayfa yolu ---------- */

const yolIzi = ad =>
    `<nav class="yol" aria-label="Sayfa yolu"><ol><li><a href="index.html">Ana sayfa</a></li><li aria-current="page">${ad}</li></ol></nav>`;


/* ---------- ANA SAYFA ---------- */

/*
Sayfa boyanmadan önce karar verilir:
Canlı film mi, fotoğraflı düz düzen mi.
film.js açılamazsa sınıf geri alınır.
*/

const { filmBas, filmGovde } = hero({
    surumFilm,
    surumKare,
    yerel,
    kareler,
    gorsel,
    film
});

const pano = serviceCards({
    hizmetler,
    gorsel,
    doldur
});

const birlesimBolum = `<section class="dugum" aria-labelledby="dugum-b">
<div class="kap"><div class="soz"><h2 id="dugum-b">Bulonlu kolon ve kiriş birleşimi</h2>
<p>Kiriş, alın levhasıyla kolona bulonlanır. Levha kalınlığı, bulon çapı ve kaynak boyu projedeki hesaba göre belirlenir.</p></div>
${cizim('birlesim', 'Kolona alın levhası ve bulonlarla bağlanan kiriş; kaynak ve berkitme levhaları işaretli')}</div></section>`;

sayfa(homePage({
    filmBas,
    filmGovde,
    cagri,
    pano,
    isFoto,
    isBul,
    doldur
}));


/* ---------- KURUMSAL ---------- */

sayfa(corporatePage({
    gorsel,
    doldur,
    yolIzi,
    isFoto,
    isBul,
    birlesimBolum
}));


/* ---------- HİZMETLER ---------- */

sayfa(servicesPage({
    yolIzi,
    gorsel,
    doldur,
    isFoto,
    isBul
}));


/* ---------- YAPILAN İŞLER ---------- */

sayfa(projectsPage(
    yolIzi,
    isFoto,
    yerel
));


/* ---------- İLETİŞİM ---------- */

sayfa(contactPage(yolIzi));


/* ---------- 404 ---------- */

sayfa(notFoundPage(ik));


/* ---------- dosyalar ---------- */

yaz('stil.css', css);
yaz('site.js', js);
yaz('film.js', filmJs);

cpSync(
    join(kok, 'font'),
    join(cikti, 'font'),
    { recursive: true }
);

for (const d of ['gorsel', 'ikon']) {

    if (existsSync(join(kok, d))) {

        cpSync(
            join(kok, d),

            d === 'gorsel'
                ? join(cikti, 'img')
                : cikti,

            { recursive: true }
        );
    }
}


/* ---------- favicon ---------- */

yaz(
    'favicon.svg',

    oku('logo/simge.svg')
        .replace(
            /viewBox="[^"]*"/,
            'viewBox="100 28 1092 740"'
        )
        .replace(
            '<defs>',
            '<rect x="100" y="-148" width="1092" height="1092" fill="#0b1420"/><defs>'
        )
        .replace(
            'viewBox="100 28 1092 740"',
            'viewBox="100 -148 1092 1092"'
        )
);


/* ---------- robots.txt ---------- */

yaz(
    'robots.txt',
    `User-agent: *\nAllow: /\n${adres ? `Sitemap: ${adres}/sitemap.xml\n` : ''}`
);


/* ---------- sitemap.xml ---------- */

if (adres) {

    yaz(
        'sitemap.xml',

        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['index.html', ...menu.map(m => m[0])].map(u => `<url><loc>${adres}/${temiz(u)}</loc></url>`).join('\n')}\n</urlset>\n`
    );
}


/* ---------- derleme raporu ---------- */

console.log(
    'Site hazır:',
    cikti,
    '| yerel görsel:',
    Object.keys(yerel).length,
    '| eksik:',
    Object.keys(gorseller)
        .filter(a => !yerel[a])
        .length
);
