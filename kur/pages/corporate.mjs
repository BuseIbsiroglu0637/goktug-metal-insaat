import { firma, hizmetler, surec } from '../veri.mjs';
import { cizim } from '../cizim.mjs';
import { ik } from '../components/icons.mjs';
import { k, tel } from '../core/helpers.mjs';

// Firma unvanı
const unvan = k(firma.ad).replace('&amp; ', '&amp;&nbsp;');

// Çalışma süreci
function calismaSureci(gorsel, doldur) {
    return `<section class="surec" aria-labelledby="sr-b"><div class="kap"><h2 id="sr-b">Nasıl çalışıyoruz</h2>
<ol>${surec.map(s => `<li><div class="kare">${s.gorsel ? gorsel(s.gorsel, { sizes: doldur(s.gorsel, ['92vw', '69vw', 960], ['min(30vw, 428px)', 'min(22.5vw, 321px)']) }) : cizim('makas', 'Çelik depo ölçü çizimi: boy, en ve saçak yüksekliği')}</div><h3>${s.ad}</h3><p>${s.yazi}</p></li>`).join('')}</ol></div></section>`;
}

// Çalışma alanları
function calismaAlanlari() {
    return `<section class="alanlar" aria-labelledby="al-b"><div class="kap"><h2 id="al-b">Çalışma alanları</h2>
<ul>${hizmetler.map(h => `<li><a href="hizmetler.html#${h.id}">${cizim(h.cizim, '', { olcu: false, oran: 1.25 })}<h3>${h.ad}</h3><p>${h.tek}</p></a></li>`).join('')}</ul></div></section>`;
}

// Şantiye fotoğrafları
function santiyeGalerisi(isFoto, isBul, doldur) {
    const fotograflar = [
        'sundurma',
        'boru-kaynak',
        'giris-sacagi',
        'celik-ev',
        'makas-montaj',
        'iskele',
        'boru-yamac'
    ];

    return `<section class="serit" aria-labelledby="sn-b"><div class="kap bas"><h2 id="sn-b">Şantiyelerimizden</h2><p>Bu fotoğrafların hepsi kendi işlerimizden.</p></div>
<div class="kaydir" tabindex="0" role="group" aria-label="Şantiye fotoğrafları, yana kaydırılır">${fotograflar.map(id => `<figure>${isFoto(id, { sizes: doldur('is/' + id, ['min(78vw, 376px)', 'min(94vw, 452px)']) })}<figcaption>${isBul(id).ad}</figcaption></figure>`).join('')}</div>
<div class="kap"><a class="bag" href="projeler.html">Bütün fotoğraflar${ik('ok')}</a></div></section>`;
}

// Kurumsal sayfa
export function corporatePage({
    gorsel,
    doldur,
    yolIzi,
    isFoto,
    isBul,
    birlesimBolum
}) {
    const surecBolum = calismaSureci(gorsel, doldur);

    return {
        dosya: 'kurumsal.html',

        yol: 'Kurumsal',

        baslik: `Kurumsal | ${firma.ad}, Kastamonu`,

        aciklama: 'Göktuğ Metal & İnşaat, Kastamonu: çelik yapı imalatı, kaynak ve montaj. Çalışma alanları, iletişim bilgileri ve şantiyelerden fotoğraflar.',

        govde: `<section class="kapak">${gorsel('kurumsal', { oncelik: true, dikey: true })}<div class="kap">${yolIzi('Kurumsal')}<h1>${unvan} hakkında</h1></div></section>
<section class="firma"><div class="kap">
<div class="soz"><p class="iri">İmalat, kaynak ve montajda 20 yılı aşkın tecrübe.</p>
<p>İskele, rıhtım ve kıyı yapılarının çelik işlerini, çelik ev ve çok katlı yapı karkaslarını, çelik çatıları ve sundurmaları yapıyoruz. Büyük çaplı çelik boruların yerleştirilmesi ve ek kaynağı, yangın merdiveni ve ölçüye göre özel imalat da yaptığımız işler arasında.</p></div>
<dl class="kunye"><div><dt>Firma</dt><dd>${k(firma.ad)}</dd></div><div><dt>Yer</dt><dd>${firma.adres ? k(firma.adres) : firma.sehir}</dd></div><div><dt>Faaliyet alanı</dt><dd>Çelik yapı imalatı, kaynak ve montaj</dd></div><div><dt>Tecrübe</dt><dd>20 yılı aşkın</dd></div><div><dt>Telefon</dt><dd>${firma.tel.map(t => tel(t)).join('<br>')}</dd></div><div><dt>Instagram</dt><dd><a href="${firma.instagram.url}" rel="noopener">${firma.instagram.yaz}</a></dd></div></dl>
</div></section>
${surecBolum}
${birlesimBolum}
${calismaAlanlari()}
${santiyeGalerisi(isFoto, isBul, doldur)}`,
    };
}