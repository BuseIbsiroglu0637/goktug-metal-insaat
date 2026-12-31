
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function validateMediaRegistry(kok, yerel) {

    const errors = [];
    let checkedFiles = 0;

    function checkFile(relativePath) {
        const file = join(kok, 'gorsel', relativePath);

        checkedFiles++;

        if (!existsSync(file)) {
            errors.push(`Eksik dosya: ${relativePath}`);
        } else if (!statSync(file).isFile()) {
            errors.push(`Gecersiz dosya: ${relativePath}`);
        } else if (statSync(file).size === 0) {
            errors.push(`Bos dosya: ${relativePath}`);
        }
    }

    function validWidths(widths) {
        return Array.isArray(widths)
            && widths.length > 0
            && widths.every(w => Number.isInteger(w) && w > 0)
            && new Set(widths).size === widths.length;
    }

    for (const [id, media] of Object.entries(yerel)) {

        if (!media || typeof media !== 'object') {
            errors.push(`Gecersiz kayit: ${id}`);
            continue;
        }

        // Görsel boyut bilgileri
        if (!Number.isInteger(media.en) || media.en <= 0 ||
            !Number.isInteger(media.boy) || media.boy <= 0) {

            errors.push(`Gecersiz boyut: ${id}`);
        }

        // Standart görsel dosyaları
        if (!validWidths(media.w)) {
            errors.push(`Gecersiz genislik listesi: ${id}`);
        } else {
            for (const width of media.w) {
                for (const format of ['avif', 'webp']) {
                    checkFile(`${id}-${width}.${format}`);
                }
            }
        }

        // Dikey görsel dosyaları
        if (media.d !== undefined) {

            if (!validWidths(media.d)) {
                errors.push(`Gecersiz dikey liste: ${id}`);
            } else {
                for (const width of media.d) {
                    for (const format of ['avif', 'webp']) {
                        checkFile(`${id}-d-${width}.${format}`);
                    }
                }
            }
        }
    }

    return {
        valid: errors.length === 0,
        totalRecords: Object.keys(yerel).length,
        checkedFiles,
        errors
    };
}
