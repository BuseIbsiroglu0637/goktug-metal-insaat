import { readFileSync } from 'node:fs';
import { firma } from '../veri.mjs';
import { k } from '../core/helpers.mjs';

// SVG kaynak dosyalarını oku.
const simgeSvg = readFileSync(
    new URL('../logo/simge.svg', import.meta.url),
    'utf8'
);

const tamSvg = readFileSync(
    new URL('../logo/tam.svg', import.meta.url),
    'utf8'
);

// SVG kimliklerinin çakışmasını önler.
let n = 0;

// Üst menü logosu
export function simgeLogo() {
    const e = 'l' + n++;

    return simgeSvg
        .replace(
            /(id="|url\(#)s(a|g)/g,
            `$1${e}$2`
        )
        .replace(
            '<svg ',
            '<svg aria-hidden="true" focusable="false" '
        );
}

// Tam firma logosu
export const tamLogo = tamSvg.replace(
    '<svg ',
    `<svg role="img" aria-label="${k(firma.ad)}" `
);