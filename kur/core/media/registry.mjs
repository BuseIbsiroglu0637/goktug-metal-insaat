
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Yerel görsel kayıtlarını yükler
export function loadMediaRegistry(kok) {
    const dosya = join(kok, 'gorsel.json');

    if (!existsSync(dosya)) {
        return {};
    }

    return JSON.parse(readFileSync(dosya, 'utf8'));
}
