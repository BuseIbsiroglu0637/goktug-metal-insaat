import { firma, hizmetler } from '../veri.mjs';
import { cizim } from '../cizim.mjs';
import { ik } from '../components/icons.mjs';
import { k, tel } from '../core/helpers.mjs';

// İletişim ve ölçü formu sayfası
export const contactPage = yolIzi => ({
    dosya: 'iletisim.html',
    yol: 'İletişim',
    sinif: 'iletisim',
    son: '',

    baslik: `İletişim ve ölçü formu | ${firma.ad}, Kastamonu`,

    aciklama: `Göktuğ Metal & İnşaat: ${firma.tel.map(t => t.yaz).join(', ')}. Yapının yerini ve yaklaşık ölçüsünü yazın, mesajınız hazır olsun.`,

    govde: `<div class="iki"><section class="kunyelik"><div>${yolIzi('İletişim')}<h1>İşinizi anlatın</h1><p class="iri">Yapının yeri, yaklaşık ölçüsü ve varsa bir fotoğraf ya da çizim, ilk değerlendirme için yeterlidir.</p>
<ul class="yollar">${firma.tel.map(t => `<li>${ik('telefon')}${tel(t)}</li>`).join('')}${firma.eposta ? `<li>${ik('mesaj')}<a href="mailto:${firma.eposta}">${firma.eposta}</a></li>` : ''}<li>${ik('instagram')}<a href="${firma.instagram.url}" rel="noopener">${firma.instagram.yaz}</a></li></ul>
<p class="yer">${firma.adres ? k(firma.adres) : firma.sehir}</p></div></section>
<section class="olcu-form" aria-labelledby="of-b"><h2 id="of-b">Ölçü formu</h2><p>Bildiğiniz kadarını yazın, mesajınız hazırlansın. Göndermek size kalır; bu sayfa yazdıklarınızı kaydetmez.</p>
<form data-tel="${firma.tel[0].no}"${firma.whatsapp ? ` data-wa="${firma.whatsapp}"` : ''}>
<fieldset class="turler"><legend>İş türü</legend><div>${hizmetler.map((h, i) => `<label><input type="radio" name="is" value="${h.id}" data-ad="${k(h.ad)}"${i === 2 ? ' checked' : ''}><span>${h.kisa}</span></label>`).join('')}<label><input type="radio" name="is" value="diger" data-ad="Özel iş"><span>Başka bir iş</span></label></div></fieldset>
<div class="olculer">${hizmetler.map((h, i) => `<div data-is="${h.id}"${i === 2 ? '' : ' hidden'}><div class="plan">${cizim(h.cizim, `${h.ad} ölçü çizimi`)}</div><div class="alanlar3">${h.olculer.map(([id, ad, b]) => `<label>${ad}<span class="birim"><input type="text" inputmode="decimal" autocomplete="off" maxlength="12" data-olcu="${id}" data-ad="${ad}" data-birim="${b}"><i>${b}</i></span></label>`).join('')}</div></div>`).join('')}</div>
<div class="iki-alan"><label>Yapının yeri<input type="text" name="yer" autocomplete="off" maxlength="80" placeholder="İl, ilçe"></label><label>Adınız<input type="text" name="ad" autocomplete="name" maxlength="60"></label></div>
<label>Eklemek istedikleriniz<textarea name="not" rows="4" maxlength="600"></textarea></label>
<div class="sonuc"><h3 id="mj-b">Mesajınız</h3><output aria-live="off" aria-labelledby="mj-b"></output><div class="dugmeler">${firma.whatsapp ? `<a class="dgm" data-wa href="https://wa.me/${firma.whatsapp}" rel="noopener">${ik('mesaj')}WhatsApp ile gönderin</a>` : ''}${firma.eposta ? `<a class="dgm ci" data-eposta href="mailto:${firma.eposta}">${ik('mesaj')}E-posta ile gönderin</a>` : ''}<a class="dgm" data-sms href="sms:${firma.tel[0].no}">${ik('mesaj')}SMS ile gönderin</a><button class="dgm" type="button" data-kopya>${ik('kopya')}<span>Mesajı kopyalayın</span></button><a class="dgm ci" href="${firma.instagram.url}" rel="noopener">${ik('instagram')}Instagram’ı açın</a></div>
<p class="ek">${firma.whatsapp ? 'Fotoğraf ya da çizimi WhatsApp mesajına ekleyebilirsiniz.' : 'Kopyaladığınız mesajı Instagram’dan gönderebilir, fotoğraf ya da çizim ekleyebilirsiniz.'}</p><p class="gizli" role="status" data-durum></p></div>
</form><noscript><p>Mesajın hazırlanması için tarayıcınızda JavaScript açık olmalıdır. Telefonla da ulaşabilirsiniz: ${firma.tel.map(t => t.yaz).join(', ')}.</p></noscript></section></div>`,
});