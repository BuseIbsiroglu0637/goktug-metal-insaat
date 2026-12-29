/* Menü, fotoğraf süzgeci, büyütme penceresi, ölçü formu ve sayfa geçişleri: node sayfa-etkilesim.mjs */
import { ac, bekle } from './tarayici.mjs';
const K = process.env.KOK || 'http://localhost:4173', cikti = process.env.CIKTI || '_calisma/etkilesim', t = await ac(), sonuc = [];
const bak = (ad, oldu, ek = '') => sonuc.push(`${oldu ? 'GEÇTİ ' : 'KALDI '} ${ad}${ek ? '  (' + ek + ')' : ''}`), J = JSON.stringify;
const orta = (s, sec) => s.deger(`const e=document.querySelector(${J(sec)});e.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,120));const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]`);
const tik = async (s, sec) => { await s.tikla(...await orta(s, sec)); await bekle(260); };
/* yavaş makinede sabit süre yetmez: koşul gerçekleşene kadar (en çok 4 sn) beklenir */
const olana = async (s, kosul) => { for (let i = 0; i < 40 && !await s.deger(`return !!(${kosul})`); i++) await bekle(100); await bekle(120); };
/* tarayıcı, yarıda kesilen sayfa geçişini konsola kendisi yazar; sayfanın hatası değildir */
const temiz = s => s.kayit.filter(k => !/favicon|lazily|Transition was/.test(k));
const telefon = async () => {
  const s = await t.sekme({ en: 390, boy: 844, tel: true, dpr: 1 });
  for (const p of ['index', 'hizmetler']) {
    await s.git(`${K}/${p}.html`, 500); const [x, y] = await s.deger(`const r=document.querySelector('.menu-ac').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]`); await s.tikla(x, y); await olana(s, `document.querySelector('.menu-ac[aria-expanded=true]')&&+getComputedStyle(document.querySelector('#menu')).opacity>.95`); await s.cek(`${cikti}/menu-${p}.jpg`);
    const o = await s.deger(`const b=document.querySelector('.menu-ac'),n=document.querySelector('#menu'),c=getComputedStyle(n);return{acik:b.getAttribute('aria-expanded'),yazi:b.textContent.trim(),gorunur:c.visibility,op:+c.opacity,kilit:getComputedStyle(document.documentElement).overflow,ust:[...n.querySelectorAll('a')].every(a=>{const r=a.getBoundingClientRect(),e=document.elementFromPoint(r.x+20,r.y+r.height/2);return e===a||a.contains(e)})}`);
    bak(`menü açılır (${p})`, o.acik === 'true' && o.yazi === 'Kapat' && o.gorunur === 'visible' && o.op > .95 && /hidden/.test(o.kilit) && o.ust, J(o));
    await s.tus('Tab'); const f = await s.deger(`return !!document.activeElement.closest('#menu')||document.activeElement.className`); bak(`menüde ilk Tab bağlantıya gider (${p})`, f === true, String(f));
    await s.tus('Escape'); await olana(s, `getComputedStyle(document.querySelector('#menu')).visibility==='hidden'`); const k = await s.deger(`return{acik:document.querySelector('.menu-ac').getAttribute('aria-expanded'),odak:document.activeElement===document.querySelector('.menu-ac'),gor:getComputedStyle(document.querySelector('#menu')).visibility}`); bak(`Escape menüyü kapatır, odak düğmede (${p})`, k.acik === 'false' && k.odak && k.gor === 'hidden', J(k));
  }
  await s.tikla(...await s.deger(`const r=document.querySelector('.menu-ac').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]`)); await bekle(400); await tik(s, '#menu a[href="projeler.html"]'); await olana(s, `location.pathname==='/projeler.html'&&document.readyState==='complete'`); bak('menüden sayfaya gidilir', await s.deger(`return location.pathname`) === '/projeler.html');
  await tik(s, '.galeri [data-buyut]'); await bekle(600); const g = await s.deger(`const d=document.querySelector('.isik'),i=d.querySelector('img');await i.decode().catch(()=>{});const r=i.getBoundingClientRect();return{acik:d.open,ic:r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,w:i.naturalWidth}`); bak('telefonda büyütme ekrana sığar', g.acik && g.ic && g.w > 300, J(g)); await s.cek(`${cikti}/isik-tel.jpg`);
  bak('telefon: konsol temiz', !temiz(s).length, temiz(s).slice(0, 2).join(' ; '));
};
const masa = async () => {
  const s = await t.sekme(); await s.git(`${K}/projeler.html`, 500);
  for (const tur of ['deniz', 'boru', 'cati', 'konut', 'merdiven', 'hepsi']) {
    await tik(s, `.suz [data-tur=${tur}]`); await olana(s, `document.querySelector('.suz [data-tur=${tur}][aria-pressed=true]')`); const o = await s.deger(`const b=document.querySelector('.suz [aria-pressed=true]');return{b:b.dataset.tur,say:[...document.querySelectorAll('.galeri li')].filter(l=>b.dataset.tur==='hepsi'||l.dataset.tur.split(' ').includes(b.dataset.tur)).length,gor:[...document.querySelectorAll('.galeri li')].filter(l=>l.offsetWidth).length,durum:document.querySelector('[data-durum]').textContent}`);
    bak(`süzgeç ${tur}`, o.b === tur && o.say === o.gor && o.durum.startsWith(o.gor + ' '), J(o));
  }
  /* ilk geçiş sürerken basılan ikinci düğme de çalışır */
  { const [a, b] = await s.deger(`return['deniz','cati'].map(t=>{const r=document.querySelector('.suz [data-tur='+t+']').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})`); await s.tikla(...a); await bekle(70); await s.tikla(...b); await olana(s, `document.querySelector('.suz [data-tur=cati][aria-pressed=true]')`); const h = await s.deger(`await new Promise(r=>setTimeout(r,700));return{b:document.querySelector('.suz [aria-pressed=true]').dataset.tur,gor:[...document.querySelectorAll('.galeri li')].filter(l=>l.offsetWidth).length,sinif:document.documentElement.classList.contains('suzuluyor')}`); bak('süzgeç: arka arkaya iki tıklama kaybolmaz', h.b === 'cati' && h.gor === 4 && !h.sinif, J(h)); }
  await tik(s, '.suz [data-tur=boru]'); await olana(s, `document.querySelector('.suz [data-tur=boru][aria-pressed=true]')`); const ilk = await s.deger(`return[...document.querySelectorAll('.galeri li')].filter(l=>l.offsetWidth).map(l=>l.querySelector('img').alt)`);
  await tik(s, '.galeri li:not([hidden]) [data-buyut]'); await bekle(500); const al = () => s.deger(`const d=document.querySelector('.isik');return{acik:d.open,alt:d.querySelector('img').alt,odak:document.activeElement.className}`), a = await al(); bak('büyütme açılır', a.acik && a.alt === ilk[0], J(a)); await s.cek(`${cikti}/isik.jpg`);
  await s.tus('ArrowRight'); const b = await al(); bak('sağ ok: süzülenlerin sonraki fotoğrafı', b.alt === ilk[1], b.alt); await s.tus('ArrowLeft'); await s.tus('ArrowLeft'); const c = await al(); bak('sol ok: başa dönünce sona geçer', c.alt === ilk.at(-1), c.alt);
  await s.tus('Escape'); await bekle(200); const d = await s.deger(`return{acik:document.querySelector('.isik').open,odak:document.activeElement.querySelector?.('img')?.alt}`); bak('Escape kapatır, odak son fotoğrafta', !d.acik && d.odak === ilk.at(-1), J(d));
  /* ölçü formu */
  await s.git(`${K}/iletisim.html?is=sundurma`, 500); const f = () => s.deger(`const f=document.querySelector('.olcu-form form');return{is:f.querySelector('[name=is]:checked').value,mesaj:f.querySelector('output').textContent,sms:f.querySelector('[data-sms]').href,alan:[...f.querySelectorAll('[data-is]')].filter(x=>!x.hidden).map(x=>x.dataset.is).join()}`);
  const f1 = await f(); bak('form: adresteki iş türü seçili gelir', f1.is === 'sundurma' && f1.alan === 'sundurma', J(f1.is + ' ' + f1.alan)); await tik(s, '[data-is=sundurma] input'); await s.yazdir('12,5'); await tik(s, '[name=ad]'); await s.yazdir('Deneme Şahıs'); await tik(s, '[name=not]'); await s.yazdir('Çatı eğimi & “ölçü” %10'); await bekle(200);
  const f2 = await f(); bak('form: yazılanlar mesajda ve SMS bağlantısında', /12,5 m/.test(f2.mesaj) && /Deneme Şahıs/.test(f2.mesaj) && decodeURIComponent(f2.sms.split('body=')[1]) === f2.mesaj && f2.sms.startsWith('sms:+905418028166'), f2.mesaj.replace(/\n/g, ' / '));
  await s.deger(`document.querySelector('[name=is][value=boru]').click()`); await bekle(200); const f3 = await f(); bak('form: iş türü değişince alanlar değişir', f3.alan === 'boru' && /boru/i.test(f3.mesaj) && !/12,5/.test(f3.mesaj), f3.mesaj.replace(/\n/g, ' / '));
  await tik(s, '[data-kopya]'); const k = await s.deger(`return{y:document.querySelector('[data-kopya]').textContent.trim(),d:document.querySelector('.olcu-form [data-durum]').textContent}`); bak('form: kopyala düğmesi yanıt verir', /Kopyalandı|seçildi/.test(k.y) && k.d.length > 3, J(k)); await s.tus('Enter'); bak('form: Enter sayfayı değiştirmez', await s.deger(`return location.pathname+location.search`) === '/iletisim.html?is=sundurma');
  await s.cek(`${cikti}/form.jpg`);
  /* bağlantılar: bütün iç bağlantılar açılıyor, çapalar var */
  const kotu = await s.deger(`const g=new Map(),sonuc=[];for(const p of ['index','kurumsal','hizmetler','projeler','iletisim','404']){const d=new DOMParser().parseFromString(await(await fetch('/'+p+'.html')).text(),'text/html');for(const a of d.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(/^(https?:|tel:|sms:|mailto:)/.test(h))continue;const u=new URL(h,location.origin+'/'+p+'.html');g.set(u.pathname+u.hash,p+' > '+h)}}
    for(const [u,n] of g){const[y,c]=u.split('#');const r=await fetch(y);if(!r.ok){sonuc.push(n+' '+r.status);continue}if(c&&/html$|\\/$/.test(y)){const d=new DOMParser().parseFromString(await r.text(),'text/html');if(!d.getElementById(c))sonuc.push(n+' çapa yok')}}return{say:g.size,sonuc}`); bak('iç bağlantılar ve çapalar', !kotu.sonuc.length, kotu.say + ' bağlantı ' + kotu.sonuc.join(', '));
  for (const p of ['hizmetler.html', 'iletisim.html']) { await tik(s, `.ust nav a[href="${p}"]`); await olana(s, `location.pathname==='/${p}'&&document.readyState==='complete'`); await bekle(500); const y = await s.deger(`return{y:location.pathname,s:scrollY,op:getComputedStyle(document.body).opacity}`); bak('sayfa geçişi: ' + p, y.y === '/' + p && y.s === 0 && y.op === '1', J(y)); }
  bak('masaüstü: konsol temiz', !temiz(s).length, temiz(s).slice(0, 2).join(' ; '));
};
try { await Promise.all([telefon, masa].map(f => f().catch(e => bak('test çalışmadı', false, e.message.slice(0, 260))))); } finally { await t.kapat(); }
console.log(sonuc.join('\n')); console.log(sonuc.filter(x => x.startsWith('KALDI')).length, 'sorun /', sonuc.length);
