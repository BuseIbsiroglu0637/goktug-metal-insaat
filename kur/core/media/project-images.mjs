
import { isler } from '../../veri.mjs';
import { k } from '../helpers.mjs';

export function createProjectImages(yerel) {

    // Kimliğine göre proje kaydını bulur
    const isBul = id => isler.find(i => i.id === id);

    // Proje fotoğrafının HTML çıktısını üretir
    function isFoto(id, {
        sizes = '(max-width: 640px) 100vw, 33vw',
        oncelik = false
    } = {}) {

        const i = isBul(id);
        const m = yerel['is/' + id];

        const set = u => m.w
            .map(w => `img/is/${id}-${w}.${u} ${w}w`)
            .join(', ');

        return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="img/is/${id}-${m.w.at(-1)}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${i.en}" height="${i.boy}" alt="${k(i.ad)}" ${oncelik ? 'fetchpriority="high" ' : 'loading="lazy" '}decoding="async" style="object-position:${i.odak}"></picture>`;
    }

    return {
        isBul,
        isFoto
    };
}
