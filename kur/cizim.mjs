/* İzometrik çelik çizimleri. Noktalar metre cinsinden (x: boy, y: en, z: kot); ekrana burada izdüşürülür. */
const C = Math.cos(Math.PI / 6);
const y1 = n => (Math.round(n * 10) / 10).toString();

class Izo {
  constructor(olcek) { this.k = olcek; this.par = []; this.sira = 0; this.b = [1e9, 1e9, -1e9, -1e9]; }
  n([x, y, z = 0]) {
    const X = (x - y) * C * this.k, Y = (x + y) * 0.5 * this.k - z * this.k;
    this.gor(X, Y); return [X, Y];
  }
  gor(X, Y) { const b = this.b; b[0] = Math.min(b[0], X); b[1] = Math.min(b[1], Y); b[2] = Math.max(b[2], X); b[3] = Math.max(b[3], Y); }
  d(hatlar, kapali) {
    return hatlar.map(h => 'M' + h.map(p => { const [X, Y] = this.n(p); return y1(X) + ' ' + y1(Y); }).join('L') + (kapali ? 'Z' : '')).join('');
  }
  /* sinif: a ana taşıyıcı, b ikincil, c ince; çizilme sırası --s ile verilir */
  cizgi(sinif, hatlar, sira = this.sira++) {
    const uz = hatlar.map(h => h.map(p => this.n(p)).reduce((t, p, i, d) => i ? t + Math.hypot(p[0] - d[i - 1][0], p[1] - d[i - 1][1]) : 0, 0));
    const u = Math.min(1, Math.max(...uz) / uz.reduce((x, y) => x + y, 0) * 1.02).toFixed(3); /* en uzun parçanın toplamdaki payı */
    this.par.push(`<path class="${sinif}" pathLength="1" style="--s:${sira};--u:${u}" d="${this.d(hatlar)}"/>`); return this;
  }
  alan(sinif, cokgen) { this.par.push(`<path class="${sinif}" d="${this.d([cokgen], true)}"/>`); return this; }
  kutu(x0, x1, yy0, yy1, z0, z1, sinif = '') {
    const s = sinif ? ' ' + sinif : '';
    this.alan('f1' + s, [[x0, yy0, z1], [x1, yy0, z1], [x1, yy1, z1], [x0, yy1, z1]]);
    this.alan('f2' + s, [[x0, yy1, z0], [x1, yy1, z0], [x1, yy1, z1], [x0, yy1, z1]]);
    this.alan('f3' + s, [[x1, yy0, z0], [x1, yy1, z0], [x1, yy1, z1], [x1, yy0, z1]]);
    return this;
  }
  /* Ölçü çizgisi: p→q arası, kaydir kadar dışarı alınır; dis: yazı çizginin öbür yanında (dy yazı boyuyla büyür) */
  olcu(p, q, kaydir, id, ad, { ara = [], yer = 'orta', dis = false } = {}) {
    const ek = (a, k) => a.map((v, i) => v + kaydir[i] * k);
    const P = ek(p, 1), Q = ek(q, 1), [aX, aY] = this.n(P), [bX, bY] = this.n(Q);
    const uz = Math.hypot(bX - aX, bY - aY), ux = (bX - aX) / uz, uy = (bY - aY) / uz;
    const cent = ([X, Y]) => { const t = 6, c = Math.SQRT1_2, vx = (ux - uy) * c * t, vy = (uy + ux) * c * t; return `M${y1(X - vx)} ${y1(Y - vy)}L${y1(X + vx)} ${y1(Y + vy)}`; };
    const uclar = [p, ...ara, q];
    this.par.push(`<path class="olcu" d="${this.d([...uclar.map(u => [ek(u, .18), ek(u, 1.12)]), [P, Q]])}${uclar.map(u => cent(this.n(ek(u, 1)))).join('')}"/>`);
    let aci = Math.atan2(bY - aY, bX - aX) * 180 / Math.PI; if (aci > 90) aci -= 180; if (aci <= -90.01) aci += 180; if (Math.abs(aci - 90) < .5) aci = -90;
    const r = aci * Math.PI / 180;
    let it, jt, hiza = 'middle';
    if (yer === 'orta') {
      const y = dis ? -1 : 1, t = dis ? 16 : 0;
      it = (aX + bX) / 2 + Math.sin(r) * 9 * y; jt = (aY + bY) / 2 - Math.cos(r) * 9 * y;
      const gx = it - Math.sin(r) * t, gy = jt + Math.cos(r) * t; this.gor(gx - 14, gy - 14); this.gor(gx + 14, gy + 14);
    }
    else { /* kısa ölçü: yazı çizginin ucundan dışarı */
      const [eX, eY, yn] = yer === 'son' ? [bX, bY, 1] : [aX, aY, -1]; hiza = (ux * Math.cos(r) + uy * Math.sin(r)) * yn >= 0 ? 'start' : 'end';
      it = eX + ux * yn * 13 - Math.sin(r) * 5; jt = eY + uy * yn * 13 + Math.cos(r) * 5; this.gor(it + ux * yn * ad.length * 8.4, jt + uy * yn * ad.length * 8.4);
    }
    this.par.push(`<text class="etiket" transform="translate(${y1(it)} ${y1(jt)}) rotate(${y1(aci)})" text-anchor="${hiza}"${dis ? ' dy=".72em"' : ''} data-olcu="${id}">${ad}</text>`);
    return this;
  }
  /* 2B kılavuz oklu etiket */
  isaret(nokta, dx, dy, yazi, ad, hiza) {
    const [X, Y] = this.n(nokta), son = X + dx, yon = hiza ?? (dx < 0 ? 'end' : 'start'), kol = yon === 'end' ? -16 : 16;
    this.par.push(`<g class="isaret" data-parca="${ad}"><circle cx="${y1(X)}" cy="${y1(Y)}" r="3.4"/><path d="M${y1(X)} ${y1(Y)}L${y1(son)} ${y1(Y + dy)}h${kol}"/><text x="${y1(son + kol * 1.45)}" y="${y1(Y + dy + 6)}" text-anchor="${yon}">${yazi}</text></g>`);
    this.gor(son + kol * 1.45 + (yon === 'end' ? -1 : 1) * yazi.length * 10.4, Y + dy + (dy < 0 ? -12 : 12));
    return this;
  }
  svg(ad, { pay = 14, oran = 0, sinif = '' } = {}) {
    let [a, b, c, d] = this.b; a -= pay; b -= pay; c += pay; d += pay;
    let w = c - a, h = d - b;
    if (oran && w / h < oran) { const f = h * oran - w; a -= f / 2; w += f; } else if (oran && w / h > oran) { const f = w / oran - h; b -= f / 2; h += f; }
    return `<svg class="cizim${sinif ? ' ' + sinif : ''}" viewBox="${[a, b, w, h].map(v => Math.round(v)).join(' ')}" ${ad ? `role="img" aria-label="${ad}"` : 'aria-hidden="true" focusable="false"'}>${this.par.join('')}</svg>`;
  }
}
const dizi = (a, b, adim) => { const r = []; for (let v = a; v <= b + 1e-6; v += adim) r.push(+v.toFixed(3)); return r; };
const cember = (x, y, z, r, t0 = 0, t1 = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (t0 + (t1 - t0) * i / n) * Math.PI / 180; return [x, y + r * Math.cos(t), z + r * Math.sin(t)]; });

/* ---- Çelik çatı: makaslı hal ---- */
function makas(o) {
  const c = new Izo(23), L = 20, W = 11, H = 5.2, M = .55, T = 2.5, A = 5, N = 8, X = dizi(0, L, A);
  const ust = y => H + M + (T - M) * (1 - Math.abs(y - W / 2) / (W / 2)), Y = dizi(0, W, W / N);
  c.alan('zemin', [[-1.2, -1.2, 0], [L + 1.2, -1.2, 0], [L + 1.2, W + 1.2, 0], [-1.2, W + 1.2, 0]]);
  c.cizgi('a', X.flatMap(x => [[[x, 0, 0], [x, 0, H + M]], [[x, W, 0], [x, W, H + M]]]));
  c.cizgi('a', X.flatMap(x => [[[x, 0, H], [x, W, H]], [[x, 0, H + M], [x, W / 2, H + T], [x, W, H + M]]]));
  c.cizgi('b', X.flatMap(x => Y.slice(1, -1).map(y => [[x, y, H], [x, y, ust(y)]]).concat(Y.slice(0, -1).map((y, i) => i < N / 2 ? [[x, y, ust(y)], [x, Y[i + 1], H]] : [[x, y, H], [x, Y[i + 1], ust(Y[i + 1])]]))));
  c.cizgi('b', Y.map(y => [[-.5, y, ust(y) + .12], [L + .5, y, ust(y) + .12]]));
  c.cizgi('c', [[[0, W, 0], [A, W, H]], [[0, W, H], [A, W, 0]], [[0, 0, 0], [A, 0, H]], [[0, 0, H], [A, 0, 0]], [[L - A, W, 0], [L, W, H]], [[L - A, W, H], [L, W, 0]]]);
  if (o.olcu) {
    c.olcu([0, W, 0], [L, W, 0], [0, 2.3, 0], 'boy', 'Boy');
    c.olcu([L, W, 0], [L, 0, 0], [2.3, 0, 0], 'en', 'En');
    c.olcu([0, W, 0], [0, W, H + M], [-1.5, 1.5, 0], 'sacak', 'Saçak yüksekliği');
  }
  return c;
}
/* ---- Konut: üç katlı karkas ---- */
function karkas(o) {
  const c = new Izo(30), X = [0, 4, 8, 12], Y = [0, 4.2, 8.4], Z = [3, 6, 9], L = 12, W = 8.4;
  c.alan('zemin', [[-1, -1, 0], [L + 1, -1, 0], [L + 1, W + 1, 0], [-1, W + 1, 0]]);
  c.cizgi('a', X.flatMap(x => Y.map(y => [[x, y, 0], [x, y, 9]])));
  Z.forEach(z => c.cizgi('a', [...Y.map(y => [[0, y, z], [L, y, z]]), ...X.map(x => [[x, 0, z], [x, W, z]])]));
  c.cizgi('c', Z.flatMap(z => dizi(1, 11, 1).filter(x => x % 4).map(x => [[x, 0, z], [x, W, z]])).concat());
  c.cizgi('b', [0, 3, 6].flatMap(z => [[[4, W, z], [8, W, z + 3]], [[8, W, z], [4, W, z + 3]], [[L, 0, z], [L, 4.2, z + 3]], [[L, 4.2, z], [L, 0, z + 3]]]));
  if (o.olcu) {
    c.olcu([0, W, 0], [L, W, 0], [0, 1.8, 0], 'boy', 'Boy');
    c.olcu([L, W, 0], [L, 0, 0], [1.8, 0, 0], 'en', 'En');
    c.olcu([0, W, 0], [0, W, 9], [-1.1, 1.1, 0], 'kat', 'Kat adedi', { ara: [[0, W, 3], [0, W, 6]] });
  }
  return c;
}
/* ---- Sundurma: duvara konsol ---- */
function sundurma(o) {
  const c = new Izo(38), X = [0, 4, 8, 12], D = 3.6, z0 = 3.1, z1 = 3.45, L = 12;
  c.alan('zemin', [[-1.2, 0, 0], [L + 1.2, 0, 0], [L + 1.2, 5.2, 0], [-1.2, 5.2, 0]]);
  c.alan('duvar', [[-1.2, 0, 0], [L + 1.2, 0, 0], [L + 1.2, 0, 5.4], [-1.2, 0, 5.4]]);
  c.cizgi('c', [[[-1.2, 0, 0], [L + 1.2, 0, 0], [L + 1.2, 0, 5.4], [-1.2, 0, 5.4], [-1.2, 0, 0]], [[1.6, 0, 0], [1.6, 0, 2.3], [2.8, 0, 2.3], [2.8, 0, 0]], [[5, 0, 0], [5, 0, 2.6], [7.6, 0, 2.6], [7.6, 0, 0]], ...dizi(.4, 2.4, .4).map(z => [[5, 0, z], [7.6, 0, z]])]);
  c.cizgi('a', X.flatMap(x => [[[x, 0, z0 - .32], [x, D, z1 - .06], [x, D, z1 + .1], [x, 0, z0 + .12], [x, 0, z0 - .32]]]));
  c.cizgi('b', X.flatMap(x => [[[x, 0, 4.9], [x, 2.9, z1 + .02]], [[x - .16, 0, 4.7], [x + .16, 0, 4.7], [x + .16, 0, 5.1], [x - .16, 0, 5.1], [x - .16, 0, 4.7]]]));
  c.cizgi('b', dizi(.3, D, (D - .3) / 5).map(y => { const z = z0 + .12 + (z1 - z0 - .02) * y / D + .08; return [[-.5, y, z], [L + .5, y, z]]; }));
  c.cizgi('c', dizi(-.5, L + .5, .5).map(x => [[x, .05, z0 + .27], [x, D + .1, z1 + .25]]));
  if (o.olcu) {
    c.olcu([0, D, z1], [L, D, z1], [0, .95, -.35], 'boy', 'Boy');
    c.olcu([L + .5, D, z1], [L + .5, 0, z1], [1.5, 0, 0], 'derinlik', 'Derinlik');
    c.olcu([L + 1.2, 0, 0], [L + 1.2, 0, z0], [.95, -.95, 0], 'yukseklik', 'Yükseklik', { dis: true });
  }
  return c;
}
/* ---- Liman: boru kazıklı iskele ---- */
function iskele(o) {
  const c = new Izo(21), L = 23, W = 5.4, K = [2, 8.3, 14.6, 20.9], Y = [.8, W - .8], dip = x => -2.2 - x * .16, r = .34;
  c.alan('su', [[-1.5, -3.4, 0], [L + 3, -3.4, 0], [L + 3, W + 3.4, 0], [-1.5, W + 3.4, 0]]);
  const kaz = [], halka = [];
  for (const x of K) for (const y of Y) {
    kaz.push([[x - r * .7, y + r * .7, 1.5], [x - r * .7, y + r * .7, dip(x) - 1]], [[x + r * .7, y - r * .7, 1.5], [x + r * .7, y - r * .7, dip(x) - 1]]);
    halka.push(Array.from({ length: 25 }, (_, i) => { const t = i / 24 * Math.PI * 2; return [x + r * Math.cos(t), y + r * Math.sin(t), 0]; }));
  }
  c.cizgi('c', [[[-1.5, W + 1.4, dip(-1.5)], [L + 3, W + 1.4, dip(L + 3)]], [[-1.5, -1.4, dip(-1.5)], [L + 3, -1.4, dip(L + 3)]]]);
  c.cizgi('a', kaz); c.cizgi('b', halka);
  c.cizgi('a', K.flatMap(x => [[[x - .3, -.1, 1.5], [x - .3, W + .1, 1.5], [x + .3, W + .1, 1.5], [x + .3, -.1, 1.5], [x - .3, -.1, 1.5]], [[x - .3, W + .1, 1.5], [x - .3, W + .1, 2]], [[x + .3, W + .1, 1.5], [x + .3, W + .1, 2], [x + .3, -.1, 2]]]));
  c.cizgi('b', [.5, W / 3, W * 2 / 3, W - .5].map(y => [[0, y, 2.1], [L, y, 2.1]]));
  c.cizgi('a', [[[0, 0, 2.5], [L, 0, 2.5], [L, W, 2.5], [0, W, 2.5], [0, 0, 2.5]], [[0, W, 2.5], [0, W, 2.2], [L, W, 2.2], [L, 0, 2.2]], [[L, W, 2.5], [L, W, 2.2]]]);
  c.cizgi('c', dizi(1, L - 1, 1).map(x => [[x, 0, 2.5], [x, W, 2.5]]));
  c.cizgi('b', [...dizi(0, L, L / 10).map(x => [[x, 0, 2.5], [x, 0, 3.6]]), [[0, 0, 3.6], [L, 0, 3.6]], [[0, 0, 3.05], [L, 0, 3.05]]]);
  c.cizgi('c', [[-1, W + 2.4], [6, W + 2.9], [13, W + 2.2], [19.5, W + 2.7], [L + 1.5, 1.4], [L + 1.2, 3.8], [4.4, W + 1.6], [10.5, W + 1.5]].map(([x, y]) => Array.from({ length: 13 }, (_, i) => [x + i * .14, y, Math.sin(i / 12 * Math.PI * 3) * .09])));
  if (o.olcu) {
    c.olcu([0, 0, 3.6], [L, 0, 3.6], [0, -.2, 1.15], 'boy', 'İskele boyu');
    c.olcu([L, W, 2.35], [L, 0, 2.35], [1.7, 0, 0], 'en', 'En', { dis: true });
    c.olcu([L + 3, W + 1.4, 0], [L + 3, W + 1.4, dip(L + 3)], [.9, -.9, 0], 'derinlik', 'Su derinliği', { dis: true });
  }
  return c;
}
/* ---- Boru hattı: hendekte ---- */
function boru(o) {
  const c = new Izo(23), L = 21, R = 1.35, e = .2, zc = 1.65, H = 3.5, u = L + 1.6;
  c.alan('zemin', [[0, -3.3, H], [L, -3.3, H], [L, -6.2, H], [0, -6.2, H]]).alan('zemin', [[0, 3.3, H], [L, 3.3, H], [L, 5.2, H], [0, 5.2, H]]);
  c.alan('zemin', [[L, -6.2, H], [L, -3.3, H], [L, -1.9, 0], [L, 1.9, 0], [L, 3.3, H], [L, 5.2, H], [L, 5.2, -1], [L, -6.2, -1]]);
  c.cizgi('b', [[[0, -3.3, H], [L, -3.3, H], [L, -1.9, 0], [L, 1.9, 0], [L, 3.3, H], [0, 3.3, H]], [[L, -6.2, H], [L, -3.3, H]], [[L, 3.3, H], [L, 5.2, H]]]);
  c.cizgi('c', [[[0, -1.9, 0], [L, -1.9, 0]], [[0, -3.3, H], [0, -1.9, 0]], ...dizi(-5.8, 5, .6).map(y => { const ust = y <= -3.3 || y >= 3.3 ? H : 0; const uy = Math.abs(y) < 1.9 || Math.abs(y) >= 3.3 ? ust : (Math.abs(y) - 1.9) / 1.4 * H; return [[L, y, uy - .05], [L, y - .42, uy - .6]]; })]);
  const kose = t => { const a = t * Math.PI / 180; return [R * Math.cos(a), zc + R * Math.sin(a)]; }, [ya, za] = kose(135), [yb, zb] = kose(-45);
  c.alan('govde', [[0, ya, za], [u, ya, za], ...cember(u, 0, zc, R, 135, -45, 30).slice(1), [0, yb, zb]]);
  c.cizgi('a', [[[0, ya, za], [u, ya, za]], [[0, yb, zb], [u, yb, zb]], cember(0, 0, zc, R, 135, 315)]);
  c.cizgi('a', [cember(u, 0, zc, R), cember(u, 0, zc, R - e)]);
  c.cizgi('kaynak', [5.6, 11.2, 16.8].flatMap(x => [cember(x, 0, zc, R, 135, -45), cember(x + .22, 0, zc, R, 135, -45)]));
  c.cizgi('c', [[[-1, 0, zc], [u + 2.4, 0, zc]]]);
  if (o.olcu) {
    c.olcu([0, ya, za], [u, ya, za], [0, -.9, 2.9], 'uzunluk', 'Hat uzunluğu');
    c.olcu([u, 0, zc + R], [u, 0, zc - R], [2, -2, 0], 'cap', 'Boru çapı', { yer: 'son' });
    const [X, Y] = c.n([u, -(R - e / 2) * .7, zc + (R - e / 2) * .7]);
    c.par.push(`<path class="olcu" d="M${y1(X)} ${y1(Y)}L${y1(X + 34)} ${y1(Y - 46)}h12"/><circle class="nokta" cx="${y1(X)}" cy="${y1(Y)}" r="3"/><text class="etiket" x="${y1(X + 51)}" y="${y1(Y - 41)}" data-olcu="et">Et kalınlığı</text>`);
    c.gor(X + 150, Y - 56);
  }
  return c;
}
/* ---- Yangın merdiveni ---- */
function merdiven(o) {
  const c = new Izo(36), K = 3, n = 3, xa = 0, xb = 1.3, xc = 4.7, xd = 6, y0 = .35, y1_ = 1.6, y2 = 1.85, y3 = 3.1, H = K * n;
  c.alan('zemin', [[-2.6, 0, 0], [8.6, 0, 0], [8.6, 4.4, 0], [-2.6, 4.4, 0]]);
  c.alan('duvar', [[-2.6, 0, 0], [8.6, 0, 0], [8.6, 0, H + 1.6], [-2.6, 0, H + 1.6]]);
  c.cizgi('c', [[[-2.6, 0, 0], [8.6, 0, 0], [8.6, 0, H + 1.6], [-2.6, 0, H + 1.6], [-2.6, 0, 0]], ...dizi(0, H - K, K).flatMap(z => [[[-1.9, 0, z + 1], [-.7, 0, z + 1], [-.7, 0, z + 2.3], [-1.9, 0, z + 2.3], [-1.9, 0, z + 1]], [[6.9, 0, z + 1], [8, 0, z + 1], [8, 0, z + 2.3], [6.9, 0, z + 2.3], [6.9, 0, z + 1]]])]);
  c.cizgi('a', [[xa, y0], [xa, y3], [xd, y0], [xd, y3]].map(([x, y]) => [[x, y, 0], [x, y, H + 1.1]]));
  for (let k = 0; k < n; k++) {
    const z = k * K, m = z + K / 2, t = z + K, a = [], b = [], ince = [];
    a.push([[xb, y0, z], [xc, y0, m]], [[xb, y1_, z], [xc, y1_, m]], [[xc, y0, m], [xd, y0, m], [xd, y3, m], [xc, y3, m], [xc, y0, m]]);
    a.push([[xc, y2, m], [xb, y2, t]], [[xc, y3, m], [xb, y3, t]], [[xb, y0, t], [xa, y0, t], [xa, y3, t], [xb, y3, t], [xb, y0, t]]);
    for (let i = 1; i < 9; i++) { const f = i / 9; ince.push([[xb + (xc - xb) * f, y0, z + K / 2 * f], [xb + (xc - xb) * f, y1_, z + K / 2 * f]], [[xc - (xc - xb) * f, y2, m + K / 2 * f], [xc - (xc - xb) * f, y3, m + K / 2 * f]]); }
    b.push([[xc, y3, m + 1], [xb, y3, t + 1]], [[xc, y3, m + 1], [xd, y3, m + 1], [xd, y0, m + 1]], [[xa, y3, t + 1], [xb, y3, t + 1]], [[xa, y0, t + 1], [xa, y3, t + 1]], [[xc, y3, m], [xc, y3, m + 1]], [[xb, y3, t], [xb, y3, t + 1]], [[(xb + xc) / 2, y3, m + K / 4], [(xb + xc) / 2, y3, m + K / 4 + 1]]);
    c.cizgi('a', a); c.cizgi('c', ince); c.cizgi('b', b);
  }
  if (o.olcu) {
    c.olcu([-2.6, 0, 0], [-2.6, 0, H], [-.8, .8, 0], 'kat', 'Kat adedi', { ara: dizi(K, H - K, K).map(z => [-2.6, 0, z]) });
    c.olcu([8.6, 0, 0], [8.6, 0, H], [.8, -.8, 0], 'yukseklik', 'Merdiven yüksekliği');
    c.olcu([xd, y3, 0], [xd, y2, 0], [1.5, 0, 0], 'en', 'Merdiven eni', { yer: 'bas' });
  }
  return c;
}
/* ---- Bulonlu kolon ve kiriş birleşimi (ölçek: 1 birim = 1 cm) ---- */
function birlesim() {
  const c = new Izo(3.5);
  c.kutu(-15, -13, -15, 15, -62, 66, 'kolon'); c.kutu(-13, 13, -.7, .7, -62, 66, 'kolon');
  c.kutu(-13, 13, .7, 14, -19.4, -17.6, 'berkitme'); c.kutu(-13, 13, .7, 14, 17.6, 19.4, 'berkitme');
  c.kutu(13, 15, -15, 15, -62, 66, 'kolon');
  c.kutu(15, 17.6, -12.5, 12.5, -29, 31, 'levha');
  const bulon = (y, z) => {
    const f = 17.6, t = 2.1, r = 2.5, alti = x => Array.from({ length: 6 }, (_, i) => { const a = (i * 60 + 30) * Math.PI / 180; return [x, y + r * Math.cos(a), z + r * Math.sin(a)]; });
    c.alan('pul bulon', cember(f + .2, y, z, 3.4, 0, 360, 24)); const A = alti(f + .2), B = alti(f + .2 + t);
    for (const i of [1, 0, 5]) c.alan('kafa2 bulon', [A[i], A[(i + 1) % 6], B[(i + 1) % 6], B[i]]);
    for (const i of [2]) c.alan('kafa2 bulon', [A[i], A[(i + 1) % 6], B[(i + 1) % 6], B[i]]);
    c.alan('kafa bulon', B);
  };
  for (const z of [-24.5, -11.5, 11.5, 25]) for (const y of [-7.6, 7.6]) bulon(y, z);
  c.kutu(17.6, 112, -9, 9, -19.2, -17.4, 'kiris'); c.kutu(17.6, 112, -.55, .55, -17.4, 17.4, 'kiris'); c.kutu(17.6, 112, -9, 9, 17.4, 19.2, 'kiris');
  c.par.push(`<path class="kaynak" d="${c.d([[[17.8, -9, 19.4], [17.8, 9, 19.4], [17.8, 9, 17.3]], [[17.8, .7, 17.2], [17.8, .7, -17.2]], [[17.8, 9, -17.4], [17.8, 9, -19.2]]])}"/>`);
  c.isaret([-15, 14, 44], -58, -30, 'Kolon', 'kolon', 'end');
  c.isaret([78, 0, 19.2], 60, -96, 'Kiriş', 'kiris', 'start');
  c.isaret([16.4, 12.5, -6], -124, 40, 'Alın levhası', 'levha', 'end');
  c.isaret([19.8, 7.6, -24.5], -148, 70, 'Bulon', 'bulon', 'end');
  c.isaret([17.8, -4, 19.4], 74, -126, 'Kaynak', 'kaynak', 'start');
  c.isaret([-3, 13.9, 18.6], -84, -34, 'Berkitme levhası', 'berkitme', 'end');
  return c;
}
const hepsi = { makas, karkas, sundurma, iskele, boru, merdiven, birlesim };
export const cizim = (ad, etiket = '', o = {}) => hepsi[ad]({ olcu: true, ...o }).svg(etiket, o);
