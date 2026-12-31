import { firma, isler, turler } from '../veri.mjs';
import { ik } from '../components/icons.mjs';

// Proje kategori filtreleri
function kategoriFiltreleri() {
    return turler.map(([id, ad], i) =>
        `<button type="button" data-tur="${id}" aria-pressed="${!i}">${ad}</button>`
    ).join('');
}

// Proje fotoğrafları
function projeFotograflari(isFoto, yerel) {
    return isler.map((x, i) => {
        const genislik = yerel['is/' + x.id]?.w.at(-1);

        const fotograf = isFoto(x.id, {
            sizes: '(max-width: 640px) 90vw, (max-width: 960px) 45vw, min(30vw, 432px)',
            oncelik: !i
        });

        return `<li data-tur="${x.tur}"><figure><a href="img/is/${x.id}-${genislik}.webp" data-buyut data-en="${x.en}" data-boy="${x.boy}">${fotograf}</a><figcaption>${x.ad}</figcaption></figure></li>`;
    }).join('');
}

// Fotoğraf büyütme penceresi
function fotografPenceresi() {
    return `<dialog class="isik" aria-label="Fotoğraf"><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><button type="button" class="kapat" aria-label="Kapat">${ik('kapat')}</button><button type="button" class="geri" aria-label="Önceki fotoğraf">${ik('geri')}</button><button type="button" class="ileri" aria-label="Sonraki fotoğraf">${ik('ileri')}</button></dialog>`;
}

// Yapılan işler sayfası
export function projectsPage(yolIzi, isFoto, yerel) {
    return {
        dosya: 'projeler.html',

        yol: 'Yapılan işler',

        baslik: `Yapılan işler, şantiye fotoğrafları | ${firma.ad}`,

        aciklama: 'Deniz üstünde kazık kaynağı, çelik ev karkası, makas montajı, boru hattı ve yangın merdiveni: Göktuğ Metal & İnşaat şantiyelerinden gerçek fotoğraflar.',

        govde: `<section class="acilis sade"><div class="kap">${yolIzi('Yapılan işler')}<h1>Yapılan işler</h1><p class="iri">Kendi şantiyelerimizden fotoğraflar. Yenilerini <a href="${firma.instagram.url}" rel="noopener">Instagram hesabımızda</a> paylaşıyoruz.</p>
<div class="suz" role="group" aria-label="İş türüne göre göster" hidden>${kategoriFiltreleri()}</div>
<p class="gizli" role="status" data-durum></p></div></section>
<section class="galeri" aria-label="Fotoğraflar"><div class="kap"><ul>${projeFotograflari(isFoto, yerel)}</ul></div></section>
${fotografPenceresi()}`
    };
}