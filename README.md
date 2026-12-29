# Göktuğ Metal & İnşaat web sitesi

Kastamonu'daki çelik yapı firması için beş sayfalık kurumsal site: ana sayfa, kurumsal, hizmetler, yapılan işler, iletişim.

Site düz HTML, CSS ve JavaScript'ten oluşur. Kurulum için Node.js 22 ya da üstü yeterlidir, başka paket gerekmez.

## Metin değiştirmek

Telefon, adres, e-posta, WhatsApp, hizmetler ve yapılan işler tek dosyadadır: `kur/veri.mjs`.
Dosyayı düzenleyip `main` dalına kaydedin, ardından yayınlayın (aşağıya bakın).

## Yayınlamak

Site Render'da `goktug-metal` adlı statik site olarak durur: https://goktug-metal.onrender.com

Değişikliği yayına çıkarmak için Render panelinde siteyi açıp **Manual Deploy > Deploy latest commit** düğmesine basın.
Bu deponun GitHub hesabı Render'a bağlanırsa `main` dalına giden her değişiklik kendiliğinden yayınlanır.

## Kendi bilgisayarınızda görmek

```
npm run build
npm start
```

Site `http://localhost:4173` adresinde açılır.

## Alan adı bağlanınca

Render'da servisin ortam değişkenlerine `SITE_ADRESI` ekleyin (ör. `https://www.ornek.com`) ve yeniden yayınlayın.
Arama motorlarına ve paylaşım kartlarına giden adresler buradan yazılır.

## Klasörler

| Klasör | İçinde ne var |
| --- | --- |
| `kur/veri.mjs` | Bütün metinler ve görsel listesi |
| `kur/kur.mjs` | Sayfaları üreten betik |
| `kur/cizim.mjs` | Ölçülü teknik çizimler (kodla çizilir) |
| `kur/stil.css`, `kur/site.js` | Tasarım; menü, süzgeç, fotoğraf büyütme, ölçü formu |
| `kur/film.js`, `kur/gorsel/film/` | Giriş filmi ve onu kaydırmayla oynatan kod |
| `kur/gorsel/is/` | Firmanın kendi iş fotoğrafları |
| `kur/ikon/` | Site simgeleri ve paylaşım görseli |
| `araclar/` | Yerel sunucu, görsel hazırlama ve test betikleri |

## Görseller

"Yapılan işler" sayfasındaki on iki fotoğraf firmanın kendi işleridir. Giriş filmi yapay zekâ ile üretilmiş temsili bir sahnedir.
Diğer fotoğraflar Pexels'ten alınmıştır ve temsilidir.

© 2026 Göktuğ Metal & İnşaat. Tüm hakları saklıdır.
