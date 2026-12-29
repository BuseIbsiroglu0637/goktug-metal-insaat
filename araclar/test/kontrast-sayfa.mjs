/* Fotoğraf üstündeki yazıların arkasını ölçer (çağrı bandı, hizmet panosu, kurumsal kapak, hizmet başlıkları): KON=<klasör> node kontrast-sayfa.mjs ; ardından python kontrast.py <en> */
import { ac, bekle } from './tarayici.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const KON = process.env.KON || '_calisma/kon-sayfa', EN = (process.argv[2] || '390,768,961,1024,1100,1280,1440,1920').split(',').map(Number), t = await ac(); mkdirSync(KON, { recursive: true });
const IS = [['index', '.pano', ['.pano strong', '.pano a:first-child .yz>span']], ['index', '.cagri', ['.cagri h2', '.cagri p', '.cagri .telefonlar a', '.cagri a[href^=tel]']], ['kurumsal', '.kapak', ['.kapak .yol a', '.kapak .yol li', '.kapak h1']], ['hizmetler', '#liman .gor', ['.hz .gor h2']], ['hizmetler', '#sundurma .gor', ['#sundurma .gor h2']]];
try {
  await Promise.all([IS.slice(0, 3), IS.slice(3)].map(async (liste, w) => {
    const s = await t.sekme({ en: 1440, boy: 900 });
    for (const [sayfa, kutu, sec] of liste) {
      await s.git(`http://localhost:4173/${sayfa}.html`, 700);
      await s.deger(`document.head.insertAdjacentHTML('beforeend','<style>.yazisiz :is(.cagri,.kapak,.gor,.pano) :is(a:not(.dgm),h1,h2,p,li,span,strong,b){color:transparent!important;text-decoration-color:transparent!important}.yazisiz :is(.dgm,.pano .ik){visibility:hidden!important}.yazisiz .cagri a{box-shadow:none!important;border-color:transparent!important}</style>')`);
      for (const en of EN) {
        await s.boyut(en, kutu === '.pano' && en < 961 ? 1300 : en < 700 ? 844 : 900); await bekle(250);
        const yer = await s.deger(`document.documentElement.classList.remove('yazisiz');const k=document.querySelector(${JSON.stringify(kutu)});k.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,350));for(const i of k.querySelectorAll('img')){i.loading='eager';await Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,5000))])}await new Promise(r=>setTimeout(r,350));
          const l=${JSON.stringify(sec)}.flatMap(sec=>[...k.parentNode.querySelectorAll(sec)].flatMap(e=>{const g=document.createRange();g.selectNodeContents(e);const c=getComputedStyle(e);return[...g.getClientRects()].filter(r=>r.width>4&&r.bottom>0&&r.top<innerHeight).map(r=>({ad:sec,x:r.x,y:r.y,w:r.width,h:r.height,renk:c.color,px:parseFloat(c.fontSize),kal:+c.fontWeight}))}));document.documentElement.classList.add('yazisiz');await new Promise(r=>setTimeout(r,120));return l`);
        const ad = `${KON}/${en}-${sayfa}${kutu.replace(/\W+/g, '-')}`; await s.cek(ad + '.png', { tam: false }); writeFileSync(ad + '.json', JSON.stringify(yer));
      }
    }
  }));
} finally { await t.kapat(); }
