/* Bütün sayfaları farklı genişliklerde denetler: node denetle.mjs [kök adres] [genişlikler] */
import { ac } from './tarayici.mjs';
const kok = process.argv[2] || 'http://localhost:4173', sayfalar = ['index', 'kurumsal', 'hizmetler', 'projeler', 'iletisim', '404'];
const HEP = [[286, 630, false], [320, 640, true], [390, 844, true], [768, 1024, true], [1024, 768, false], [1440, 900, false], [1920, 1080, false]], genis = process.argv[3] ? process.argv[3].split(',').map(Number).map(en => HEP.find(g => g[0] === en) || [en, 800, en < 700]) : HEP;
const olc = `
  document.documentElement.style.scrollBehavior='auto';
  [...document.images].forEach(i=>i.loading='eager');
  await Promise.race([Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))),new Promise(r=>setTimeout(r,14000))]);
  const W=document.documentElement.clientWidth, gor=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.closest('[hidden]')};
  const ad=e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/).join('.'):'')+' "'+(e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,30)+'"');
  const out={};
  out.tasma=document.documentElement.scrollWidth>W?document.documentElement.scrollWidth-W:0;
  out.tasan=out.tasma?[...document.querySelectorAll('body *')].filter(e=>gor(e)&&e.getBoundingClientRect().right>W+1&&!e.closest('.kaydir,.pano,.perde,svg')).slice(0,4).map(ad):[];
  const bol=new Set(), yazi=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n;n=yazi.nextNode();){const p=n.parentElement;if(!p||p.closest('script,style,noscript,svg')||!gor(p)||p.getBoundingClientRect().width<3)continue;
    for(const m of n.data.matchAll(/[^\\s\\u00ad\\u200b-]+/g)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const k=[...r.getClientRects()].filter(q=>q.width>0);if(k.length>1&&Math.abs(k[0].top-k.at(-1).top)>4)bol.add(m[0])}}
  out.bolunen=[...bol].slice(0,8);
  out.kirik=[...document.images].filter(i=>gor(i)&&i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.currentSrc||i.src);
  out.gec=[...document.images].filter(i=>i.getAttribute('src')&&!i.complete).length;
  out.altsiz=[...document.images].filter(i=>!i.hasAttribute('alt')).length;
  out.baslik=[...document.querySelectorAll('h1,h2,h3,h4')].map(h=>+h.tagName[1]); out.h1=out.baslik.filter(x=>x===1).length;
  out.atlama=out.baslik.some((x,i)=>i&&x-out.baslik[i-1]>1);
  const id=[...document.querySelectorAll('[id]')].map(e=>e.id); out.ciftId=[...new Set(id.filter((x,i)=>id.indexOf(x)!==i))];
  out.adsiz=[...document.querySelectorAll('a,button,input,textarea')].filter(e=>gor(e)&&!(e.getAttribute('aria-label')||e.textContent.trim()||e.labels?.length||e.querySelector('img[alt]:not([alt=""])'))).map(ad);
  out.kucuk=[...document.querySelectorAll('a,button,input:not([type=radio]),textarea')].filter(gor).filter(e=>{const r=e.getBoundingClientRect();return (r.height<24||r.width<24)&&!(e.closest('p')&&e.tagName==='A')&&!e.matches('.atla')}).map(e=>ad(e)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height));
  const renk=c=>{const m=c.match(/[\\d.]+/g).map(Number);return{r:m[0],g:m[1],b:m[2],a:m[3]??1}}, L=({r,g,b})=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)}, kon=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const zemin=e=>{if(e.closest('.canli .ana .ust,.canli .film'))return null;for(let n=e;n;n=n.parentElement){if(n!==e.closest('body')&&n.querySelector&&[...n.children].some(c=>c.matches?.('picture,.gorus')||c.tagName==='IMG'))return null;const c=renk(getComputedStyle(n).backgroundColor);if(c.a>.98)return c}return{r:255,g:255,b:255,a:1}};
  const kotu=new Map();
  for(const e of document.querySelectorAll('body *')){ if(!gor(e)||e.closest('svg')||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue; const s=getComputedStyle(e); if(+s.opacity===0||e.closest('.gizli'))continue; const z=zemin(e); if(!z)continue; const f=renk(s.color), k=kon(f,z), px=parseFloat(s.fontSize), buyuk=px>=24||(px>=18.66&&+s.fontWeight>=700); if(k<(buyuk?3:4.5))kotu.set(ad(e),k.toFixed(2)); }
  out.kontrast=[...kotu].slice(0,6);
  out.enKucukYazi=Math.min(...[...document.querySelectorAll('body *')].filter(e=>gor(e)&&!e.closest('svg,.gizli')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>parseFloat(getComputedStyle(e).fontSize)));
  return out`;
const t = await ac(); let sorun = 0;
try {
  await Promise.all(genis.map(async ([en, boy, tel]) => {
    const s = await t.sekme({ en, boy, tel });
    for (const p of sayfalar) {
      const k0 = s.kayit.length, i0 = s.istek.length; await s.git(`${kok}/${p}.html`, 250); const o = await s.deger(olc);
      const h = s.kayit.slice(k0).filter(x => !x.includes('lazily')), bozuk = s.istek.slice(i0).filter(x => x.hata && x.hata !== 'net::ERR_ABORTED' || x.durum >= 400);
      const not = [];
      if (o.tasma) not.push(`TAŞMA ${o.tasma}px ${o.tasan}`); if (o.bolunen.length) not.push('BÖLÜNEN KELİME ' + o.bolunen.join(', ')); if (o.kirik.length) not.push('KIRIK ' + o.kirik); if (o.gec) not.push('14 sn içinde inmeyen resim ' + o.gec); if (o.altsiz) not.push('alt yok ' + o.altsiz);
      if (o.h1 !== 1 || o.atlama) not.push('BAŞLIK ' + o.baslik.join('')); if (o.ciftId.length) not.push('ÇİFT ID ' + o.ciftId); if (o.adsiz.length) not.push('ADSIZ ' + o.adsiz);
      if (o.kucuk.length) not.push('KÜÇÜK HEDEF ' + o.kucuk.slice(0, 6).join(' | ')); if (o.kontrast.length) not.push('KONTRAST ' + JSON.stringify(o.kontrast));
      if (h.length) not.push('KONSOL ' + h.join(' ; ')); if (bozuk.length) not.push('İSTEK ' + JSON.stringify(bozuk.slice(0, 4)));
      sorun += not.length; console.log(`${en} ${p}: ${not.length ? not.join('\n      ') : 'temiz'} (en küçük yazı ${o.enKucukYazi}px)`);
    }
  }));
} finally { await t.kapat(); }
console.log('toplam bulgu', sorun);

if (sorun > 0) {
    process.exitCode = 1;
}

