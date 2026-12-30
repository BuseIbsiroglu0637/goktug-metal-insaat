/* Yerel sayfaları ekransız Edge ile dener (geçici, boş profil). Yalnızca geliştirme içindir, siteye girmez. */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path';

const tarayiciAdaylari = [
    process.env.BROWSER_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/microsoft-edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);

const EDGE = tarayiciAdaylari.find(yol => existsSync(yol));

if (!EDGE) {
    throw new Error(
        'Desteklenen tarayıcı bulunamadı. BROWSER_PATH değişkenini tanımlayın.'
    );
}
export const bekle = ms => new Promise(r => setTimeout(r, ms));

const grafikAyarlari = process.env.CI === 'true'
    ? [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader'
    ]
    : [];

export async function ac() {
  const prof = mkdtempSync(join(process.env.PROFIL_KOK || tmpdir(), 'goktug-test-'));
  const p = spawn(EDGE, [...grafikAyarlari, '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion,LazyImageLoading', '--mute-audio', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' });
  const dosya = join(prof, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(dosya); i++) await bekle(100);
  await bekle(150);
  const [port, yol] = readFileSync(dosya, 'utf8').trim().split('\n');
  const ws = new WebSocket(`ws://127.0.0.1:${port}${yol}`); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
  let no = 0; const bekleyen = new Map(), dinleyen = new Set();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { if (!bekleyen.has(m.id)) return; const { a, b, ad } = bekleyen.get(m.id); bekleyen.delete(m.id); m.error ? b(new Error(ad + ': ' + m.error.message)) : a(m.result); } else dinleyen.forEach(f => f(m)); };
  const yolla = (ad, par = {}, sessionId) => new Promise((a, b) => { const id = ++no; const z = setTimeout(() => { bekleyen.delete(id); b(new Error(ad + ': 20 sn içinde yanıt yok')); }, 20000); bekleyen.set(id, { a: v => { clearTimeout(z); a(v); }, b: v => { clearTimeout(z); b(v); }, ad }); ws.send(JSON.stringify({ id, method: ad, params: par, sessionId })); });
  async function sekme({ en = 1440, boy = 900, dpr = 1, tel = false, medya = [], js = true } = {}) {
    const { targetId } = await yolla('Target.createTarget', { url: 'about:blank', newWindow: true, width: 1500, height: 1000 });
    const { sessionId } = await yolla('Target.attachToTarget', { targetId, flatten: true });
    const c = (ad, par) => yolla(ad, par, sessionId), kayit = [], istek = [];
    dinleyen.add(m => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') kayit.push('HATA ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
      if (m.method === 'Runtime.consoleAPICalled') kayit.push(m.params.type + ' ' + m.params.args.map(x => x.value ?? x.description).join(' '));
      if (m.method === 'Log.entryAdded') kayit.push('log ' + m.params.entry.level + ' ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
      if (m.method === 'Network.responseReceived') istek.push({ url: m.params.response.url, durum: m.params.response.status, tur: m.params.type });
      if (m.method === 'Network.loadingFailed') istek.push({ hata: m.params.errorText, tur: m.params.type });
    });
    await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable', 'DOM.enable'].map(x => c(x)));
    const boyut = (w, h, d = dpr, t = tel) => c('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: d, mobile: t }).then(() => c('Emulation.setTouchEmulationEnabled', { enabled: t, maxTouchPoints: t ? 5 : 1 }));
    await boyut(en, boy); if (medya.length) await c('Emulation.setEmulatedMedia', { features: medya });
    if (!js) await c('Emulation.setScriptExecutionDisabled', { value: true });
    const deger = async s => { const r = await c('Runtime.evaluate', { expression: `(async()=>{${s}})()`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    const git = async (url, ek = 600) => { const y = new Promise(a => { const f = m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { dinleyen.delete(f); a(); } }; dinleyen.add(f); }); await c('Page.navigate', { url }); await Promise.race([y, bekle(25000)]); await bekle(ek); };
    const cek = async (yol2, { tam = false, clip, kalite = 82, uzak = false } = {}) => {
      let k = clip; if (tam) { const { cssContentSize: s } = await c('Page.getLayoutMetrics'); k = { x: 0, y: 0, width: s.width, height: s.height, scale: 1 }; }
      const { data } = await c('Page.captureScreenshot', { format: yol2.endsWith('.png') ? 'png' : 'jpeg', ...(yol2.endsWith('.png') ? {} : { quality: kalite }), ...(k ? { clip: { scale: 1, ...k }, captureBeyondViewport: tam || uzak } : {}) });
      mkdirSync(dirname(yol2), { recursive: true }); writeFileSync(yol2, Buffer.from(data, 'base64'));
    };
    const TUS = { Tab: 9, Enter: 13, Escape: 27, ' ': 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35, PageUp: 33, PageDown: 34 };
    const tus = async (key, { shift = false } = {}) => { const o = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: TUS[key], modifiers: shift ? 8 : 0, ...(key === 'Enter' ? { text: '\r' } : key === ' ' ? { text: ' ' } : {}) }; await c('Input.dispatchKeyEvent', { type: o.text ? 'keyDown' : 'rawKeyDown', ...o }); await c('Input.dispatchKeyEvent', { type: 'keyUp', ...o, text: undefined }); await bekle(30); };
    const yazdir = t => c('Input.insertText', { text: t });
    const tikla = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); };
    return { c, deger, git, cek, boyut, tus, yazdir, tikla, kayit, istek, dinle: f => { const g = m => m.sessionId === sessionId && f(m); dinleyen.add(g); return () => dinleyen.delete(g); }, kapat: () => yolla('Target.closeTarget', { targetId }) };
  }
  process.once('SIGTERM', () => { p.kill(); process.exit(1); });
  const kapat = async () => { try { await yolla('Browser.close'); } catch { /* */ } ws.close(); await bekle(700); if (p.exitCode === null) p.kill(); try { rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* */ } };
  return { sekme, kapat };
}
