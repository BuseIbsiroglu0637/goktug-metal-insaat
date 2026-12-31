import { firma, menu } from '../veri.mjs';
import { k, tel } from '../core/helpers.mjs';
import { ik } from './icons.mjs';
import { simgeLogo } from './logo.mjs';

export const ust = aktif => `<header class="ust"><div class="kap">
<a class="marka" href="index.html" aria-label="${k(firma.ad)}, ana sayfa">${simgeLogo()}<span aria-hidden="true">GÖKTUĞ<small>METAL &amp; İNŞAAT</small></span></a>
<button class="menu-ac" type="button" aria-expanded="false" aria-controls="menu"><span class="yz">Menü</span><i aria-hidden="true"></i></button>
<nav id="menu" aria-label="Ana menü"><ul>${menu.map(([h, a]) => `<li><a href="${h}"${h === aktif ? ' aria-current="page"' : ''}>${a}</a></li>`).join('')}</ul><p class="menu-tel"><span>Telefonla arayın</span>${firma.tel.map(t => tel(t)).join('')}</p></nav>
<a class="dgm ara" href="tel:${firma.tel[0].no}" aria-label="Telefonla arayın: ${firma.tel[0].yaz}">${ik('telefon')}<span>${firma.tel[0].yaz}</span></a>
</div></header>`;