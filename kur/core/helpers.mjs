// HTML özel karakterlerini dönüştürür.
export const k = s => s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

// Telefon bağlantısı oluşturur.
export const tel = (t, sinif = '') =>
    `<a${sinif ? ` class="${sinif}"` : ''} href="tel:${t.no}">${t.yaz}</a>`;