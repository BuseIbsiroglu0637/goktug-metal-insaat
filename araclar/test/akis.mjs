/* Gerçek tekerlek ve parmak hareketiyle filmi dener: hız, takılma, durakta yerleşme. node akis.mjs <en> <boy> [tel] */
import { ac, bekle } from './tarayici.mjs';
const [en, boy, tel] = process.argv.slice(2), t = await ac(), T = tel === 'tel';
const ozet = a => { const b = [...a].sort((x, y) => x - y), q = p => +b[Math.floor((b.length - 1) * p)].toFixed(1); return { kare: a.length, ortanca: q(.5), p95: q(.95), enUzun: q(1), atlayan: a.filter(x => x > 25).length }; };
try {
  const s = await t.sekme({ en: +en, boy: +boy, tel: T, dpr: T ? 2 : 1 }); await s.git('http://localhost:4173/index.html', 300);
  for (let i = 0; i < 80 && !(await s.deger(`return !!document.querySelector('.tuval.hazir')`)); i++) await bekle(100); await bekle(1200);
  await s.deger(`window.kay=[];window.iz=[];let o=performance.now();const f=t=>{kay.push(t-o);o=t;const d=document.querySelector('.film')._durum();iz.push([Math.round(t),+d.s.toFixed(3),+d.h.toFixed(3)]);requestAnimationFrame(f)};requestAnimationFrame(f)`);
  const cek = async ad => { const r = await s.deger(`const a=window.kay.splice(0),b=window.iz.splice(0);return{a,b,d:document.querySelector('.film')._durum()}`); const en = r.a.reduce((m, v, i) => v > m[0] ? [v, i] : m, [0, 0]); if (en[0] > 45) console.log('   en uzun', en[0].toFixed(0), 'ms; o andaki s', r.b.slice(Math.max(0, en[1] - 1), en[1] + 2).map(v => v[1]).join(' → ')); const ilk = r.b.find(x => x[1] !== r.b[0][1]), son = r.b.find(x => Math.abs(x[1] - r.d.s) < .004); console.log(ad.padEnd(26), JSON.stringify(ozet(r.a)), `s ${r.b[0][1]} → ${r.d.s.toFixed(2)} (kaydırma ${r.d.h.toFixed(2)}), ${ilk && son ? son[0] - ilk[0] : 0} ms, ölçek ${r.d.olcek}`); return r; };
  const x = en * .5, y = boy * .5;
  if (!T) {
    await bekle(300); await cek('ısınma');
    for (const [ad, n] of [['2 çentik', 2], ['3 çentik', 3], ['2 çentik geri', -2], ['16 çentik hızlı', 16]]) { for (let i = 0; i < Math.abs(n); i++) { await s.c('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: 100 * Math.sign(n) }); await bekle(60); } await bekle(2300); await cek(ad); }
  } else {
    await bekle(300); await cek('ısınma');
    const dok = (type, yy) => s.c('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] });
    for (const [ad, d] of [['kısa parmak', 260], ['uzun parmak', 520], ['geri', -300]]) { const b = y + d / 2; await dok('touchStart', b); for (let i = 1; i <= 14; i++) { await dok('touchMove', b - d * i / 14); await bekle(14); } await dok('touchEnd'); await bekle(2300); await cek(ad); }
  }
  console.log(JSON.stringify(s.kayit.filter(k => !/favicon|lazily/.test(k)).slice(0, 5)));
} finally { await t.kapat(); }
