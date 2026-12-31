export function createSitemap({
    adres,
    temiz,
    menu
}) {
    function getPages() {
        return [
            'index.html',
            ...menu.map(m => m[0])
        ];
    }

    function getUrls() {
        if (!adres) return [];

        return getPages().map(
            u => `${adres}/${temiz(u)}`
        );
    }

    function renderSitemap() {
        if (!adres) return null;

        const urls = getUrls()
            .map(u => `<url><loc>${u}</loc></url>`)
            .join('\n');

        return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    }

    return {
        getPages,
        getUrls,
        renderSitemap
    };
}
