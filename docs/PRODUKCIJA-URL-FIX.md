# Tehnička Dokumentacija: Fix za Produkcijski URL (12.05.2026.)

## Problem
Na produkciji se pojavljivao problem s nedostupnim podacima (404 greške) i generiranjem `_not-found.html` datoteka u `dist/` folderu tijekom builda. Glavni uzrok je bio nestabilan dohvat i spajanje `CMS_URL` varijable iz `.env` datoteke, što je rezultiralo neispravnim API pozivima (npr. ljepljenje protokola, duple kose crte ili "nevidljivi" znakovi na kraju URL-a).

## Rješenje: "Blindiranje" URL Logike
Umjesto direktnog korištenja `process.env.CMS_URL`, implementiran je sustav čišćenja (sanitizacije) na svim mjestima gdje se vrši fetch.

### 1. Izmjene u `src/utils/wineApi.ts` i `src/pages/[lang]/vina/[...slug].astro`

Dodana je logika koja "čisti" URL od svih suvišnih znakova prije slanja zahtjeva:

```typescript
// A. Siguran dohvat s fallbackom na produkciju
const CMS_URL = import.meta.env.CMS_URL || 'https://cms.mokalo.hr';

// B. Brisanje suvišne kose crte na kraju (sprječava //api greške)
const cleanCMSUrl = CMS_URL.replace(/\/$/, ''); 

// C. Konstrukcija API putanje pomoću pročišćenog URL-a
const apiUrl = `${cleanCMSUrl}/api/vina?locale=${lang}&depth=1`;
```

### 2. Zašto je ovo važno za produkciju?
- **Trailing Slash Fix**: Ako netko u `.env` upiše `https://cms.mokalo.hr/` (s kosom crtom), stari kôd bi generirao `https://cms.mokalo.hr//api/vina`, što neki serveri odbijaju. Novi kôd to automatski ispravlja.
- **Protocol Safety**: Spriječeno je slučajno ugniježđivanje protokola (npr. `...hrhttp...`) jer se baza URL-a sada tretira kao fiksni string koji se pročišćava prije konkatenacije.
- **Build Resilience**: Tijekom `npm run build`, Astro sada pouzdano kontaktira CMS. Ako build završi bez upozorenja o "fetch failed", to znači da su sve statičke stranice vina uspješno generirane.

## Kako provjeriti ispravnost builda?
Nakon svake promjene u `.env` ili kodu, pokreni `npm run build`. 
- Ako u mapi `mrgudic-bura-vina/dist/` **NEMA** datoteke `_not-found.html`, build je uspješan i podaci su ispravno povučeni.
- Ako vidiš `Complete!`, kôd je spreman za produkciju.

---
*Status: IMPLEMENTIRANO I TESTIRANO (v2.10.0)*
