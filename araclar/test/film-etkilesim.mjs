/* Giriş filminin etkileşimlerini sınar: node film-etkilesim.mjs [a|b|c|d|e|test adı]
   a: bağlantılar, klavye · d: oynat düğmesi (süreye bağlı, tek sekmede) · e: geri gidiş, sayfa tuşları (tek sekmede) · b: boyut, dönüş, dar ekran, yenileme, WebGL kaybı · c: düz düzen ve filmsiz geçiş */
import { ac, bekle } from './tarayici.mjs';
const A = process.env.ADRES || 'http://localhost:4173/index.html', grup = process.argv[2] || 'abcde', cikti = process.env.CIKTI || '_calisma/etkilesim';
const t = await ac(), sonuc = [], AD = ['giris', 'liman', 'konut', 'cati', 'sundurma', 'saha'];
const bak = (ad, oldu, ek = '') => sonuc.push(`${oldu ? 'GEÇTİ ' : 'KALDI '} ${ad}${ek ? '  (' + ek + ')' : ''}`);
const temiz = s => s.kayit.filter(k => !/favicon|lazily/.test(k));
const D = `const f=document.querySelector('.film'),d=()=>f._durum(),bekle=ms=>new Promise(r=>setTimeout(r,ms))`;
const hazir = s => s.deger(`const b=performance.now();while(performance.now()-b<15000&&!document.querySelector('.tuval.hazir'))await new Promise(r=>setTimeout(r,60));return!!document.querySelector('.tuval.hazir')`);
/* görüntü hedefe yerleşene dek bekler */
const isin = async o => { const s = await t.sekme(o); await s.git(A.replace('index.html', '404.html'), 2200); return s; };   /* tarayıcının kendi ilk hazırlığı sonuca karışmasın */
const otur = (s, k, sure = 9000) => s.deger(`${D};const b=performance.now();while(performance.now()-b<${sure}){const x=d();if(x.s===${k}&&x.keskinPay===1&&x.kara<.01)break;await bekle(40)}await bekle(60);const x=d(),acik=[...document.querySelectorAll('.yuz.acik')];return{s:+x.s.toFixed(3),h:+x.h.toFixed(3),acik:acik.map(y=>y.dataset.gorsel?.slice(5)||'giris').join(),op:acik.length?+getComputedStyle(acik[0]).opacity:0,adim:document.querySelector('.ray [aria-current]')?.textContent||'-',keskin:+x.keskinPay.toFixed(2),film:x.filmVar&&!x.serbest,ms:Math.round(performance.now()-b)}`);
const orta = (s, sec, n = 0) => s.deger(`const r=document.querySelectorAll('${sec}')[${n}].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]`);
const testler = {
  async baglanti() {
    const s = await isin(); await s.git(A, 200); await hazir(s);
    for (const k of [1, 2, 5, 4]) { await s.tikla(...await orta(s, '.ray a', k - 1)); const o = await otur(s, k); bak(`bağlantı: ${AD[k]}`, Math.abs(o.s - k) < .01 && o.acik === AD[k] && o.op > .99 && o.keskin === 1, JSON.stringify(o)); }
    /* iki durağın arasında bırakılan sayfa durağa yerleşir */
    const g = await s.deger(`${D};document.documentElement.style.scrollBehavior='auto';const n=document.querySelectorAll('.durak'),y=n[0].getBoundingClientRect().top+scrollY,z=n[1].getBoundingClientRect().top+scrollY;scrollTo(0,y);await bekle(1500);scrollTo(0,y+(z-y)*.4);await bekle(5200);return{s:d().s,h:d().h}`); bak('arada bırakılınca sonraki durağa yerleşir', Math.abs(g.s - 2) < .01 && Math.abs(g.h - 2) < .01, JSON.stringify(g));
    bak('konsol temiz', !temiz(s).length, temiz(s).slice(0, 2).join(' ; '));
  },
  async oynat() {
    const s = await isin(); await s.git(A, 200); await hazir(s); await bekle(800); const [x, y] = await orta(s, '.dur'), ad = () => s.deger(`return document.querySelector('.dur').getAttribute('aria-label')`);
    bak('oynat: başta durur', await ad() === 'Akışı oynat'); await s.tikla(x, y); await bekle(1300); const a = await s.deger(`return document.querySelector('.film')._durum()`); bak('oynat: film ilerler', a.s > .05 && a.oynat && await ad() === 'Akışı durdur', 's ' + a.s.toFixed(2));
    await s.tikla(x, y); await bekle(1800); const b = await s.deger(`${D};const p=d();await bekle(700);const r=d();return{s0:p.s,s1:r.s,donuyor:r.donuyor,kesir:+(r.s*150%1).toFixed(3)}`); bak('oynat: durdurunca olduğu yerde kalır', b.s0 === b.s1 && b.s1 < .98 && await ad() === 'Akışı oynat', JSON.stringify(b));
    bak('durunca kareler tam ve çizim durur', !b.donuyor && (b.kesir < .01 || b.kesir > .99), JSON.stringify(b));
    await s.tikla(x, y); const c = await otur(s, 1); bak('oynat: kaldığı yerden sürer', Math.abs(c.s - 1) < .02 && c.acik === 'liman', JSON.stringify(c)); await bekle(3900); const e = await s.deger(`return document.querySelector('.film')._durum()`); bak('oynat: durakta bekleyip sonrakine geçer', e.s > 1.02, 's ' + e.s.toFixed(2));
    await s.c('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 400, deltaX: 0, deltaY: 100 }); await bekle(150); bak('oynat: tekerlek kendi akışı bırakır', await ad() === 'Akışı oynat'); bak('oynat: konsol temiz', !temiz(s).length, temiz(s).slice(0, 2).join(' ; '));
  },
  async oynatAradan() {   /* bir tekerlek adımı duraklar arasında bırakır; oynat oradan da yürümeli */
    const s = await isin(); await s.git(A, 200); await hazir(s); await bekle(500); await s.c('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 400, deltaX: 0, deltaY: 100 }); await bekle(1500);
    const a = await s.deger(`return document.querySelector('.film')._durum()`); await s.tikla(...await orta(s, '.dur')); const o = await otur(s, 1); bak('oynat: iki durağın arasından da yürür', a.s > 0 && a.s < .3 && o.s === 1, `${a.s.toFixed(3)} > ${o.s}, ${o.ms} ms`);
  },
  async geri() {   /* duraklar arasında geri giderken film ne durur ne erir */
    const s = await isin(); await s.git(A, 200); await hazir(s);
    const git = k => s.deger(`${D};document.querySelectorAll('.ray a')[${k - 1}].click();const b=performance.now();let son=d().s,on=b,ara=0,enUzun=0,erime=0;await new Promise(r=>{const t=()=>{const x=d(),an=performance.now();if(x.serbest)erime++;if(x.s===son&&x.s!==${k}){ara+=an-on;enUzun=Math.max(enUzun,ara)}else ara=0;son=x.s;on=an;if(x.s===${k}||an-b>9000)r();else requestAnimationFrame(t)};requestAnimationFrame(t)});return{s:d().s,ms:Math.round(performance.now()-b),bekleme:Math.round(enUzun),erime}`);
    for (const k of [1, 2, 3]) { await git(k); await bekle(500); }
    for (const k of [2, 1]) { const o = await git(k); bak(`geri: ${k + 1}. duraktan ${k}. durağa akar`, o.s === k && !o.erime && o.bekleme < 600, JSON.stringify(o)); await bekle(400); }
  },
  async tuslar() {   /* boşluk ve sayfa tuşları durak atlamaz */
    const s = await isin(); await s.git(A, 200); await hazir(s); await s.deger(`document.activeElement.blur?.()`);
    for (const [tus, k] of [['PageDown', 1], ['PageDown', 2], ['PageDown', 3], ['PageUp', 2], ['PageUp', 1]]) { await s.tus(tus); const o = await otur(s, k); bak(`${tus}: ${k}. durak`, o.s === k && o.h === k, JSON.stringify(o)); }
  },
  async klavye() {
    const s = await isin(); await s.git(A, 200); await hazir(s); const iz = []; await s.deger(`document.activeElement.blur?.()`);
    for (let i = 0; i < 24; i++) {
      await s.tus('Tab'); await bekle(60);
      const e = await s.deger(`const e=document.activeElement;if(!e||e===document.body)return null;return{ad:(e.getAttribute('aria-label')||e.textContent).trim().slice(0,26),film:!!e.closest('.film'),saha:!!e.closest('[data-gorsel=film-saha]')}`); if (!e) break;
      await bekle(e.saha || !e.film && iz.some(x => x.film) ? 2600 : e.film ? 250 : 0);
      const g = await s.deger(`const e=document.activeElement,r=e.getBoundingClientRect(),y=e.closest('.yuz');return{ic:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,op:y?+getComputedStyle(y).opacity:1,ust:(()=>{const n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!n&&(n===e||e.contains(n)||n.contains(e))})()}`);
      iz.push({ ...e, ...g }); if (!e.film && iz.some(x => x.film)) break;
    }
    const kotu = iz.filter(x => !x.ic || x.op < .9 || !x.ust); bak('klavyeyle odaklanan her öğe görünür', !kotu.length, `${iz.length} durak${kotu.length ? '; kötü: ' + JSON.stringify(kotu.slice(0, 4)) : ''}`);
    bak('klavye sırası', iz.some(x => x.saha) && iz.some(x => x.ad === 'Liman') && iz.some(x => x.ad === 'Akışı oynat'), iz.map(x => x.ad).join(' > '));
  },
  async boyut() {
    const s = await t.sekme(); await s.git(A, 200); await hazir(s); await s.deger(`document.querySelectorAll('.ray a')[2].click()`); await otur(s, 3);
    for (const [w, h] of [[1024, 700], [820, 1180], [1920, 1080]]) { await s.boyut(w, h); await bekle(700); const o = await otur(s, 3, 4000); bak(`boyut ${w}×${h} aynı durakta`, Math.abs(o.h - 3) < .03 && o.acik === 'cati', JSON.stringify(o)); await s.cek(`${cikti}/boyut-${w}.jpg`); }
    /* filmin sonu: başlık dolar, döngü durur */
    await s.boyut(1440, 900); await bekle(500); await s.deger(`document.documentElement.style.scrollBehavior='auto';const f=document.querySelector('.film');scrollTo(0,f.offsetTop+f.offsetHeight-400)`); await bekle(1500);
    const a = await s.deger(`return{dolu:document.querySelector('.ust').classList.contains('dolu'),s:document.querySelector('.film')._durum().s}`); bak('film biterken başlık henüz saydam', !a.dolu, JSON.stringify(a)); await s.cek(`${cikti}/son-gecis.jpg`);
    await s.deger(`const f=document.querySelector('.film');scrollTo(0,f.offsetTop+f.offsetHeight+60)`); await bekle(700);
    const b = await s.deger(`let n=0;const gl=document.querySelector('.tuval').getContext('webgl2'),d=gl.drawArrays;gl.drawArrays=function(){n++;return d.apply(this,arguments)};await new Promise(r=>setTimeout(r,400));gl.drawArrays=d;return{dolu:document.querySelector('.ust').classList.contains('dolu'),cizim:n,zemin:getComputedStyle(document.querySelector('.ust')).backgroundColor}`);
    bak('filmden sonra başlık dolu', b.dolu, b.zemin); bak('film ekrandan çıkınca çizim durur', b.cizim === 0, 'çizim ' + b.cizim);
  },
  async telefonDonus() {
    const s = await t.sekme({ en: 390, boy: 844, tel: true, dpr: 2 }); await s.git(A, 200); await hazir(s); await s.deger(`document.querySelectorAll('.ray a')[3].click()`); await otur(s, 4);
    await s.boyut(844, 390, 2, true); await bekle(900); const y = await s.deger(`return{canli:document.documentElement.classList.contains('canli'),tasma:document.documentElement.scrollWidth-document.documentElement.clientWidth,dolu:document.querySelector('.ust').classList.contains('dolu')}`);
    bak('yatay telefon (390 px yükseklik) düz düzen', !y.canli && y.tasma <= 0 && y.dolu, JSON.stringify(y)); await s.deger(`document.documentElement.style.scrollBehavior='auto';scrollTo(0,0)`); await bekle(300); await s.cek(`${cikti}/telefon-yatay.jpg`);
    await s.boyut(390, 844, 2, true); await bekle(1500); const g = await s.deger(`return{canli:document.documentElement.classList.contains('canli'),s:document.querySelector('.film')._durum()}`); bak('dikeye dönünce film geri gelir', g.canli && g.s.tur === 'telefon' && g.s.genis > 300, JSON.stringify({ canli: g.canli, tur: g.s.tur, genis: g.s.genis })); await bekle(400); await s.cek(`${cikti}/telefon-geri.jpg`);
  },
  async dar() {
    const s = await t.sekme({ en: 320, boy: 568, tel: true, dpr: 2 }); await s.git(A, 200); await hazir(s);
    for (const v of [0, 1, 3, 5]) {
      await s.deger(`document.querySelector('.film')._durum(${v})`); await bekle(1300); await s.cek(`${cikti}/dar-${v}.jpg`);
      const o = await s.deger(`const u=document.querySelector('.ust').getBoundingClientRect().bottom,y=document.querySelector('.yuz.acik'),r=y.getBoundingClientRect(),n=document.querySelector('.ray').getBoundingClientRect();const e=[...y.querySelectorAll('h1,h2,p,a')].map(x=>x.getBoundingClientRect());return{ust:Math.round(r.top-u),alt:Math.round(n.top-r.bottom),sag:Math.round(320-Math.max(...e.map(x=>x.right)))}`);
      bak(`320×568 durak ${v}: yazı başlıkla ve alttaki sırayla çakışmaz`, o.ust >= 0 && o.alt >= 0 && o.sag >= 0, JSON.stringify(o));
    }
  },
  async yenileme() {
    const s = await t.sekme(); await s.git(A + '#sundurma', 200); await hazir(s); const o = await otur(s, 4); bak('adresle açılış #sundurma', o.acik === 'sundurma', JSON.stringify(o));
    const y = new Promise(r => { const k = s.dinle(m => { if (m.method === 'Page.loadEventFired') { k(); r(); } }); }); await s.c('Page.reload'); await y; await hazir(s); const g = await otur(s, 4); bak('yenileyince aynı durak', g.acik === 'sundurma', JSON.stringify(g));
    /* ekran kartı bağlantısı kopar ve geri gelir */
    await s.deger(`const gl=document.querySelector('.tuval').getContext('webgl2');window.kop=gl.getExtension('WEBGL_lose_context');kop.loseContext()`); await bekle(500);
    const k = await s.deger(`return document.querySelector('.tuval').classList.contains('hazir')`); await s.cek(`${cikti}/gl-kopuk.jpg`); await s.deger(`kop.restoreContext();const b=performance.now();while(performance.now()-b<9000&&!document.querySelector(".tuval").classList.contains("hazir"))await new Promise(r=>setTimeout(r,50));window.donus=Math.round(performance.now()-b)`); await bekle(900); const h = await s.deger(`return{donus:window.donus,h:document.querySelector(".tuval").classList.contains("hazir"),s:document.querySelector('.film')._durum().s,hazir:document.querySelector('.film')._durum().hazir}`);
    bak('WebGL kopunca kapak görüntüsüne döner, geri gelince sürer', !k && h.h && h.hazir[4], JSON.stringify(h)); await s.cek(`${cikti}/gl-geri.jpg`);
    await s.deger(`document.querySelectorAll('.ray a')[4].click()`); const z = await otur(s, 5); bak('bağlantı geri gelince film yine oynar', z.acik === 'saha' && z.film, JSON.stringify(z));
  },
  async sakin() {
    const s = await t.sekme({ medya: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await s.git(A, 1200);
    const o = await s.deger(`return{canli:document.documentElement.classList.contains('canli'),tuval:getComputedStyle(document.querySelector('.tuval')).display,kart:[...document.querySelectorAll('.asamalar li')].map(l=>+(getComputedStyle(l).opacity)).join(),dolu:getComputedStyle(document.querySelector('.ust')).backgroundColor,ray:getComputedStyle(document.querySelector('.ray')).display,film:performance.getEntriesByType('resource').filter(r=>/\\.bin/.test(r.name)).length}`);
    bak('azaltılmış hareket: düz düzen, film inmez', !o.canli && o.tuval === 'none' && o.kart === '1,1,1,1,1' && o.ray === 'none' && o.dolu !== 'rgba(0, 0, 0, 0)' && !o.film, JSON.stringify(o)); await s.cek(`${cikti}/sakin.jpg`);
    await s.deger(`document.querySelectorAll('.asamalar img').forEach(i=>i.loading='eager');document.querySelector('.asamalar').scrollIntoView({behavior:'instant'})`); await bekle(1500); await s.cek(`${cikti}/sakin-kart.jpg`);
  },
  async betiksiz() {
    const s = await t.sekme({ js: false }); await s.git(A, 1200); await s.cek(`${cikti}/betiksiz.jpg`);
    const { root } = await s.c('DOM.getDocument', { depth: 0 }), { nodeId } = await s.c('DOM.querySelector', { nodeId: root.nodeId, selector: 'html' }), { attributes } = await s.c('DOM.getAttributes', { nodeId }); bak('betik kapalı: düz düzen', !attributes.join().includes('canli'), attributes.join('='));
  },
  async tasarruf() {
    const s = await t.sekme(); await s.c('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(NetworkInformation.prototype,'saveData',{get:()=>true})` }); await s.git(A, 900);
    const o = await s.deger(`return{canli:document.documentElement.classList.contains('canli'),film:performance.getEntriesByType('resource').filter(r=>/\\.bin/.test(r.name)).length}`); bak('veri tasarrufu: düz düzen, film inmez', !o.canli && !o.film, JSON.stringify(o));
  },
  async webglYok() {
    const s = await t.sekme(); await s.c('Page.addScriptToEvaluateOnNewDocument', { source: `const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){return t==='webgl2'?null:g.apply(this,arguments)}` }); await s.git(A, 300); await s.deger(`const b=performance.now();while(performance.now()-b<8000&&document.documentElement.classList.contains('canli'))await new Promise(r=>setTimeout(r,50))`);
    const o = await s.deger(`return{canli:document.documentElement.classList.contains('canli'),dolu:document.querySelector('.ust').classList.contains('dolu')}`); bak('WebGL açılamazsa düz düzen', !o.canli && o.dolu, JSON.stringify(o));
  },
  /* kare çözülemiyorsa ve film dosyası inmiyorsa duraklar birbirine erir */
  async cozucuYok() { await filmsiz('kare çözücü yok', s => s.c('Page.addScriptToEvaluateOnNewDocument', { source: `delete window.VideoDecoder` })); },
  async dosyaYok() { await filmsiz('film dosyası inmiyor', s => s.c('Network.setBlockedURLs', { urls: ['*/img/film/*'] })); },
};
const filmsiz = async (ad, kur) => {
  const s = await t.sekme(); await kur(s); await s.git(A, 200); await hazir(s); await s.deger(`document.querySelectorAll('.ray a')[0].click()`); await bekle(1500); await s.cek(`${cikti}/${ad.split(' ')[1]}-yok.jpg`);
  const o = await otur(s, 1); bak(`${ad}: durağa erir`, Math.abs(o.s - 1) < .01 && o.acik === 'liman' && o.keskin === 1, JSON.stringify(o)); await s.deger(`document.querySelectorAll('.ray a')[1].click()`); const p = await otur(s, 2); bak(`${ad}: sonraki durak da gelir`, p.acik === 'konut', JSON.stringify(p));
};
const secim = { a: ['baglanti', 'klavye'], d: ['oynat', 'oynatAradan'], e: ['geri', 'tuslar'], b: ['boyut', 'telefonDonus', 'dar', 'yenileme'], c: ['sakin', 'betiksiz', 'tasarruf', 'webglYok', 'cozucuYok', 'dosyaYok'] };
const sira = testler[grup] ? [grup] : [...grup].flatMap(g => secim[g]), isci = async () => { for (let ad; (ad = sira.shift());) try { await testler[ad](); } catch (e) { bak(ad + ' testi çalışmadı', false, e.message.slice(0, 200)); } };
try { await Promise.all(/^[de]$/.test(grup) ? [isci()] : [isci(), isci()]); } finally { await t.kapat(); }
console.log(sonuc.join('\n')); console.log(sonuc.filter(x => x.startsWith('KALDI')).length, 'sorun /', sonuc.length);
