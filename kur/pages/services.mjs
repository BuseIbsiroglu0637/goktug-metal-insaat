import { firma, hizmetler } from '../veri.mjs';
import { cizim } from '../cizim.mjs';
import { ik } from '../components/icons.mjs';

// Hizmetler sayfası
export function servicesPage({
    yolIzi,
    gorsel,
    doldur,
    isFoto,
    isBul
}) {
    return {
        dosya: 'hizmetler.html',

        yol: 'Hizmetler',

        baslik: `Çelik çatı, çelik ev, sundurma | ${firma.ad}, Kastamonu`,

        aciklama: `Kastamonu’daki ${firma.ad}: çelik çatı, çelik konstrüksiyon ev, sundurma, yangın merdiveni, boru hattı, iskele ve rıhtım işleri. Her hizmetin ölçüleri çizim üzerinde.`,

        govde: `<section class="acilis"><div class="kap">${yolIzi('Hizmetler')}<h1>Çelik konstrüksiyon hizmetleri</h1><p class="iri">Kastamonu’da çelik çatı, sundurma, ev karkası, boru hattı ve liman işleri yapıyoruz. Listede olmayan metal ve çelik işleri için de ölçü ya da fotoğraf göndermeniz yeterli.</p>
<nav class="dizin" aria-label="Hizmet listesi"><ul>${hizmetler.map(h => `<li><a href="#${h.id}">${cizim(h.cizim, '', { olcu: false, oran: 1.25 })}<span>${h.kisa}</span></a></li>`).join('')}</ul></nav></div></section>
${hizmetler.map((h, i) => `<section class="hz" id="${h.id}" aria-labelledby="${h.id}-b"><div class="gor">${gorsel('buyuk-' + h.id, { dikey: true, sizes: doldur('buyuk-' + h.id, ['100vw', 'clamp(438px, 78vh, 766px)']) })}<div class="kap"><h2 id="${h.id}-b">${h.ad}</h2></div></div>
<div class="kap ic"><div class="soz"><p class="iri">${h.yazi}</p><h3>Göndereceğiniz ölçüler</h3><ul class="gerek">${h.olculer.map(([, ad, b]) => `<li>${ad}${b ? ` <span>${b}</span>` : ''}</li>`).join('')}</ul>
<a class="dgm" href="iletisim.html?is=${h.id}#of-b">Ölçü gönderin${ik('ok')}</a></div>
<figure class="plan">${cizim(h.cizim, `${h.ad} için ölçü çizimi: ${h.olculer.map(o => o[1].toLocaleLowerCase('tr')).join(', ')}`)}</figure>
<div class="ornek"><h3>Yaptığımız işlerden</h3><div>${h.is.map((id, i) => `<figure>${isFoto(id, { sizes: h.is.length % 2 && !i ? doldur('is/' + id, ['92vw', '55vw', 960], ['min(43vw, 588px)', 'min(26vw, 353px)']) : doldur('is/' + id, ['45vw', '34vw', 960], ['min(21vw, 286px)', 'min(16vw, 215px)']) })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div></div></div></section>`).join('\n')}`,
    };
}