
import { ik } from './icons.mjs';
import { firma } from '../veri.mjs';

// Ortak iletişim çağrısı bileşeni
export function createCta({
    gorsel,
    doldur,
    tel
}) {
    return (baslik = 'Sıradaki yapı sizinki olsun') => `<section class="cagri" aria-labelledby="cagri-b">${gorsel('film-sundurma', { alt: '', sizes: doldur('film-sundurma', ['100vw', '700px']), dikey: true })}<div class="kap">
<h2 id="cagri-b">${baslik}</h2>
<p>Yapının yeri, yaklaşık ölçüsü ve varsa bir fotoğraf ya da çizim, ilk değerlendirme için yeterlidir.</p>
<div class="dugmeler"><a class="dgm" href="iletisim.html">İşinizi anlatın${ik('ok')}</a><span class="teller">${firma.tel.map(t => tel(t)).join('')}</span></div>
</div></section>`;
}
