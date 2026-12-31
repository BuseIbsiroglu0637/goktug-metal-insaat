import { cizim } from '../cizim.mjs';
import { firma } from '../veri.mjs';

export function notFoundPage(ik) {
    return {
        dosya: '404.html',
        baslik: `Sayfa bulunamadı | ${firma.ad}`,
        aciklama: 'Aradığınız sayfa bulunamadı.',
        dizin: false,
        son: '',
        govde: `<section class="acilis yok"><div class="kap"><h1>Sayfa bulunamadı</h1><p class="iri">Adres değişmiş ya da yanlış yazılmış olabilir.</p><div class="dugmeler"><a class="dgm" href="index.html">Ana sayfaya dönün${ik('ok')}</a><a class="dgm ci" href="hizmetler.html">Hizmetler</a></div>${cizim('makas', '', { olcu: false })}</div></section>`
    };
}