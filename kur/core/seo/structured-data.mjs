export function createStructuredData({
    firma,
    hizmetler,
    adres,
    temiz
}) {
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

    function createGraph(dosya, yol) {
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

        return graf;
    }

    function renderJsonLd(dosya, yol) {
        return JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': createGraph(dosya, yol)
        }).replace(/</g, '\\u003c');
    }

    return {
        createGraph,
        renderJsonLd
    };
}
