/* Açılış süresi ve yavaş bağlantı: node ag.mjs <en> <boy> [tel]. Her hızda: ilk boya, en büyük öğe, filmin hazır oluşu, ilk durağa varış. */
import { ac, bekle } from './tarayici.mjs';
const [en = 1440, boy = 900, tel] = process.argv.slice(2), T = tel === 'tel', t = await ac(), cikti = process.env.CIKTI || '_calisma/ag';
try {
  const s = await t.sekme({ en: +en, boy: +boy, tel: T, dpr: T ? 2 : 1 });
  await s.c('Page.addScriptToEvaluateOnNewDocument', { source: `window.OL={};new PerformanceObserver(l=>{for(const e of l.getEntries())OL.lcp=[Math.round(e.startTime),(e.url||e.element?.tagName||'').slice(-34)]}).observe({type:'largest-contentful-paint',buffered:true});(function b(){if(document.querySelector('.tuval.hazir'))OL.tuval=Math.round(performance.now());else setTimeout(b,30)})()` });
  await s.git('http://localhost:4173/index.html', 2500);   /* tarayıcının kendi ilk hazırlığı ölçüme karışmasın */
  for (const [ad, mbit, gec] of [['yerel', 0, 0], ['4G 9 Mbit', 9, 60], ['zayıf 1,6 Mbit', 1.6, 150]]) {
    await s.c('Network.clearBrowserCache'); await s.c('Network.emulateNetworkConditions', { offline: false, latency: gec, downloadThroughput: mbit ? mbit * 125000 : -1, uploadThroughput: -1 });
    await s.git('http://localhost:4173/index.html', 200); await s.deger(`const b=performance.now();while(performance.now()-b<15000&&!OL.tuval)await new Promise(r=>setTimeout(r,60))`); await bekle(1200);
    const o = await s.deger(`return{fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),lcp:OL.lcp,tuval:OL.tuval,inen:document.querySelector('.film')._durum().inen,kb:Math.round(performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0)/1024)}`); console.log(ad.padEnd(15), JSON.stringify(o));
    for (const k of [1, 2]) {
      const r = await s.deger(`const f=document.querySelector('.film'),b=performance.now();let er=false,bek=0,on=-1;document.querySelectorAll('.ray a')[${k - 1}].click();while(performance.now()-b<12000){const d=f._durum();er||=d.serbest;if(d.s===on&&d.s!==${k})bek++;on=d.s;if(d.s===${k}&&d.keskinPay===1)break;await new Promise(r=>setTimeout(r,25))}const d=f._durum();return{ms:Math.round(performance.now()-b),s:d.s,erime:er,beklemeMs:bek*25,inen:d.inen}`);
      console.log('   ', k, 'durağına', JSON.stringify(r));
    }
    await s.cek(`${cikti}/${T ? 'tel' : 'genis'}-${mbit || 'yerel'}.jpg`);
  }
  console.log('konsol', JSON.stringify(s.kayit.filter(k => !/favicon|lazily/.test(k)).slice(0, 4)));
} finally { await t.kapat(); }
