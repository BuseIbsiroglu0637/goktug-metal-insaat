export function createRobots({ adres }) {

    function getSitemapUrl() {
        return adres
            ? `${adres}/sitemap.xml`
            : null;
    }

    function renderRobots() {
        const sitemapUrl = getSitemapUrl();

        return `User-agent: *\nAllow: /\n${sitemapUrl ? `Sitemap: ${sitemapUrl}\n` : ''}`;
    }

    return {
        getSitemapUrl,
        renderRobots
    };
}
