/* Kaydırdıkça hafifçe kayan geniş fotoğraflar kutularını her konumda dolduruyor mu: node kayma.mjs [en] [boy] */
import { ac } from './tarayici.mjs';
const [en = 1440, boy = 900] = process.argv.slice(2).map(Number), t = await ac();
try {
  const s = await t.sekme({ en, boy }); let kotu = 0, bakilan = 0;
  for (const p of ['hizmetler', 'index', 'kurumsal', 'projeler']) {
    await s.git(`http://localhost:4173/${p}.html`, 250);
    const r = await s.deger(`const c=[];document.documentElement.style.scrollBehavior='auto';const l=[...document.querySelectorAll('.hz .gor img,.cagri img')];for(const i of l){const k=i.closest('.gor,.cagri');const o=k.getBoundingClientRect(),t0=o.top+scrollY;for(let n=0;n<=12;n++){scrollTo(0,t0-innerHeight+(innerHeight+o.height)*n/12);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const a=i.getBoundingClientRect(),b=k.getBoundingClientRect();c.push([i.alt.slice(0,30)||'cagri',n,Math.round(b.top-a.top),Math.round(a.bottom-b.bottom)])}}return c`);
    for (const x of r) { bakilan++; if (x[2] < 0 || x[3] < 0) { kotu++; console.log(p, x.join(' | ')); } }
  }
  console.log(bakilan, 'konum,', kotu, 'boşluk');
} finally { await t.kapat(); }
