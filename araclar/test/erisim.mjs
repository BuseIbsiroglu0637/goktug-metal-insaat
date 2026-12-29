/* Erişilebilirlik denetiminde bulunan sorunların geri gelmediğini sınar: node erisim.mjs
   Açık menüde odak, büyütme penceresi, tek fotoğraflı süzgeç, geniş yazı aralığı, sekme sırası; yüksek karşıtlık kipi için görüntü alır. */
import { ac, bekle } from './tarayici.mjs';
const K = process.env.KOK || 'http://localhost:4173', cikti = process.env.CIKTI || '_calisma/erisim', t = await ac(), sonuc = [];
const bak = (ad, oldu, ek = '') => sonuc.push(`${oldu ? 'GEÇTİ ' : 'KALDI '} ${ad}${ek ? '  (' + ek + ')' : ''}`), J = JSON.stringify;
const orta = (s, sec) => s.deger(`const e=document.querySelector(${J(sec)});e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,150));const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]`);
const tik = async (s, sec) => { await s.tikla(...await orta(s, sec)); await bekle(300); };
const olana = async (s, kosul) => { for (let i = 0; i < 40 && !await s.deger(`return !!(${kosul})`); i++) await bekle(100); await bekle(120); };
const ARALIK = `*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}`;
const telefon = async () => {
  const s = await t.sekme({ en: 390, boy: 844, tel: true });
  for (const p of ['kurumsal', 'index']) {
    await s.git(`${K}/${p}.html`, 700); await s.tikla(...await s.deger(`const r=document.querySelector('.menu-ac').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]`)); await bekle(500);
    const iz = []; for (let i = 0; i < 14; i++) { await s.tus('Tab'); iz.push(await s.deger(`const e=document.activeElement;return!e||e===document.body?'-':e.closest('.ust')?'ust':e.closest('.atla')?'atla':'SAYFA:'+(e.textContent||'').trim().slice(0,20)`)); }
    bak(`açık menüde Tab alttaki sayfaya geçmez (${p})`, !iz.some(x => x.startsWith('SAYFA')) && iz.includes('ust'), iz.join(' '));
    const alti = await s.deger(`const c=getComputedStyle(document.querySelector('#menu a[aria-current]')||document.querySelector('#menu a'));return{var:!!document.querySelector('#menu a[aria-current]'),cizgi:c.textDecorationLine}`); if (p === 'kurumsal') bak('menüde bulunulan sayfa altı çizili', alti.var && alti.cizgi === 'underline', J(alti));
    await s.tus('Escape'); await bekle(350); bak(`menü kapanınca sayfa yeniden kullanılır (${p})`, await s.deger(`return[...document.querySelectorAll('main,.cagri,.alt')].every(e=>!e.inert)`));
  }
  for (const en of [320, 360, 390]) {
    await s.boyut(en, 740); await s.git(`${K}/index.html`, 900); await s.deger(`document.head.insertAdjacentHTML('beforeend',${J(`<style>${ARALIK}</style>`)})`); await bekle(500);
    const o = await s.deger(`const y=document.querySelector('.ray').getBoundingClientRect(),d=[...document.querySelectorAll('.giris .dgm')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()),h=document.querySelector('.giris h1').getBoundingClientRect(),u=document.querySelector('.ust').getBoundingClientRect();return{say:d.length,ic:d.every(r=>r.left>=0&&r.right<=innerWidth),raydanUst:d.every(r=>r.bottom<=y.top+8),baslik:h.top>=u.bottom-2,tasma:document.documentElement.scrollWidth-innerWidth}`);
    bak(`geniş yazı aralığında düğmeler ekranda (${en})`, o.ic && o.tasma <= 0, J(o)); await s.cek(`${cikti}/aralik-${en}.jpg`);
  }
};
const masa = async () => {
  const s = await t.sekme({ en: 1440, boy: 900 }); await s.git(`${K}/projeler.html`, 600);
  const gor = () => s.deger(`let y=-1;for(let i=0;i<30&&y!==scrollY;i++){y=scrollY;await new Promise(r=>setTimeout(r,150))}const e=document.activeElement,r=e.getBoundingClientRect();return{ad:e.querySelector?.('img')?.alt||e.className,ic:r.bottom>80&&r.top<innerHeight-10}`);
  for (const adim of [5, 8, 11]) { await tik(s, '.galeri li:not([hidden]) [data-buyut]'); for (let i = 0; i < adim; i++) await s.tus('ArrowRight'); await s.tus('Escape'); const o = await gor(); bak(`pencere ${adim} fotoğraf sonra kapanınca odak ekranda`, o.ic && !/isik/.test(o.ad), J(o)); await s.deger(`scrollTo({top:0,behavior:'instant'})`); }
  await tik(s, '.suz [data-tur=konut]'); await olana(s, `document.querySelector('.suz [data-tur=konut][aria-pressed=true]')&&[...document.querySelectorAll('.galeri li')].filter(l=>!l.hidden).length===1`); await bekle(400); await tik(s, '.galeri li:not([hidden]) [data-buyut]'); const iz = []; for (let i = 0; i < 5; i++) { iz.push(await s.deger(`return document.activeElement.className||document.activeElement.tagName`)); await s.tus('Tab'); }
  bak('tek fotoğrafta işlevsiz ok düğmesi yok', !iz.some(x => /geri|ileri/.test(x)) && await s.deger(`return getComputedStyle(document.querySelector('.isik .geri')).display`) === 'none', iz.join(' ')); await s.tus('Escape');
  bak('pencerenin altyazısı duyurulur', await s.deger(`return document.querySelector('.isik figcaption').getAttribute('aria-live')`) === 'polite');
  await s.git(`${K}/index.html`, 900); await s.deger(`document.activeElement.blur?.()`); const sira = []; for (let i = 0; i < 20; i++) { await s.tus('Tab'); await bekle(40); sira.push(await s.deger(`const e=document.activeElement;return e.closest('.ray')?'ray':e.closest('[data-gorsel=film-saha]')?'son':e.closest('.giris')?'giris':e.closest('.ust')?'ust':'-'`)); if (sira.at(-1) === 'son') break; }
  bak('sekme sırası: giriş, duraklar, son düğme', sira.indexOf('giris') < sira.indexOf('ray') && sira.indexOf('ray') < sira.indexOf('son'), sira.join(' '));
  const y = await t.sekme({ en: 1100, boy: 800, medya: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-color-scheme', value: 'dark' }] });
  for (const [p, sec, ad] of [['projeler', '.suz', 'suzgec'], ['iletisim', '.turler', 'form'], ['hizmetler', '#liman .plan', 'cizim'], ['index', null, 'giris'], ['kurumsal', '.isaret', 'isaret']]) { await y.git(`${K}/${p}.html`, 900); if (sec) await y.deger(`document.querySelector(${J(sec)})?.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,400))`); await y.cek(`${cikti}/karsitlik-${ad}.jpg`); }
  await y.boyut(320, 700); await y.git(`${K}/projeler.html`, 600); await y.cek(`${cikti}/karsitlik-menu.jpg`);
};
try { await Promise.all([telefon(), masa()].map(p => p.catch(e => bak('test çalışmadı', false, e.message.slice(0, 200))))); } finally { await t.kapat(); }
console.log(sonuc.join('\n')); console.log(sonuc.filter(x => x.startsWith('KALDI')).length, 'sorun /', sonuc.length);
