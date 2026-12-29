const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sakin = matchMedia('(prefers-reduced-motion: reduce)');

/* ---- telefon menüsü ---- */
{
  const ac = $('.menu-ac');
  const ayar = v => { ac.setAttribute('aria-expanded', v); $('.yz', ac).textContent = v ? 'Kapat' : 'Menü'; $$('main,.cagri,.alt').forEach(e => { e.inert = v; }); };   /* menü açıkken Tab altındaki sayfaya geçmez */
  ac.addEventListener('click', () => ayar(ac.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && ac.getAttribute('aria-expanded') === 'true') { ayar(false); ac.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', () => ayar(false));
  addEventListener('pageshow', e => { if (e.persisted) ayar(false); });   /* geri tuşuyla dönülen sayfada menü kapalı gelir */
}

/* ---- çizimler görününce çizilir ---- */
if (!sakin.matches) {
  const goz = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ciz'); goz.unobserve(e.target); } }), { threshold: .35 });
  $$('.surec .cizim, .hz .plan .cizim, .yok .cizim').forEach(c => goz.observe(c));
}

/* ---- yapılan işler: süzme ve büyütme ---- */
{
  const suz = $('.suz'), kareler = $$('.galeri li'), kok = document.documentElement; let gecis;
  if (suz) {
    suz.hidden = false;
    const goster = b => {
      $$('button', suz).forEach(x => x.setAttribute('aria-pressed', x === b));
      kareler.forEach(k => { k.hidden = b.dataset.tur !== 'hepsi' && !k.dataset.tur.split(' ').includes(b.dataset.tur); });
      $('[data-durum]').textContent = `${kareler.filter(k => !k.hidden).length} fotoğraf gösteriliyor`;
    };
    suz.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (!document.startViewTransition || sakin.matches) return goster(b);
      kok.classList.add('suzuluyor');   /* geçişe yalnızca galeri girer; düğmeler ve başlık o sırada da tıklanır */
      const g = gecis = document.startViewTransition(() => goster(b));
      g.ready.catch(() => {});   /* arka arkaya basınca önceki geçiş yarıda kesilir */
      g.finished.finally(() => { if (gecis === g) kok.classList.remove('suzuluyor'); });
    });
  }
  const isik = $('.isik');
  if (isik) {
    const res = $('img', isik), yazi = $('figcaption', isik); let sira = 0;
    const acik = () => kareler.filter(k => !k.hidden).map(k => $('[data-buyut]', k));
    const koy = n => {
      const l = acik(); sira = (n + l.length) % l.length; const a = l[sira];
      res.src = a.href; res.width = a.dataset.en; res.height = a.dataset.boy; res.alt = $('img', a).alt; yazi.textContent = res.alt;
      $$('.geri,.ileri', isik).forEach(b => { b.hidden = l.length < 2; });
    };
    $$('[data-buyut]').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); koy(acik().indexOf(a)); isik.showModal(); }));
    $('.geri', isik).onclick = () => koy(sira - 1);
    $('.ileri', isik).onclick = () => koy(sira + 1);
    $('.kapat', isik).onclick = () => isik.close();
    isik.addEventListener('click', e => { if (e.target === isik || e.target.tagName === 'FIGURE') isik.close(); });
    isik.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') koy(sira - 1); if (e.key === 'ArrowRight') koy(sira + 1); });
    isik.addEventListener('close', () => acik()[sira]?.focus());
  }
}

/* ---- ölçü formu: mesajı yalnızca bu sayfada hazırlar ---- */
{
  const f = $('.olcu-form form');
  if (f) {
    const cikti = $('output', f), sms = $('[data-sms]', f), wa = $('[data-wa]', f), durum = $('[data-durum]', f), kopya = $('[data-kopya]', f);
    const secili = () => $('[name=is]:checked', f);
    const mesaj = () => {
      const s = secili(), satir = [`Merhaba, ${s.value === 'diger' ? 'listede olmayan bir iş' : s.dataset.ad.toLocaleLowerCase('tr')} için bilgi almak istiyorum.`];
      const yer = f.yer.value.trim(), ad = f.ad.value.trim(), not = f.not.value.trim();
      if (yer) satir.push(`Yer: ${yer}`);
      $$(`[data-is="${s.value}"] input`, f).forEach(g => { const v = g.value.trim(); if (v) satir.push(`${g.dataset.ad}: ${v} ${g.dataset.birim}`.trim()); });
      if (not) satir.push(not);
      if (ad) satir.push(ad);
      return satir.join('\n');
    };
    const yenile = () => {
      const s = secili().value;
      $$('[data-is]', f).forEach(b => {
        b.hidden = b.dataset.is !== s;
        $$('input', b).forEach(g => { const t = $(`.etiket[data-olcu="${g.dataset.olcu}"]`, b), v = g.value.trim(); if (t) { t.textContent = v ? `${g.dataset.ad} ${v} ${g.dataset.birim}`.trim() : g.dataset.ad; t.classList.toggle('dolu', !!v); } });
      });
      const m = mesaj(); cikti.textContent = m;
      sms.href = `sms:${f.dataset.tel}?&body=${encodeURIComponent(m)}`;
      if (wa) wa.href = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(m)}`;
    };
    const istenen = new URLSearchParams(location.search).get('is'), kutu = $$('[name=is]', f).find(r => r.value === istenen);
    if (kutu) kutu.checked = true;
    f.addEventListener('input', yenile); f.addEventListener('submit', e => e.preventDefault());
    kopya.addEventListener('click', async () => {
      let oldu = true; const yazi = $('span', kopya);
      try { await navigator.clipboard.writeText(mesaj()); } catch { oldu = false; getSelection().selectAllChildren(cikti); }
      yazi.textContent = oldu ? 'Kopyalandı' : 'Mesaj seçildi, kopyalayın'; durum.textContent = oldu ? 'Mesaj kopyalandı' : 'Mesaj seçildi, elle kopyalayın';
      setTimeout(() => { yazi.textContent = 'Mesajı kopyalayın'; }, 2600);
    });
    yenile();
  }
}
