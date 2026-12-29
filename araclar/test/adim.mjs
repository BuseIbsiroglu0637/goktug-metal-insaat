/* Filmin her ekran yenilemesinde kaç kare ilerlediğini ölçer: node adim.mjs [en] [boy] [tel] */
import { ac, bekle } from './tarayici.mjs';
const [en = 1440, boy = 900, tel] = process.argv.slice(2), t = await ac();
try {
  const s = await t.sekme({ en: +en, boy: +boy, tel: tel === 'tel', dpr: tel === 'tel' ? 2 : 1 }); await s.git('http://localhost:4173/404.html', 2500); await s.git(process.env.ADRES || 'http://localhost:4173/index.html', 300);
  for (let i = 0; i < 80 && !(await s.deger(`return !!document.querySelector('.tuval.hazir')`)); i++) await bekle(100); await bekle(1500);
  for (const k of [1, 2, 3, 4, 5]) {
    const r = await s.deger(`const f=document.querySelector('.film'),iz=[];let don=true,o=0;const y=t=>{const d=f._durum();iz.push([o?+(t-o).toFixed(1):0,d.s,d.serbest,d.keskinPay]);o=t;if(don)requestAnimationFrame(y)};requestAnimationFrame(y);const b=performance.now();document.querySelectorAll('.ray a')[${k - 1}].click();while(performance.now()-b<8000&&f._durum().keskinPay<1||performance.now()-b<400)await new Promise(r=>setTimeout(r,20));don=false;return{iz,ms:Math.round(performance.now()-b),durma:iz.findIndex(x=>x[1]===${k})}`);
    const K = [151, 133, 139, 199, 145][k - 1] - 1, adim = r.iz.slice(1).map((x, i) => Math.round(x[1] * 0 + (x[1] - (k - 1)) * K) - Math.round((r.iz[i][1] - (k - 1)) * K)), sure = r.iz.slice(0, r.durma + 1).reduce((a, x) => a + x[0], 0), say = {}; adim.slice(0, r.durma).forEach(a => { say[a] = (say[a] || 0) + 1; });
    console.log(`${k - 1}→${k}: durağa ${Math.round(sure)} ms, keskin ${r.ms} ms, yenileme ${[...r.iz.map(x => x[0])].sort((a, b) => a - b)[r.iz.length >> 1]} ms, en uzun ${Math.max(...r.iz.map(x => x[0]))} ms, erime ${r.iz.some(x => x[2])}, yenileme başına kare ${JSON.stringify(say)}\n     ${adim.slice(0, r.durma).join('')}`);
  }
} finally { await t.kapat(); }
