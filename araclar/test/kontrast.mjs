/* Giriş filminde, her durakta yazıların arkasındaki en açık bölgeyi ölçer: KON=<klasör> node kontrast.mjs <en> <boy> ; ardından python kontrast.py <en> */
import { ac, bekle } from './tarayici.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const [en, boy, sec] = process.argv.slice(2).map(Number), t = await ac(), DURAK = [0, .1, .17, ...[1, 2, 3, 4, 5].flatMap(k => [-.65, -.5, -.35, -.2, -.08, 0, .1, .17].map(d => k + d))].filter(v => v <= 5 && (!sec || v < .2 || Math.abs(v % 1 - .5) < .01 || Number.isInteger(v)));   /* yazılar k - .5 ile k + .17 arasında görünür */
const KON = process.env.KON || '_calisma/kon'; mkdirSync(KON, { recursive: true });
try {
  const parca = [0, 1].map(p => DURAK.filter((_, i) => i % 2 === p));
  await Promise.all(parca.map(async liste => {
    const s = await t.sekme({ en, boy, tel: en < 700 }); await s.git('http://localhost:4173/index.html', 200);
    for (let i = 0; i < 80 && !(await s.deger(`return !!document.querySelector('.tuval.hazir')`)); i++) await bekle(150);
    await s.deger(`document.head.insertAdjacentHTML('beforeend','<style>.yazisiz :is(.ust,.film) :is(a,span,small,h1,h2,p,button){color:transparent!important}.yazisiz :is(.dgm.ci){box-shadow:none!important}.yazisiz :is(.ray i,.film .dgm:not(.ci),.ust .ara,.marka svg,.ik,.menu-ac i){visibility:hidden!important}.yazisiz .ray a::before,.yazisiz .ray li a::after,.yazisiz .ray li::after,.yazisiz .ust nav a::after{display:none!important}</style>')`);
    for (const v of liste) {
      const yer = await s.deger(`const f=document.querySelector('.film');document.documentElement.classList.remove('yazisiz');f._durum(${v});for(const b=performance.now();performance.now()-b<9000;){await new Promise(r=>setTimeout(r,40));const d=f._durum();if(Number.isInteger(${v})?d.keskinPay===1:d.kareVar&&!d.keskinPay)break}await new Promise(r=>setTimeout(r,120));const son=f._durum();if(!son.kareVar&&!son.keskinPay)throw new Error('kare gelmedi ${v}');for(let n=0;n<4;n++)await new Promise(r=>requestAnimationFrame(r));
        const k=sec=>[...document.querySelectorAll(sec)].filter(e=>{const c=getComputedStyle(e),y=e.closest('.yuz');return e.getBoundingClientRect().width>2&&c.visibility!=='hidden'&&(!y||+getComputedStyle(y).opacity>.85)&&+c.opacity>.5}).flatMap(e=>{const g=document.createRange();g.selectNodeContents(e);const c=getComputedStyle(e);return[...g.getClientRects()].filter(r=>r.width>4).map(r=>({ad:sec,x:r.x,y:r.y,w:r.width,h:r.height,renk:c.color,px:parseFloat(c.fontSize),kal:+c.fontWeight}))});
        const l=['.ust nav a','.menu-ac .yz','.marka small','.film h1','.giris-yazi','.film .dgm.ci','.asamalar h2','.asamalar p','.ray span','.ipucu'].flatMap(k);document.documentElement.classList.add('yazisiz');await new Promise(r=>setTimeout(r,90));return l`);
      await s.cek(`${KON}/${en}-${v.toFixed(2)}.png`); writeFileSync(`${KON}/${en}-${v.toFixed(2)}.json`, JSON.stringify(yer));
    }
  }));
} finally { await t.kapat(); }
