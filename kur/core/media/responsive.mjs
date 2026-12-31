
import { gorseller } from '../../veri.mjs';

// Responsive görsel boyutlandırma motoru
export function createResponsive(yerel) {
    return (ad, ...l) => {
        const g = yerel[ad] ?? gorseller[ad];

        return l.map(([en, boy, m]) =>
            `${m ? `(max-width: ${m}px) ` : ''}max(${en}, ${boy} * ${(g.en / g.boy).toFixed(2)})`
        ).join(', ');
    };
}
