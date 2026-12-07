# anime-api

API scraping anime dari **AnimeHeaven** + **anime-indo**. Didesain untuk Vercel serverless.

## Sumber

| Sumber | CF? | Chromium? | Catatan |
|---|---|---|---|
| AnimeHeaven | Tidak | Tidak | cookie token → `/gate.php` |
| anime-indo | Tidak | Tidak | parse HTML + resolve YouUpload/B-TUBE |

Samehadaku **tidak** disertakan karena butuh Chromium + `curl-impersonate` (tidak bisa di Vercel).

## Deploy

```bash
npm install -g vercel
vercel
vercel --prod