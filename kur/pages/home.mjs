
import { firma } from '../veri.mjs';
import { ik } from '../components/icons.mjs';
import { featuredProjects } from '../components/home/featured-projects.mjs';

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
${featuredProjects({
    isFoto,
    isBul,
    doldur
})}`,
    };
}
