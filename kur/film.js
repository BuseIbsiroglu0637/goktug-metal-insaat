/* Giriş filmi: kaydırdıkça kurulan yapılar (WebGL2 + WebCodecs, kütüphanesiz).
   - Film beş aralıktır: açılıştan limana, konuta, çelik çatıya, sundurmaya ve bütün sahaya. Her aralık tek dosyadır (img/film/*.bin): başında
     kare boyları, ardından sıkıştırılmış kareler. Video oynatılmaz; bulunulan konumun kareleri çözülüp ekran kartında tek tek çizilir.
     Bu yüzden film ileri de geri de aynı akıcılıkta gider.
   - Kaydırma yalnızca hedefi verir; film o hedefi bir yayla izler. Yol boyunca her ekran yenilemesinde eşit sayıda kare ilerler, bu yüzden
     40, 60, 90 ya da 120 Hz ekranda da adımları eşittir. Tekerleğin adımları kesintisiz harekete dönüşür.
   - Kaydırma iki durağın arasında bırakılırsa sayfa konumu sonraki durağa alınır. Sahne yapışık olduğu için bu görünmez, film durağa kadar akar.
   - Durakta filmin üstüne o anın keskin görüntüsü gelir.
   - Kare çözülemiyor ya da ağ yetişmiyorsa duraklar birbirine erir. WebGL yoksa, hareket azaltılmışsa, veri tasarrufu açıksa ya da ekran çok
     kısaysa sayfa düz düzende kalır (stil.css). */
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const kok = document.documentElement, film = $('.film'), perde = $('.perde', film), tuval = $('.tuval', film), ust = $('.ust');
/* Başlık, filmin üstündeyken saydamdır */
const baslikAyari = () => ust.classList.toggle('dolu', !kok.classList.contains('canli') || scrollY > film.offsetTop + film.offsetHeight - ust.offsetHeight - 2);
const sik = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yumusak = (a, b, x) => { const t = sik((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const KUYRUK = .25;          /* son durağın sonundaki pay */
const YAY = 5.4;             /* filmin hedefi izleme sertliği */
const YUVA = 28;             /* ekran kartında tutulan kare sayısı; iki kare grubundan az olmamalı */
const ORAN = { genis: 16 / 9, telefon: 2 / 3 };
const DAR = matchMedia('(max-aspect-ratio: 4/5)');   /* dar ekranda telefon filmi; kapak görüntüsünün seçildiği yerle aynı ölçüt */
const DIKEY_YER = .45;       /* geniş film üstten ve alttan kırpılırken ortalanan yer (stil.css'teki object-position ile aynı) */
/* Telefonda her durağın görünmesi gereken kuşağı, film yüksekliğine oranla: yazı bu kuşağı örtecekse film yukarı kayar */
const KUSAK = [[.25, .55], [.06, .73], [.17, .93], [.03, .68], [.18, .7], [.26, .82]];

const KOSE = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;
/* yer: filmin sahnedeki yeri (x, y, en, boy). pay: sonraki kareye ve keskin görüntüye karışım. bitis: filmin alttan laciverte döndüğü aralık.
   gl4: yazının gölgesi. Geniş ekranda sol alt köşeden (güç, en, boy, köşenin dolgunluğu), dar ekranda yazının üst kenarından aşağı (güç, -, üst kenar, 1) */
const BOYA = `#version 300 es
precision highp float;
in vec2 v; out vec4 cikti;
uniform sampler2D f0,f1,kes;
uniform vec4 yer,gl4;
uniform vec2 pay,bitis,piksel;
uniform float kara,z;
const vec3 GECE=vec3(.043,.078,.125);
vec3 al(sampler2D t,vec2 p){ vec2 d=piksel*.25; return .25*(texture(t,p+d).rgb+texture(t,p-d).rgb+texture(t,p+vec2(d.x,-d.y)).rgb+texture(t,p+vec2(-d.x,d.y)).rgb); }
void main(){
  vec2 p=(v-yer.xy)/yer.zw; vec3 c=vec3(0.);
  if(pay.y<1.){ c=al(f0,p); if(pay.x>0.) c=mix(c,al(f1,p),pay.x); }
  if(pay.y>0.) c=mix(c,texture(kes,p).rgb,pay.y);
  vec2 w=v-.5; c*=1.-dot(w,w)*.18;
  c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+z,vec2(.06711056,.00583715))))-.5)*.014;
  c=mix(c,GECE,smoothstep(bitis.x,bitis.y,v.y));
  float n=2.+4.*gl4.w,g=gl4.w>.5?smoothstep(0.,1.,(v.y-gl4.z)/.1+.9):1.-smoothstep(.24,1.,pow(pow(v.x/gl4.y,n)+pow((1.-v.y)/gl4.z,n),1./n));
  c=mix(c,vec3(.031,.055,.09),gl4.x*.94*g);
  cikti=vec4(mix(c,GECE,kara),1.);
}`;

function filmKur() {
  const gl = tuval.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const kapak = $('.gorus img', perde), kartlar = $$('.asamalar > li', film), yuz = [$('.giris', film), ...kartlar];
  const ray = $$('.ray a', film), dolu = ray.map(a => $('i', a)), dur = $('.dur', film);
  const N = kartlar.length, KARE = film.dataset.kare.split(' ').map(Number);
  /* Kareler tek bir sırada sayılır; komşu iki aralık ortak durağın karesini paylaşır. T: aralığın ilk karesi */
  const T = KARE.reduce((l, n) => [...l, l.at(-1) + n - 1], [0]);
  const asama = s => sik(Math.floor(s), 0, N - 1), duraktaMi = s => Math.abs(s - Math.round(s)) < 1e-4;
  const kareye = s => { const k = asama(s); return T[k] + sik(s - k) * (KARE[k] - 1); };
  const konuma = g => { let k = N - 1; while (k && T[k] > g) k--; return k + (g - T[k]) / (KARE[k] - 1); };

  /* ---- WebGL ---- */
  let P, bos, glHazir = false, acik = false;
  const doku = (kucult = false) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [a, d] of [[gl.TEXTURE_MIN_FILTER, kucult ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, d);
    return t;
  };
  const kurGL = async () => {
    glHazir = false; const kosut = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram();   /* bağlantı kopup gelince uzantı yeniden istenir */
    for (const [tur, kod] of [[gl.VERTEX_SHADER, KOSE], [gl.FRAGMENT_SHADER, BOYA]]) { const s = gl.createShader(tur); gl.shaderSource(s, kod); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    while (kosut && !gl.isContextLost() && !gl.getProgramParameter(p, kosut.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16));
    if (gl.isContextLost()) return;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' '));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
    P = { p, u };
    gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const y = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(y); gl.vertexAttribPointer(y, 2, gl.FLOAT, false, 0, 0);
    bos = doku(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([11, 20, 32, 255]));
    gl.useProgram(p); gl.uniform1i(u.f0, 0); gl.uniform1i(u.f1, 1); gl.uniform1i(u.kes, 2); glHazir = true;
  };

  /* ---- ölçüler ---- */
  let en = 1, boy = 1, genis = 1, yuksek = 1, tur = null, tepe = 0, adim = 1, olcek = 1, kirli = true, KAY = [], kapakBoy = 1;
  const olc = () => {
    const w = perde.clientWidth, h = perde.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (w * h))) * olcek, eski = adim > 1 ? ham() : 0;
    en = w; boy = h; genis = Math.round(w * d); yuksek = Math.round(h * d); kapakBoy = kapak.offsetHeight;
    if (tuval.width !== genis || tuval.height !== yuksek) { tuval.width = genis; tuval.height = yuksek; }
    const t = DAR.matches ? 'telefon' : 'genis';
    if (t !== tur) { tur = t; bosalt(); cozucuKapat(); acik = false; tuval.classList.remove('hazir'); }
    yuz.forEach((y, k) => {   /* gölge, yazının gerçek yüksekliği ve sağ kenarı kadar yer kaplar */
      const alt = parseFloat(getComputedStyle(y).bottom); y._ust = (y.offsetParent.offsetHeight - alt - y.offsetHeight) / h; y._h = Math.min(1.1, 1 - y._ust + (k ? .32 : .26));
      const sag = Math.max(...$$('h1,h2,p', y).map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; })); y._w = Math.min(1.1, sag / w + (y.matches('.giris') ? .47 : .38));
    });
    /* ilk duraktaki yer kapak görüntüsünden okunur ki tuval açılırken görüntü kıpırdamasın */
    const fb = w / ORAN.telefon, bas = ust.offsetHeight; KAY = yuz.map((y, k) => { if (!k) return kapak.offsetTop; const [a, b] = KUSAK[k]; return Math.min(0, Math.max(y._ust * h - 14 - b * fb, bas * .45 - a * fb)); });
    const a = $('.durak', film).offsetTop; tepe = film.getBoundingClientRect().top + scrollY;
    if (a !== adim) { adim = a; if (eski > 0 && eski < N + KUYRUK) sicra(eski); }   /* ekran döndüğünde aynı aşamada kal */
    kirli = true; uyan(); if (calisiyor) { yaz(); ciz(); }   /* tuvalin boyu değişince içi silinir; boş kare görünmesin */
  };
  /* telefonda karenin alt kenarının karardığı aralık, durak başına; çatı durağında zemin 0,82'den sonra bulanık */
  const SOLMA = [[.74, 1], [.74, 1], [.74, 1], [.64, .82], [.74, 1], [.74, 1]];
  const yer = new Float32Array(4), bitis = new Float32Array(2);
  const kadraj = () => {
    if (tur === 'telefon') {
      const k = asama(s), fb = en / ORAN.telefon, y = KAY[k] + (KAY[k + 1] - KAY[k]) * yumusak(0, 1, s - k);
      const o = yumusak(0, 1, s - k), [a, b] = SOLMA[k].map((v, i) => v + ((SOLMA[k + 1] ?? SOLMA[k])[i] - v) * o);
      yer.set([0, y / boy, 1, fb / boy]); bitis.set([(y + fb * a) / boy, (y + fb * b - 1) / boy]);
    } else {
      const fb = Math.max(kapakBoy, en / ORAN.genis), fw = fb * ORAN.genis;
      yer.set([(en - fw) / 2 / en, (kapakBoy - fb) * DIKEY_YER / boy, fw / en, fb / boy]); bitis.set(kapakBoy < boy - 1 ? [kapakBoy * .74 / boy, (kapakBoy - 1) / boy] : [2, 3]);
    }
  };

  /* ---- hedef ---- */
  let s = 0, hiz = 0, kara = 0, karar = 0, yon = 1, sonY = scrollY, sonAn = 0, parmak = 0, kaydirdi = false, sabit = null, tut = null;
  const ham = () => { const h = sik((scrollY - tepe) / adim, 0, N + KUYRUK), k = Math.round(h); return Math.abs(h - k) * adim < 1.5 ? k : h; };   /* tarayıcı konumu piksele yuvarlar */
  const sicra = k => { scrollTo({ top: tepe + k * adim, behavior: 'instant' }); sonY = scrollY; tut = null; uyan(); };
  const hedefBul = simdi => {
    if (tut !== null) return tut;
    let h = ham();
    if (simdi - sonAn > 170 && !parmak) { const j = Math.floor(h), u = h - j; if (j < N && (yon > 0 ? u > .17 && u < .9 : u > .1 && u < .84)) { sicra(yon > 0 ? j + 1 : j); h = ham(); } }
    return konuma(Math.round(kareye(Math.min(h, N))));   /* film hep tam bir karede durur, iki karenin arasında kalmaz */
  };
  const kaydi = () => {
    const fark = scrollY - sonY; if (!fark) return;
    yon = Math.sign(fark); sonY = scrollY; sonAn = performance.now(); kaydirdi = true; tut = null; uyan();
  };

  /* İnmeyen dosya sahne ekrandayken yeniden istenir; ara her denemede iki katına çıkar (4 sn … 1 dk) */
  const aralar = new Map(), tekrarSuresi = ad => { const n = (aralar.get(ad) ?? 0) + 1; aralar.set(ad, n); return Math.min(64e3, 2e3 * 2 ** n); };
  const enCok = (soz, sure) => Promise.race([soz, new Promise(r => setTimeout(r, sure))]);   /* yanıtsız kalan istek filmi bekletmez */

  /* ---- keskin durak görüntüleri ---- */
  const keskin = [film.dataset.ilk, ...kartlar.map(l => l.dataset.gorsel)].map(ad => ({ ad, doku: null, soz: null }));
  const keskinYukle = k => {
    const K = keskin[k]; if (!K || K.doku || K.soz) return K?.soz;
    const t = tur; return K.soz = (async () => {
      try {
        await enCok(kapak.decode().catch(() => {}), 2500); let kaynak = kapak;
        if (k || !kapak.naturalWidth || kapak.naturalWidth > kapak.naturalHeight !== (t === 'genis')) {   /* ilk durağın görüntüsü kapağın kendisi */
          const wler = film.dataset[t].split(' ').map(Number), w = wler.find(x => x >= yer[2] * genis * .92) ?? wler.at(-1);
          const c = await fetch(`img/${K.ad}${t === 'telefon' ? '-d' : ''}-${w}.${/\.avif/.test(kapak.currentSrc) ? 'avif' : 'webp'}`); if (!c.ok) throw new Error(c.status); kaynak = await c.blob();
        }
        const b = await createImageBitmap(kaynak); if (t !== tur || gl.isContextLost()) { b.close(); return; }
        K.doku = doku(true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); b.close();
      } catch { if (t === tur) setTimeout(() => { K.soz = null; uyan(); }, tekrarSuresi(K.ad)); return; }
      kirli = true; uyan();
    })();
  };

  /* ---- film dosyaları ---- */
  const dosya = {}; for (const t in ORAN) dosya[t] = KARE.map((n, k) => ({ t, k, n, veri: null, inen: 0, bas: [], boy: [], grup: [], istek: false, bitti: false, tekrar: 0 }));
  const basligiCoz = (B, p) => {
    if (p.length < 14) return;
    const g = new DataView(p.buffer, p.byteOffset, p.length); if (g.getUint32(0) !== 0x47464D31) throw new Error('film dosyası değil');
    const [w, h, n, a, t] = [4, 6, 8, 10, 12].map(i => g.getUint16(i, true)), i = 14 + a + t + (-(14 + a + t) & 3); let o = i + n * 4; if (p.length < o) return;
    B.ayar = { codec: String.fromCharCode(...p.subarray(14, 14 + a)), codedWidth: w, codedHeight: h, ...(t ? { description: p.slice(14 + a, 14 + a + t) } : {}) };
    for (let j = 0; j < n; j++) { const x = g.getUint32(i + j * 4, true); if (x >>> 31) B.grup.push(j); B.bas.push(o); B.boy.push(x & 0x7fffffff); o += x & 0x7fffffff; }
    B.grup.push(n); B.veri = new Uint8Array(o); B.veri.set(p); B.inen = p.length;
  };
  const indir = async B => {
    if (B.istek || B.bitti || performance.now() < B.tekrar) return; B.istek = true;
    try {
      const c = await fetch(`img/film/${B.t}-${B.k}.bin?v=${film.dataset.surum}`); if (!c.ok) throw new Error(c.status);
      const o = c.body.getReader(); let on = new Uint8Array(0); Object.assign(B, { veri: null, inen: 0, bas: [], boy: [], grup: [] });
      for (;;) {
        const { done, value } = await o.read(); if (done) break;
        if (B.veri) { B.veri.set(value, B.inen); B.inen += value.length; } else { const p = new Uint8Array(on.length + value.length); p.set(on); p.set(value, on.length); on = p; basligiCoz(B, on); }
        uyan();
      }
      if (!B.veri || B.inen < B.veri.length) throw new Error('eksik indi'); B.bitti = true;
    } catch { const ara = tekrarSuresi(B); B.tekrar = performance.now() + ara; setTimeout(uyan, ara + 100); }
    B.istek = false; uyan();
  };
  /* Sıra: üstünde bulunulan aralık, gidiş yönündeki komşusu, gerideki. Ziyaretçi kaydırmadan yalnızca ilk ikisi iner. */
  const indirme = h => {
    const g = h < s, k = sik(g ? Math.ceil(s) - 1 : Math.floor(s), 0, N - 1), d = g ? -1 : 1; keskinYukle(Math.round(h));
    for (const j of [k, k + d, k - d, k + 2 * d]) {
      if (j < 0 || j >= N || !kaydirdi && j > Math.max(1, k)) continue;
      keskinYukle(j); keskinYukle(j + 1); if (!filmVar) continue;
      const B = dosya[tur][j]; if (!B.bitti) { indir(B); return; }
    }
  };

  /* ---- kare çözme ---- */
  /* Uzun bir ziyarette tek tük hata olağandır (ekran kartı yeniden başlar, tarayıcı gizli sekmenin çözücüsünü alır). On saniye içinde üç hata filmi kapatır, ikincide yazılım çözücüsü denenir. */
  let hataAn = -1e9; const hataSay = () => { const an = performance.now(); hata = an - hataAn < 1e4 ? hata + 1 : 1; hataAn = an; if (hata > 2) filmVar = false; };
  let filmVar = 'VideoDecoder' in window && 'EncodedVideoChunk' in window, cozucu = null, ayar = null, hata = 0, aranan = new Set();
  const bellek = new Map(), yuvalar = [], ucan = new Set();
  const cozucuKapat = () => { if (cozucu && cozucu.state !== 'closed') cozucu.close(); cozucu = null; ucan.clear(); };
  const bosalt = () => { bellek.clear(); yuvalar.forEach(y => { y.g = -1; }); serbest = sonYuva = null; keskin.forEach(k => { if (k.doku) gl.deleteTexture(k.doku); k.doku = k.soz = null; }); };
  const kareGeldi = f => {
    const g = f.timestamp; ucan.delete(g);
    if (!gl.isContextLost() && !bellek.has(g) && (aranan.has(g) || yuvalar.length < YUVA)) {
      let y = null;
      if (yuvalar.length < YUVA) yuvalar.push(y = { doku: doku(), g: -1 });
      else { let u = -1; const p = kareye(s); for (const x of yuvalar) { const d = x.g < 0 ? 1e9 : aranan.has(x.g) || x === serbest?.yuva ? -1 : Math.abs(x.g - p); if (d > u) { u = d; y = x; } } }   /* gereksiz karelerin en uzağının yerine yazılır */
      if (y) { bellek.delete(y.g); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, y.doku); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); y.g = g; bellek.set(g, y); if (Math.abs(g - kareye(s)) < 2) kirli = true; }
    }
    f.close(); uyan();
  };
  const cozucuAc = B => {
    if (cozucu?.state === 'configured' && ayar.codec === B.ayar.codec && String(ayar.description) === String(B.ayar.description)) return;
    if (!cozucu || cozucu.state === 'closed') cozucu = new VideoDecoder({ output: kareGeldi, error: () => { cozucu = null; ucan.clear(); hataSay(); uyan(); } });
    cozucu.configure({ ...B.ayar, optimizeForLatency: true, colorSpace: { primaries: 'bt709', transfer: 'iec61966-2-1', matrix: 'bt709', fullRange: false }, ...(hata > 1 ? { hardwareAcceleration: 'prefer-software' } : {}) }); ayar = B.ayar;
  };
  /* Bulunulan kare grubu ile gidiş yönündeki komşusu bellekte tutulur; durakta iki yan da hazırdır. */
  const planla = h => {
    const D = dosya[tur], k = asama(s), B = D[k]; if (!filmVar || !B.veri) return;
    const g = kareye(s), i = Math.min(Math.floor(g + 1e-4) - T[k], B.n - 1), j = B.grup.findIndex((b, q) => i >= b && i < B.grup[q + 1]);
    const ileri = j + 2 < B.grup.length ? [k, j + 1] : D[k + 1]?.veri ? [k + 1, 0] : null, geri = j ? [k, j - 1] : D[k - 1]?.veri ? [k - 1, D[k - 1].grup.length - 2] : null;
    const y = Math.abs(h - s) > 1e-4 ? Math.sign(h - s) : 0, liste = [[k, j], y > 0 ? ileri : y < 0 ? geri : (i - B.grup[j] > 5 ? ileri : geri) ?? ileri].filter(Boolean);
    /* komşu grup yalnızca iki aralığın paylaştığı durak karesiyse onun ötesindeki grup da istenir, yoksa film durakta bekler */
    const e = liste[1]; if (e && D[e[0]].grup[e[1] + 1] - D[e[0]].grup[e[1]] < 2) { if (e === geri) liste.push([e[0], e[1] - 1]); else if (D[e[0] + 1]?.veri) liste.push([e[0] + 1, 0]); }
    aranan = new Set(); for (const [k, j] of liste) for (let q = D[k].grup[j]; q < D[k].grup[j + 1]; q++) aranan.add(T[k] + q);
    for (const [k, j] of liste) {
      const B = D[k], a = B.grup[j], b = B.grup[j + 1]; if (B.inen < B.bas[b - 1] + B.boy[b - 1]) continue;
      let eksik = false; for (let q = a; q < b && !eksik; q++) { const x = T[k] + q; eksik = !bellek.has(x) && !ucan.has(x) && !(y > 0 && x < g - 1) && !(y < 0 && x > g + 1); } if (!eksik) continue;
      try {
        cozucuAc(B); for (let q = a; q < b; q++) { ucan.add(T[k] + q); cozucu.decode(new EncodedVideoChunk({ type: q === a ? 'key' : 'delta', timestamp: T[k] + q, data: B.veri.subarray(B.bas[q], B.bas[q] + B.boy[q]) })); }
        cozucu.flush().then(() => { for (let q = a; q < b; q++) ucan.delete(T[k] + q); }, () => {});
      } catch { cozucuKapat(); hataSay(); }
    }
  };

  /* ---- ilerleme ---- */
  let tikali = 0, tikaliToplam = 0, serbest = null, sonYuva = null, keskinPay = 0;
  const uclar = () => { const a = Math.floor(serbest.s0 + 1e-6), b = Math.ceil(serbest.s0 - 1e-6); return a === b ? [a - 1, a + 1] : [a, b]; };
  /* Film, çözülmüş son kareden öteye geçmez. Kare uzun süre gelmezse ya da film yolda sık sık beklerse o aralık filmsiz geçilir: eldeki görüntü durağın görüntüsüne erir. */
  const ilerle = (yeni, simdi) => {
    if (serbest) { const [a, b] = uclar(); if (yeni <= a || yeni >= b) { serbest = null; tikali = simdi; } return yeni; }
    const g0 = kareye(s), g1 = kareye(yeni); let g = g1;
    if (g1 > g0) { for (let j = Math.floor(g0) + 1; j <= Math.ceil(g1); j++) if (!bellek.has(j)) { g = Math.max(g0, j - 1); break; } }
    else for (let j = Math.ceil(g0) - 1; j >= Math.floor(g1); j--) if (!bellek.has(j)) { g = Math.min(g0, j + 1); break; }
    if (g === g1) { tikali = 0; return yeni; }
    if (!tikali || g !== g0) tikali = simdi; else { tikaliToplam += yenileme; if (simdi - tikali > 120) hiz *= .8; }
    if (!filmVar || simdi - tikali > 900 || tikaliToplam > 1.6) serbest = { s0: s, yuva: Math.abs(s - Math.round(s)) < .01 ? null : sonYuva };
    return konuma(g);
  };
  /* Çizilecek görüntüler: [kare, sonraki kare, karışım, keskin görüntü, onun payı] */
  const kaynaklar = () => {
    if (serbest) {
      const [a, b] = uclar(), hedef = s >= serbest.s0 ? b : a, ilk = serbest.yuva?.doku ?? keskin[Math.round(serbest.s0)].doku, son = keskin[sik(hedef, 0, N)].doku;
      return [ilk, ilk, 0, son, son ? yumusak(.05, .8, Math.abs(s - serbest.s0) / Math.max(.05, Math.abs(hedef - serbest.s0))) : 0];
    }
    const g = kareye(s), i = Math.floor(g + 1e-4), d = keskin[Math.round(s)].doku; let A = bellek.get(i), B = bellek.get(i + 1);
    if (!A) {
      if (d && duraktaMi(s)) return [d, d, 0, d, 1];
      let m = 40; B = null; for (const [k, v] of bellek) if (Math.abs(k - g) < m) { m = Math.abs(k - g); A = v; } if (!A) return [d, d, 0, d, d ? 1 : 0];
    }
    /* yol hızında hep tek ve net bir kare; yavaşken iki komşu kare arasında kısa bir geçiş */
    const v = Math.abs(hiz) * (KARE[asama(s)] - 1) * yenileme, f = !B ? 0 : sik((g - i - .5) / Math.max(.04, .6 - .6 * v) + .5); B ??= A; sonYuva = f < .5 ? A : B;
    return [A.doku, B.doku, f, d, d ? keskinPay : 0];
  };
  const golge = new Float32Array([1, .7, .8, 0]); let kareNo = 0;
  const ciz = () => {
    const [f0, f1, f, d, dp] = kaynaklar(), u = P.u; if (!f0 && !dp) return;
    kadraj(); if (dp < 1) kareNo = (kareNo + 7) % 61; gl.viewport(0, 0, genis, yuksek); gl.useProgram(P.p);
    [f0, f1, d].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t ?? bos); });
    gl.uniform4fv(u.yer, yer); gl.uniform4fv(u.gl4, golge); gl.uniform2fv(u.bitis, bitis); gl.uniform2f(u.pay, f, dp); gl.uniform2f(u.piksel, 1 / (genis * yer[2]), 1 / (yuksek * yer[3])); gl.uniform1f(u.kara, kara); gl.uniform1f(u.z, kareNo);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (!acik) { acik = true; tuval.classList.add('hazir'); }
  };

  /* ---- yazılar ve alttaki ilerleme ---- */
  let suAn = -1;
  const yaz = () => {
    yuz.forEach((y, k) => {
      /* yazı, anlattığı kurulum sürerken gelir ve durakta kalır; bir sonrakinin kurulumu başlayınca gider */
      const gel = k ? yumusak(k - .68, k - .48, s) : 1, git = k < N ? yumusak(k + .15, k + .3, s) : 0, a = gel * (1 - git);
      if (y._a === a) return; y._a = a;
      y.style.opacity = Math.max(a, .001).toFixed(3);   /* sıfır olursa tarayıcı yazıyı ancak geçiş sırasında boyar, o an takılır */ y.style.transform = `translate3d(0,${((1 - gel - git) * 1.8).toFixed(2)}rem,0)`; y.classList.toggle('acik', a > .5);
    });
    const o = yuz.reduce((m, y) => y._a > m._a ? y : m), dar = tur === 'telefon'; golge.set([o._a, o._w, dar ? o._ust : o._h, dar ? 1 : o === yuz[0] ? 0 : .3]);
    dolu.forEach((d, k) => { d.style.transform = `scaleX(${sik(s - k).toFixed(4)})`; });
    const yeni = Math.min(N, Math.floor(s + .6));
    if (yeni !== suAn) { suAn = yeni; ray.forEach((a, k) => k + 1 === yeni ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')); film.classList.toggle('basta', !yeni); }
  };

  /* ---- döngü: yalnızca bir şey değişirken döner ---- */
  /* yenileme: ekranın yenilenme süresi (son karelerin ortancası). yolHizi: saniyede kare; yenileme hızının tam katı ya da tam böleni ki adımlar eşit olsun */
  let yenileme = 1 / 60, aralik = [];
  const yolHizi = () => { const r = 1 / yenileme; return r < 46 ? r * Math.ceil(56 / r) : r / Math.ceil(r / 76 - .02); };
  let calisiyor = false, son = 0, istek = 0, yavas = 0, bosta = 0, gorunur = true, oynat = false, durakAn = 0;
  const dongu = simdi => {
    const gecen = (simdi - son) / 1000; son = simdi;
    if (gecen > .003 && gecen < .5 && aralik.push(gecen) > 8) { yenileme = aralik.sort((a, b) => a - b)[4]; aralik = []; }
    /* tek bir takılmada film atlamaz, kaldığı yerden sürer; cihaz hep yavaşsa gerçek zamanı izler */
    const dt = Math.abs(gecen - yenileme) < yenileme * .3 ? yenileme : sik(gecen, 0, Math.max(.05, yenileme * 1.3));
    if (gecen > .036 && gecen < .25) { if (++yavas > 40 && olcek > .5) { olcek *= .8; yavas = 0; olc(); } } else yavas = Math.max(0, yavas - .5);   /* yavaş ekran kartında çözünürlük düşer */
    const h = sabit ?? hedefBul(simdi), uzak = Math.abs(h - s), s0 = s, k0 = kara;
    /* çok uzaktaki durağa film oynatılmaz: görüntü kararır, orada açılır */
    if (uzak > 2.5) karar ||= simdi;
    if (karar) { kara = Math.min(1, kara + dt / .16); if (kara === 1) { s = h; hiz = tikali = 0; serbest = null; if (keskin[Math.round(h)].doku || bellek.has(Math.floor(kareye(h) + 1e-4)) || simdi - karar > 2200) karar = 0; } }
    else if (kara > 0) kara = Math.max(0, kara - dt / .42);
    if (kara < 1) {
      /* kritik sönümlü yay: yumuşak kalkar, yol hızını aşmaz, hedef uzaksa o hızın iki ya da üç katına çıkar */
      const w = YAY, kare = KARE[asama(s)] - 1, yol = yolHizi(), enHiz = yol / kare * Math.min(yol > 62 ? 2 : 3, Math.round(1 + Math.max(0, uzak - .8) * 2)); let yeni = s;
      for (let kalan = dt; kalan > 1e-6; kalan -= .05) {
        const d = Math.min(kalan, .05); let iv = w * w * (h - yeni) - 2 * w * hiz; if (iv * hiz >= 0) iv = sik(iv, -enHiz / .3, enHiz / .3);
        hiz = sik(hiz + iv * d, -enHiz, enHiz); yeni = sik(yeni + hiz * d, 0, N);
      }
      if (Math.abs(h - yeni) < .3 / kare && Math.abs(hiz) < .04) yeni = h;
      if (yeni !== s) s = ilerle(yeni, simdi);
      if (s === h) { hiz = tikali = tikaliToplam = 0; if (serbest) { serbest = null; if (duraktaMi(s)) keskinPay = 1; } }
    }
    const eskiPay = keskinPay; keskinPay = duraktaMi(s) && keskin[Math.round(s)].doku ? Math.min(1, keskinPay + dt / .35) : Math.max(0, keskinPay - dt / .12);
    planla(h); indirme(h);
    if (oynat) { if (s !== h || kara) durakAn = simdi; else if (h >= N) oynatAyari(false); else if (simdi - durakAn > (h ? 2600 : 500)) { yon = 1; sicra(Math.floor(h + 1e-4) + 1); } }
    const degisti = s !== s0 || kara !== k0 || s !== h || hiz || kara || karar || keskinPay !== eskiPay || kirli; kirli = false;
    if (degisti) { yaz(); ciz(); }
    bosta = degisti || oynat || parmak || simdi - sonAn < 400 || ucan.size ? 0 : bosta + 1;
    istek = bosta > 20 ? 0 : requestAnimationFrame(dongu);
  };
  const uyan = () => { bosta = 0; if (calisiyor && !istek) { son = performance.now(); istek = requestAnimationFrame(dongu); } };
  const ayarla = () => {
    const canli = kok.classList.contains('canli'), olsun = glHazir && canli && gorunur && !document.hidden && !gl.isContextLost();
    if (!canli) yuz.forEach(y => { y.style.opacity = y.style.transform = ''; y._a = undefined; });   /* düz düzende yazılar kendi yerinde ve görünür */
    if (olsun === calisiyor) return; calisiyor = olsun;
    if (olsun) { kirli = true; uyan(); } else { cancelAnimationFrame(istek); istek = 0; if (oynat) oynatAyari(false); }
  };
  const oynatAyari = v => { oynat = v; durakAn = performance.now(); dur.classList.toggle('durdu', !v); dur.setAttribute('aria-label', v ? 'Akışı durdur' : 'Akışı oynat'); };

  /* ---- olaylar ---- */
  const birak = () => { if (oynat) oynatAyari(false); };
  addEventListener('scroll', kaydi, { passive: true });
  for (const o of ['touchstart', 'touchend', 'touchcancel']) addEventListener(o, e => { parmak = e.touches.length; sonAn = performance.now(); if (!dur.contains(e.target)) birak(); uyan(); }, { passive: true });
  addEventListener('wheel', birak, { passive: true });
  addEventListener('keydown', e => {
    if (/^(Arrow|Page|Home|End|Tab)/.test(e.key)) birak();
    /* boşluk ve sayfa tuşları: her basış bir durak (tarayıcının kendi adımı durak aralığına denk gelmez, durak atlar) */
    const d = e.key === 'PageDown' ? 1 : e.key === 'PageUp' ? -1 : e.key === ' ' ? (e.shiftKey ? -1 : 1) : 0; if (!d || !calisiyor || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.(e.key === ' ' ? '.ust,a,button' : '.ust')) return;
    const h = ham(), k = d > 0 ? Math.floor(h + .01) + 1 : Math.ceil(h - .01) - 1; if (k < 0 || k > N || h > N) return;
    e.preventDefault(); birak(); kaydirdi = true; yon = d; sicra(k);
  });
  document.addEventListener('visibilitychange', ayarla);
  new IntersectionObserver(l => { gorunur = l.at(-1).isIntersecting; ayarla(); }).observe(film);
  new ResizeObserver(olc).observe(perde); DAR.addEventListener('change', olc);
  ray.forEach((a, k) => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); birak(); kaydirdi = true; sicra(k + 1); }));
  /* Klavyeyle gelinen yazının durağına gidilir. Başka pencereden dönünce tarayıcı aynı odağı yeniden bildirir; o sayılmaz. */
  let terk = null; addEventListener('blur', () => { terk = document.activeElement; }); addEventListener('focus', () => setTimeout(() => { terk = null; }, 300));
  film.addEventListener('focusin', e => { if (e.target === terk) return; const k = yuz.indexOf(e.target.closest('.yuz')); if (k >= 0 && kok.classList.contains('canli') && Math.abs(ham() - k) > .3) sicra(k); });
  /* Oynat: film durak durak kendi ilerler. Durdurunca olduğu karede kalır; kaydırınca bırakır. */
  dur.addEventListener('click', () => {
    if (oynat) { oynatAyari(false); if (hiz) tut = konuma(Math.round(kareye(sik(s + hiz / YAY, 0, N)))); }
    else { kaydirdi = true; yon = 1; const y = tut ?? ham(); sicra(y >= N ? 0 : Math.floor(y + 1e-4) + 1); oynatAyari(true); }
    uyan();
  });
  tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); glHazir = acik = false; tuval.classList.remove('hazir'); ayarla();
    let n = 0; const z = setInterval(() => { if (glHazir) clearInterval(z); else if (document.hidden) n = 0; else if (++n > 3) { clearInterval(z); kok.classList.remove('canli'); ayarla(); baslikAyari(); } }, 1500);   /* bağlantı altı saniyede dönmezse düz düzene geçilir */
  });
  tuval.addEventListener('webglcontextrestored', async () => { try { await kurGL(); } catch { return; } yuvalar.length = 0; bosalt(); ayarla(); });

  return {
    async basla() { await kurGL(); olc(); s = Math.min(N, ham()); yaz(); kadraj(); await enCok(keskinYukle(Math.round(s)), 2500); s = Math.min(N, ham()); ayarla(); },
    olc, ayarla,
    /* ölçüm betikleri için: durum() okur, durum(2.5) filmi o karede tutar, durum(null) bırakır */
    durum: v => {
      if (v !== undefined) { sabit = v; if (v !== null) { s = v; hiz = 0; serbest = null; kaydirdi = true; } kirli = true; uyan(); }
      const g = Math.floor(kareye(s) + 1e-4);
      return { s, h: ham(), kara, olcek, genis, yuksek, tur, filmVar, serbest: !!serbest, kare: g, kareVar: bellek.has(g), bellek: bellek.size, keskinPay, oynat, donuyor: !!istek, hazir: keskin.map(k => !!k.doku), inen: tur ? dosya[tur].map(B => B.veri ? +(B.inen / B.veri.length).toFixed(2) : 0) : [] };
    },
  };
}

if (film && tuval) {
  let motor = null, aciliyor = false;
  const uygun = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 421px)');
  const olurMu = () => uygun.matches && CSS.supports('height', '1lvh') && !navigator.connection?.saveData;   /* kur.mjs'deki ilk betikle aynı koşul */
  /* Önce kapak görüntüsü ve yazı ekrana gelir, ekran kartı ondan sonra hazırlanır */
  const ac = async () => {
    aciliyor = true;
    try {
      await Promise.race([$('.gorus img', film).decode().catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r))));
      if (olurMu()) { const m = filmKur(); if (!m) throw new Error('WebGL2 yok'); await m.basla(); motor = m; m.ayarla(); }
    } catch (e) { motor = undefined; console.warn('Giriş filmi açılamadı:', e.message); }
    aciliyor = false; karar();
  };
  const karar = () => {
    const olur = olurMu(); kok.classList.toggle('canli', olur && motor !== undefined); baslikAyari();
    if (motor) { if (olur) motor.olc(); motor.ayarla(); } else if (olur && motor === null && !aciliyor) ac();
  };
  uygun.addEventListener('change', karar); addEventListener('scroll', baslikAyari, { passive: true }); addEventListener('resize', baslikAyari); karar();
  film._durum = v => motor?.durum(v);
}
