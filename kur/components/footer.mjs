import { firma, menu, hizmetler } from '../veri.mjs';
import { k, tel } from '../core/helpers.mjs';
import { tamLogo } from './logo.mjs';

export const alt = `<footer class="alt"><div class="kap">
<div class="alt-ust"><a class="lg" href="index.html" aria-label="${k(firma.ad)}, ana sayfa">${tamLogo.replace('role="img"', 'aria-hidden="true"')}</a>
<nav aria-label="Sayfalar"><h2>Sayfalar</h2><ul>${menu.map(([h, a]) => `<li><a href="${h}">${a}</a></li>`).join('')}</ul></nav>
<nav aria-label="Hizmetler"><h2>Hizmetler</h2><ul>${hizmetler.map(h => `<li><a href="hizmetler.html#${h.id}">${h.ad}</a></li>`).join('')}</ul></nav>
<div><h2>İletişim</h2><ul>${firma.tel.map(t => `<li>${tel(t)}</li>`).join('')}${firma.eposta ? `<li><a href="mailto:${firma.eposta}">${firma.eposta}</a></li>` : ''}<li><a href="${firma.instagram.url}" rel="noopener">Instagram ${firma.instagram.yaz}</a></li><li>${firma.adres ? k(firma.adres) : firma.sehir}</li></ul></div></div>
<div class="alt-son"><p>© ${firma.yil} ${k(firma.ad)}</p><p>Giriş filmi bilgisayar canlandırmasıdır. Kendi şantiyelerimizden olduğu belirtilen fotoğraflar dışındaki görseller temsilidir.</p></div>
</div></footer>`;