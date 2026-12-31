const simge = {
  ok: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  telefon: '<path d="M6.5 3.5h3l1.6 4.2-2 1.5a12.5 12.5 0 0 0 5.7 5.7l1.5-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
  instagram: '<rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/>',
  dur: '<path class="d" d="M8.500 5v14M15.500 5v14"/><path class="o" d="M8 5l11 7-11 7z"/>',
  kapat: '<path d="M5 5l14 14M19 5L5 19"/>',
  geri: '<path d="M15 5l-7 7 7 7"/>', ileri: '<path d="M9 5l7 7-7 7"/>',
  kopya: '<rect x="8.500" y="8.500" width="12" height="12"/><path d="M15.500 8.500v-5h-12v12h5"/>',
  mesaj: '<path d="M4 5h16v11.500h-9L6.500 20v-3.500H4z"/>',
};
export const ik = ad => `<svg class="ik ik-${ad}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${simge[ad]}</svg>`;