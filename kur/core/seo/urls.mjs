export function createUrls(hamAdres, uzanti) {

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

    return {
        adres,
        temiz,
        bagla
    };
}