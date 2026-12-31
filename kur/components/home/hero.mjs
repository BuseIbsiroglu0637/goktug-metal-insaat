
import { ik } from '../icons.mjs';

// Ana sayfa Hero ve animasyonlu giriş bölümü
export function hero({
    surumFilm,
    surumKare,
    yerel,
    kareler,
    gorsel,
    film
}) {

    /* Sayfa boyanmadan önce karar verilir:
       canlı film mi, fotoğraflı düz düzen mi.
       film.js açılamazsa sınıf geri alınır. */

    const filmBas = `
<script>{const k=document.documentElement;matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 421px)').matches&&!(navigator.connection&&navigator.connection.saveData)&&'WebGL2RenderingContext'in window&&CSS.supports('height','1lvh')&&k.classList.add('canli');addEventListener('load',()=>{document.querySelector('.film')._durum||k.classList.remove('canli')})}</script>
<script src="film.js?v=${surumFilm}" type="module"></script>`;

    const boylar = yerel['film-acilis'];

    const filmGovde = `<section class="film" aria-labelledby="baslik" data-kare="${kareler.join(' ')}" data-surum="${surumKare}" data-ilk="film-acilis" data-genis="${boylar.w.join(' ')}" data-telefon="${boylar.d.join(' ')}">
<div class="perde">
<div class="ilk"><div class="gorus">${gorsel('film-acilis', { sizes: 'max(100vw, min(178vh, 127vw))', oncelik: true, dikey: true })}<canvas class="tuval" aria-hidden="true"></canvas></div>
<div class="kap"><div class="giris yuz acik"><h1 id="baslik">Liman, konut, çatı ve sundurma için çelik yapı</h1>
<p class="giris-yazi">İmalat, kaynak ve montajda 20 yılı aşkın tecrübe. Kastamonu.</p>
<div class="dugmeler"><a class="dgm" href="iletisim.html">İşinizi anlatın${ik('ok')}</a><a class="dgm ci" href="projeler.html">Yapılan işler</a></div></div></div></div>
<div class="kap on"><div class="ray"><nav aria-label="Filmdeki yapılar"><ol>${film.map(f => `<li><a href="#${f.id}"><i></i><span>${f.ad}</span></a></li>`).join('')}</ol></nav><button class="dur durdu" type="button" aria-label="Akışı oynat">${ik('dur')}</button></div>
<ol class="asamalar">${film.map((f, i) => `<li class="yuz" data-gorsel="film-${f.id}">${gorsel('film-' + f.id, { sizes: i === film.length - 1 ? '(max-width: 1420px) 92vw, 1340px' : '(max-width: 560px) 92vw, 660px' })}<h2>${f.baslik ?? f.ad}</h2>${f.yazi ? `<p>${f.yazi}</p>` : `<div class="dugmeler"><a class="dgm" href="iletisim.html">İşinizi anlatın${ik('ok')}</a></div>`}</li>`).join('')}</ol>
<p class="ipucu" aria-hidden="true">Kurulumu izlemek için kaydırın${ik('ok')}</p></div>
</div>
${film.map((f, i) => `<span class="durak" id="${f.id}" style="--k:${i + 1}"></span>`).join('')}
</section>`;

    return {
        filmBas,
        filmGovde
    };
}
