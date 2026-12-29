/* Görsellerin sizes ipucu ile gerçek genişliğini karşılaştırır: node genislik.mjs [genişlikler] */
import { ac } from './tarayici.mjs';
const K = 'http://localhost:4173', enler = (process.argv[2] || '390,700,800,940,1000,1200,1440,1920').split(',').map(Number), t = await ac(), sonuc = new Map();
try {
  const s = await t.sekme({ en: 1440, boy: 900 });
  for (const p of ['index', 'kurumsal', 'hizmetler', 'projeler']) {
    await s.git(`${K}/${p}.html`, 250);
    for (const en of enler) {
      await s.c('Emulation.setDeviceMetricsOverride', { width: en, height: 900, deviceScaleFactor: 1, mobile: false }); 
      const l = await s.deger(`await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const o=document.createElement('div');document.body.append(o);const y=[...document.querySelectorAll('img[sizes]')].filter(i=>!i.closest('.film,dialog')).map(i=>{const son=[''];let d=0;for(const c of i.sizes){if(c==='(')d++;if(c===')')d--;if(c===','&&!d)son.push('');else son[son.length-1]+=c}let g='100vw';for(const x of son.map(x=>x.trim())){if(x[0]!=='('){g=x;break}const n=x.indexOf(')')+1;if(matchMedia(x.slice(0,n)).matches){g=x.slice(n).trim();break}}o.style.width=g;const r=i.getBoundingClientRect(),oran=i.width&&i.getAttribute('height')?Math.max(r.width,r.height*i.getAttribute('width')/i.getAttribute('height')):r.width;return[i.sizes+' | '+(i.closest('[class]')?.className||''),Math.round(o.getBoundingClientRect().width),Math.round(oran)]});o.remove();return y`);
      for (const [ad, ipucu, gercek] of l) { if (!gercek) continue; const k = p + ' ' + ad, e = sonuc.get(k) ?? sonuc.set(k, new Map()).get(k), v = e.get(en); if (!v || gercek / ipucu > v[1] / v[0]) e.set(en, [ipucu, gercek]); }
    }
  }
} finally { await t.kapat(); }
for (const [k, e] of sonuc) console.log(k + '\n   ' + [...e].map(([en, [i, g]]) => `${en}: ${i}/${g}${g > i * 1.12 ? ' AZ' : g < i * .7 ? ' çok' : ''}`).join('  '));
