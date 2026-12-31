export function createMetadata({
    firma,
    adres,
    temiz,
    k
}) {
    function renderMetadata({
        dosya,
        baslik,
        aciklama,
        dizin = true
    }) {
        const url = adres
            ? `${adres}/${temiz(dosya)}`
            : '';

        return `<title>${k(baslik)}</title>
<meta name="description" content="${k(aciklama)}">
<meta name="robots" content="${dizin ? 'max-image-preview:large' : 'noindex'}">
${url && dizin ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${adres}/paylas.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="${k(firma.ad)}">
<meta property="og:title" content="${k(baslik)}">
<meta property="og:description" content="${k(aciklama)}">
<meta name="theme-color" content="#0b1420">`;
    }

    return {
        renderMetadata
    };
}
