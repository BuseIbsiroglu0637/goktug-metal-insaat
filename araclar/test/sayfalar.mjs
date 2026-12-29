/* Bütün sayfaları dilimler hâlinde görüntüler: node sayfalar.mjs <klasör> [genişlik,…] [sayfa,…] */
import { ac, bekle } from './tarayici.mjs'; import { mkdirSync } from 'node:fs';
const [kl, gen = '1440,390', say = 'index,kurumsal,hizmetler,projeler,iletisim,404'] = process.argv.slice(2), kok = process.env.KOK || 'http://localhost:4173'; mkdirSync(kl, { recursive: true });
const t = await ac();
try {
  await Promise.all(gen.split(',').map(Number).map(async en => {
    const tel = en < 800, boy = tel ? 844 : 900, s = await t.sekme({ en, boy, tel, dpr: 1 });
    for (const p of say.split(',')) {
      await s.git(`${kok}/${p}.html`, 400);
      const o = await s.deger(`document.documentElement.style.scrollBehavior='auto';[...document.images].forEach(i=>i.loading='eager');await Promise.race([Promise.all([...document.images].map(i=>i.complete||new Promise(r=>{i.onload=i.onerror=r}))),new Promise(r=>setTimeout(r,12000))]);await Promise.race([Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,9000))]);document.querySelectorAll('.gizli').forEach(e=>e.classList.remove('gizli'));const f=document.querySelector('.canli .film');return{y:f?f.offsetTop+f.offsetHeight:0,h:document.documentElement.scrollHeight}`);
      for (let y = o.y, n = 0; y < o.h - 40; y += tel ? 1700 : 1300) await s.cek(`${kl}/${en}-${p}-${++n}.jpg`, { kalite: 80, tam: false, clip: { x: 0, y, width: en, height: Math.min(tel ? 1700 : 1300, o.h - y) }, uzak: true });
      console.log(en, p, o.y, o.h);
    }
  }));
} finally { await t.kapat(); }
