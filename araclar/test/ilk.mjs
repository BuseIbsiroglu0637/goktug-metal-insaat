/* Girişin ilk karesi, farklı ekranlarda: node ilk.mjs <klasör> [en x boy …]. Başlık satırları, gölge ölçüleri ve yazının filmdeki tabelaya uzaklığı yazılır. */
import { ac, bekle } from './tarayici.mjs'; import { mkdirSync } from 'node:fs';
const [kl, ...olcu] = process.argv.slice(2); mkdirSync(kl, { recursive: true });
const t = await ac();
try {
  for (const o of olcu.length ? olcu : ['1440x900', '1920x1080', '1366x768', '1280x720', '1024x768']) {
    const [en, boy] = o.split('x').map(Number), tel = en < 800, s = await t.sekme({ en, boy, tel, dpr: 1 }); await s.git('http://localhost:4173/index.html', 1800);
    const r = await s.deger(`const h=document.querySelector('.giris h1'),b=h.getBoundingClientRect(),a=document.createRange();a.selectNodeContents(h);const l=new Set([...a.getClientRects()].map(x=>Math.round(x.top)));const g=document.querySelector('.giris'),i=document.querySelector('.gorus img').getBoundingClientRect();return{satir:l.size,punto:getComputedStyle(h).fontSize,ust:Math.round(b.top),sag:Math.round(Math.max(...[...a.getClientRects()].map(x=>x.right))),golgeEn:g._w,golgeBoy:g._h,gorsel:[Math.round(i.top),Math.round(i.height)],tasma:document.documentElement.scrollWidth-innerWidth}`);
    console.log(o, JSON.stringify(r)); await s.cek(`${kl}/ilk-${o}.jpg`, { kalite: 82, tam: false }); await s.kapat?.();
  }
} finally { await t.kapat(); }
