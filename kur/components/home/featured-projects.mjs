
import { ik } from '../icons.mjs';

// Ana sayfada öne çıkan projeler
export function featuredProjects({
    isFoto,
    isBul,
    doldur
}) {
    return `<section class="isler" aria-labelledby="is-b"><div class="kap"><div class="bas"><h2 id="is-b">Yapılan işler</h2><p>Kendi şantiyelerimizden fotoğraflar. Yenilerini Instagram’da paylaşıyoruz.</p></div>
<div class="duvar">${['makas-montaj', 'kazik-kaynagi', 'iskele', 'giris-sacagi', 'boru-yamac'].map((id, i) => `<figure>${isFoto(id, { sizes: i ? doldur('is/' + id, ['45vw', '45vw', 960], ['min(24vw, 322px)', 'min(24vw, 322px)']) : '(max-width: 960px) 90vw, min(50vw, 692px)' })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div>
<a class="bag" href="projeler.html">Bütün fotoğraflar${ik('ok')}</a></div></section>`;
}
