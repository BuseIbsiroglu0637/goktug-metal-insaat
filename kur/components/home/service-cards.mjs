import { ik } from '../icons.mjs';

// Hizmet kartlarının HTML üretimi
export function serviceCards({
    hizmetler,
    gorsel,
    doldur
}) {
    return `<div class="pano">${hizmetler.map(h => `<a href="hizmetler.html#${h.id}">${gorsel('pano-' + h.id, { sizes: doldur('pano-' + h.id, ['42vw', 'min(50vw, 310px)', 760], ['50vw', '384px', 960], ['max(688px, 37.5vw)', 'clamp(480px, 74vh, 688px)']), alt: '' })}<span class="yz"><strong>${h.kisa}</strong>${ik('ok')}<span>${h.tek.replace(/\S+$/, s => `<b>${s}${ik('ok')}</b>`)}</span></span></a>`).join('')}</div>`;
}
