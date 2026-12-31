import { firma } from '../veri.mjs';
import { ik } from '../components/icons.mjs';

// Ana sayfa
export function homePage({
    filmBas,
    filmGovde,
    cagri,
    pano,
    isFoto,
    isBul,
    doldur
}) {
    return {
        dosya: 'index.html',

        sinif: 'ana',

        bas: filmBas,

        son: cagri('Ölçünüzü gönderin'),

        baslik: `Çelik konstrüksiyon, Kastamonu | ${firma.ad}`,

        aciklama: `${firma.ad}, Kastamonu: liman, konut, çelik çatı, sundurma, boru hattı ve yangın merdiveni. İmalat, kaynak ve montajda 20 yılı aşkın tecrübe.`,

        govde: `${filmGovde}
<section class="tanit"><div class="kap">
<div class="soz"><p class="iri">Kastamonu’da çelik yapı imalatı, kaynak ve montaj yapıyoruz. <span>Yerinde ölçü alıyor, parçaları atölyede hazırlıyor, sahada kuruyoruz.</span></p><a class="bag" href="kurumsal.html">Hakkımızda${ik('ok')}</a></div>
<figure>${isFoto('celik-ev', { sizes: '(max-width: 960px) 90vw, min(37vw, 532px)' })}<figcaption>Kendi şantiyemizden: çelik konstrüksiyon ev</figcaption></figure>
</div></section>
<section class="hizmet" aria-labelledby="hz-b"><div class="kap bas"><h2 id="hz-b">Hizmetler</h2><p>Listede olmayan metal ve çelik işleri için de ölçü ya da fotoğraf göndermeniz yeterli.</p></div>
${pano}</section>
<section class="isler" aria-labelledby="is-b"><div class="kap"><div class="bas"><h2 id="is-b">Yapılan işler</h2><p>Kendi şantiyelerimizden fotoğraflar. Yenilerini Instagram’da paylaşıyoruz.</p></div>
<div class="duvar">${['makas-montaj', 'kazik-kaynagi', 'iskele', 'giris-sacagi', 'boru-yamac'].map((id, i) => `<figure>${isFoto(id, { sizes: i ? doldur('is/' + id, ['45vw', '45vw', 960], ['min(24vw, 322px)', 'min(24vw, 322px)']) : '(max-width: 960px) 90vw, min(50vw, 692px)' })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div>
<a class="bag" href="projeler.html">Bütün fotoğraflar${ik('ok')}</a></div></section>`,
    };
}