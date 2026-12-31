
import { gorseller } from '../../veri.mjs';
import { k } from '../helpers.mjs';

// Uzak görsel adresi üretimi
const uzakAdres = (g, w, h, kenar) =>
    g.uzak.includes('images.pexels.com')
        ? `${g.uzak}?auto=compress&amp;cs=tinysrgb${h ? `&amp;fit=crop${kenar ? `&amp;crop=${kenar}` : ''}&amp;h=${h}` : ''}&amp;w=${w}`
        : g.uzak.replace(/width=\d+/, `width=${w}`);

// Görsel HTML üretim motoru
export function createMediaRenderer(yerel) {

    return function gorsel(ad, {
        sizes = '100vw',
        sinif = '',
        oncelik = false,
        dikey = false,
        alt
    } = {}) {

        const g = gorseller[ad];

        if (!g) {
            throw new Error('Görsel yok: ' + ad);
        }

        const m = yerel[ad];
        const a = k(alt ?? g.alt);

        const yukle = oncelik
            ? 'fetchpriority="high"'
            : 'loading="lazy"';

        const ort = `${sinif ? `class="${sinif}" ` : ''}alt="${a}" ${yukle} decoding="async" style="object-position:${g.odak}"`;

        const dik = '(max-aspect-ratio: 4/5)';

        if (m) {
            const set = (l, u, on = '') =>
                l.map(w => `img/${ad}${on}-${w}.${u} ${w}w`).join(', ');

            const son = m.w.at(-1);
            const orta = m.w.find(w => w >= 1280) ?? son;

            return `<picture>${dikey && m.d ? `<source media="${dik}" type="image/avif" srcset="${set(m.d, 'avif', '-d')}" sizes="100vw"><source media="${dik}" type="image/webp" srcset="${set(m.d, 'webp', '-d')}" sizes="100vw">` : ''}<source type="image/avif" srcset="${set(m.w, 'avif')}" sizes="${sizes}"><img src="img/${ad}-${orta}.webp" srcset="${set(m.w, 'webp')}" sizes="${sizes}" width="${m.en}" height="${m.boy}" ${ort}></picture>`;
        }

        const wler = [640, 960, 1280, 1920, 2560]
            .filter(w => w <= g.en);

        const pex = g.uzak.includes('images.pexels.com');

        return `<picture>${dikey && pex ? `<source media="${dik}" srcset="${uzakAdres(g, ...(g.dik ?? [1200, 1200]))}">` : ''}<img src="${uzakAdres(g, 1280)}" srcset="${wler.map(w => `${uzakAdres(g, w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${g.en}" height="${g.boy}" ${ort}></picture>`;
    };
}
