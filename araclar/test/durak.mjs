/* Giriş filminin durumunu ve ekran görüntülerini alır: node durak.mjs <en> <boy> [tel] konum...   (CIKTI: klasör) */
import { ac, bekle } from './tarayici.mjs';
const A = process.env.ADRES || 'http://localhost:4173/index.html', [en, boy, ...kalan] = process.argv.slice(2), tel = kalan[0] === 'tel', konum = kalan.slice(tel ? 1 : 0).map(Number), cikti = process.env.CIKTI || '_calisma/durak';
const t = await ac();
try {
  const s = await t.sekme({ en: +en, boy: +boy, tel, dpr: tel ? 2 : 1 }); await s.git(A, 200);
  for (let i = 0; i < 100 && !await s.deger(`return !!document.querySelector('.tuval.hazir')`); i++) await bekle(60);
  console.log('açılış', await s.deger(`return Math.round(performance.now())`), 'ms', JSON.stringify(await s.deger(`return document.querySelector('.film')._durum()`)));
  if (!konum.length) { await s.cek(`${cikti}/${en}x${boy}-kapak.jpg`); await bekle(2600); await s.cek(`${cikti}/${en}x${boy}-ilk.jpg`); }
  for (const v of konum) {
    const d = await s.deger(`const f=document.querySelector('.film');f._durum(${v});const b=performance.now();let d;do{await new Promise(r=>setTimeout(r,60));d=f._durum()}while(performance.now()-b<3500&&!(d.kareVar&&(${v}%1||d.keskinPay>=1)&&d.kara===0));await new Promise(r=>setTimeout(r,250));return{ms:Math.round(performance.now()-b),...f._durum()}`);
    await s.cek(`${cikti}/${en}x${boy}-${v}.jpg`); console.log(v, JSON.stringify(d));
  }
  console.log(s.kayit.filter(k => !/lazily|favicon/.test(k)).slice(0, 8).join('\n') || 'konsol temiz');
} finally { await t.kapat(); }
