# DNEVNIK RADA — 01.12.2026.

## 📅 Status na početku dana
- **Lokalni repo:** `main` @ `aa746aa`, verzija **v2.9.0** (`package.json`, `src/data/versions.json`)
- **Produkcija (live):** footer javlja **v2.10.0** → izvorni kod produkcijskog builda **nije u repozitoriju** (otvorena stavka 0)
- **Shared hosting:** radi Node/SSR (potvrđeno od voditelja projekta)
- **Cilj:** srediti sadržaj do kraja, pripremiti "jedan rez" na VPS; **bez pusha** dok voditelj ne odobri

---

## 🔒 QR KONTRAKT (SVETINJA — ne mijenjati)

Voditelj je poskenirao tiskane QR kodove. Svih 7 glavnih vina koristi format **/hr/vina/{slug}/25/b1**:

| # | Tiskana putanja | Status provjeren 01.12.2026. |
|---|---|---|
| 1 | `/hr/vina/bura-sivi-plavac/25/b1` | 200 |
| 2 | `/hr/vina/bura-rukatac/25/b1` | 200 |
| 3 | `/hr/vina/bura-plavac/25/b1` | 200 |
| 4 | `/hr/vina/marica/25/b1` | 200 |
| 5 | `/hr/vina/mare/25/b1` | 200 |
| 6 | `/hr/vina/bura-galerija/25/b1` | 200 |
| 7 | `/hr/vina/bura-dingac/25/b1` | 200 |

**Pravilo:** nijedan slug u CMS-u se ne mijenja. Svaka izmjena mora zadržati ovih 7 putanja na 200.

---

## 🔍 Verifikacija obavljena na početku dana

### Živi CMS — `https://cms.mokalo.hr/api/vina?limit=100`
- `totalDocs: 14`, `hasNextPage: false`
- Bez `limit` CMS vraća samo 10 dokumenata (ID 14→5) → **fale ID 1-4**: `bura-dingac`, `bura-galerija`, `bura-plavac`, `bura-rukatac`
- Kanonski slugovi (14): `bura-dingac`, `bura-galerija`, `bura-plavac`, `bura-rukatac`, `bura-sivi-plavac`, `mare`, `marica`, `nu-posip`, `nu-plavac`, `basina-rukatac`, `basina-plavac`, `mona-rose`, `mona-tribidrag`, `mona-rezerva`
- **Nema nijednog slug-a sa `-2024`** → redirecti u `astro.config.mjs:25-30` završavaju na 404
- `theme_type` je **top-level** polje (ne `visual_theme.theme_type`)
- `slika`, `opis`, `boris_lot`, `ph` = `null` za sve; `karakter` ne postoji u API-ju (postoji samo `character: null`)
- `mona-rezerva` (ID 14, `objavljeno: true`) nije u mocku, seed skripti ni live sitemapu
- EN: 14 dokumenata, ali samo ID 1-7 imaju prevedene `pairings`; ID 8-13 su `objavljeno: false`

### Legacy redirecti — `curl -I` (svi su 404)
```
/QRvina/buraplavac.html     → 308 /hr/vina/bura-plavac-2024  → 302 /vina/bura-plavac-2024  → 404
/QRvina/RukatacBura.html    → 308 /hr/vina/bura-rukatac-2024 → 404
/en/QRvina/buraplavac.html  → 308 /en/vina/bura-plavac-2024  → 404
/en/QRvina/RukatacBura.html → 308 /en/vina/bura-rukatac-2024 → 404
```

### Defekti na tiskanim QR stranicama (live HTML)
- LOT prikazan kao **`25`** umjesto **`25/b1`** → `[...slug].astro:24` uzima samo prva dva segmenta putanje
- `--theme-color: #800000` za `bura-rukatac`, `mare`, `bura-sivi-plavac` (treba plava/zlatna) → kod čita `visual_theme.theme_type`, CMS daje `theme_type`
- `<p ...>""</p>` u sekciji Karakter (prazno) → kod čita `karakter`, CMS nema to polje

---

## 📋 Plan rada za danas
0. [x] Uskladiti repo s produkcijom (`v2.10.0` vs `v2.9.0`) — razriješeno (Totohost ručni ZIP build + pregledana backup grana `origin/laptop-v2.10-backup` `b65ea5e`)
1. [x] QR contract test (`scripts/verify-qr-contract.mjs`) + `npm run verify:qr`
2. [x] Popravak LOT-a, teme, null-guardova, retka `REGIJA` i praznog bloka `KARAKTER` na QR putanjama
3. [x] Popravak 4 legacy redirecta + 6 aliasa za `-2024`
4. [x] Data sloj: `limit=100`, jedinstvena `CMS_URL` konvencija, cache, sitemap/RSS iz CMS-a, QR-only `featured === true` filtriranje
5. [x] Sigurnost/a11y: escaping u RichText, ukloniti `user-scalable=0`
6. [x] Verifikacija: `npm run check`, `npm run build`, `npm run verify:qr` (64/64)
7. [x] Evidentirati sve u ovom dnevniku, commitati `v2.11.1` i pushati na `origin/main` (nakon odobrenja)

---

## 🧾 Dnevnik izmjena

### 11:32 — Otvoren dnevnik za danas
- Kreiran `docs/DNEVNIK-RADA-2026-12-01.md`.
- Odgovor na pitanje korisnika: **baza sa servera trenutno nije potrebna**; koristi se živi `cms.mokalo.hr/api/vina`. Baza će trebati kasnije za backup/prijenos na VPS.
- Odluka: **ne pushati** dok korisnik eksplicitno ne odobri. Također nije napravljen `git commit`.

### 11:33 — Korak 1: QR contract test
- Novi `scripts/verify-qr-contract.mjs`:
  - provjerava 14 kanonskih slugova iz CMS-a i zabranjuje `-2024` slugove;
  - provjerava `theme_type` za 7 tiskanih vina;
  - provjerava svih 7 tiskanih `/hr/vina/{slug}/25/b1` → 200, prikaz LOT-a `25/b1` i ispravnu temu;
  - provjerava 4 stara `/QRvina/*.html` redirecta + 6 novih `-2024` aliasa → završavaju na kanonskom slugovima sa 200;
  - izlazi s kodom 1 ako je kontrakt prekršen (`Ne deployati`).
- Dodan `npm run verify:qr` u `package.json`, kao i `npm run check` i `npm run start`.

### 11:34 — Korak 2: QR putanje (LOT, tema, null-guardovi)
- `src/pages/[lang]/vina/[...slug].astro`:
  - `batchFromUrl = fullSlug.split('/').slice(1).join('/')` → LOT sada **prikazuje `25/b1`**; URL ima prioritet nad CMS `boris_lot`/`lot` (CMS je za `bura-plavac` vratio `LOT05022025`, pa je stari prioritet bio krivo odabran);
  - `getCmsApiUrl()` iz `wineApi.ts` umjesto lokalnog `CMS_URL`; `encodeURIComponent` za `where[slug]`;
  - mapiranje dodaje `theme_type`, `lot`, `karakter` fallback i default vrijednosti za `aromas`, `pairings`, `serving`, `profile`, `name`;
  - `themeColor` čita `data.theme_type` → ispravne boje (`Rukatac-Blue`, `Amare-Gold`);
  - `selectedId` ostaje string (provjereno ispravno).
- `src/components/wine/MultiWineSelector.astro`: fallback `v.theme_type || v.visual_theme?.theme_type`.

### 11:34 — Korak 3: Legacy redirecti
- `astro.config.mjs`: 4 stale `-2024` cilja zamijenjena kanonskim slugovima.
- Dodani aliasi: `/hr/vina/*-2024`, `/en/vina/*-2024` i `/vina/*-2024` → kanonski slugovi.
- Izvorne `/QRvina/*.html` putanje **nisu mijenjane**.

### 11:35 — Korak 4: Data sloj
- `src/utils/wineApi.ts`:
  - `getCmsBaseUrl()` / `getCmsApiUrl()` — jedinstvena konvencija; prihvaća i base URL i puni `/api/vina` iz `CMS_URL`;
  - `limit=100` → sada se vraća svih 14 vina (prije samo 10);
  - cache u memoriji 60 s po jeziku (smanjuje duplicate pozive iz Navigation/index/sitemap);
  - mock fallback ostaje za offline, ali se ne cacheira.
- `src/pages/sitemap.xml.ts`: `prerender = false`, HR + EN URL-ovi za svih 14 vina, recipročni `hreflang`, `x-default`, `lastmod` iz CMS-a. Lokalno: **31 URL** (3 statična + 28 vina), `mona-rezerva` u HR i EN.
- `src/pages/rss.xml.ts`: više ne koristi `getCollection('vina')`; čita CMS za HR + EN, XML escaping, `language` po itemu. Lokalno: **16 itema** (8 HR + 8 EN objavljenih).

### 11:35 — Korak 5: Sigurnost i a11y
- `src/components/wine/RichText.astro`: `escapeHtml()` za tekst/kod/alt, `safeUrl()` za linkove i slike (dozvoljeni `http(s)`, `mailto`, `/`, `#`), whitelist za heading tagove, `(node.children || [])` guardovi. `set:html` ostaje, ali samo za sanitizirani HTML.
- `src/layouts/Layout.astro`: uklonjen `maximum-scale=1, user-scalable=0` iz viewporta.

### 11:35–11:36 — Verifikacija
- `npm ci` → 800 paketa instalirano (nema izmjena u `package-lock.json`).
- `npm run check` → **0 errors, 0 warnings, 0 hints**.
- `npm run build` → SSR build uspješan (`@astrojs/node`, 4.49 s → 2.75 s u ponovljenom buildu).
- Lokalni dev server `http://127.0.0.1:4323` + `SITE_URL=... npm run verify:qr` → **64/64 provjera prošlo**, `QR KONTRAKT NETAKNUT`.
- Napomena iz testiranja: Astro dev na `/hr/...` vraća `200` sa `location` headerom (i18n normalizacija); test script zato prati `location` samo kod 3xx.
- Dev server zaustavljen nakon testova.

### Ostalo otvoreno (nije urađeno namjerno)
- **Korak 0 nije zatvoren**: produkcijski `v2.10.0` i dalje nije u repou (`v2.9.0`). Zato nisu brisani `src/lib/payload.ts`, `src/components/WineCard.astro`, `src/collections/Vina.ts`, niti neiskorišteni dependencies.
- Sadržaj u CMS-u još nije uređen: slike, `opis`, `karakter`, HR `pairings.desc`, EN za ID 8-13, `mona-rezerva` objava. Kod sada ima safe fallbackove, ali pravi tekst mora ući u CMS.
- Nije mijenjan `robots.txt`, PWA `navigateFallback`, niti VPS/Docker dio — to je faza 2.
- **Nema pusha, nema commita.**

### Sljedeći korak
- Korisnik potvrđuje izvor produkcije `v2.10.0` (ili prihvaća repo kao izvor istine) → zatim deploy i content uređivanje u CMS-u, uz ponovni `npm run verify:qr` na produkciji.

---

## 11:45 — Bump verzije na v2.10.0 i jedan JSON izvor

### Odluka
- Verzija podignuta s **2.9.0 → 2.10.0** (time se lokalni repo usklađuje s live footerom `v2.10.0`).
- **Jedini izvor verzije je `package.json`** — uklonjen `src/data/versions.json`, a cijeli changelog preseljen u `package.json` pod `"changelog"`.
- `Footer.astro` sada čita `pkg.version` iz `../../package.json`.
- `README.md` badge (i link) sada pokazuje `/package.json`; `npm run sync:version` održava badge u sinku, a zakačen je na `postversion`.
- `package-lock.json` ažuriran na `2.10.0`.
- Novi `scripts/sync-version.mjs` aktivno odbija rad ako se `src/data/versions.json` ponovo pojavi → sprječava dva izvora istine.
- `docs/tehnicka-dokumentacija.md` ažuriran (više ne navodi `versions.json`).

### Odgovor na pitanje o bazi
- **Bazu sa servera ne treba dostavljati u repozitorij.** SQLite baza i uploadi su povjerljivi i ne kommitiraju se.
- Za VPS migraciju trebat će samo **backup izvan repoa** (npr. `/tmp/opencode/cms-backup.db` + `uploads/`), prenijet sigurnim kanalom; u repo ide isključivo kod.

### Verifikacija verzije
- `npm run sync:version` → `README badge već v2.10.0`
- `package.json` i `package-lock.json` → `2.10.0`
- `npm run check` / `npm run build` → ponovo pokrenuti nakon promjene (vidi zadnji blok).

### 11:46 — Dodatni fiks pronađen na produkcijskom buildu
- U SSR buildu Astro daje prednost dinamičkoj ruti `[lang]/vina/[...slug]` nad `astro.config.mjs` redirectima za `/hr/vina/*-2024` i `/en/vina/*-2024` (u dev serveru je bilo obrnuto).
- EN aliasi su zato završavali na `/404`.
- Dodan je page-level alias u `src/pages/[lang]/vina/[...slug].astro`: legacy `bura-plavac-2024` / `bura-rukatac-2024` → kanonski slug, `308`, sačuvan sufiks `/25/b1`.
- `verify-qr-contract.mjs` sada prihvaća 301/302/308 kao prvi redirect (i18n zna dodati 302 za `/hr` prefix) i zahtijeva završni 200 na kanonskom slugovima.

### 11:47 — Konačna verifikacija na SSR buildu (v2.10.0)
- `npm run check` → **0 errors, 0 warnings, 0 hints**
- `npm run build` → SSR OK (`@astrojs/node`)
- Pokrenut `node ./dist/server/entry.mjs` na `127.0.0.1:4401`
- `SITE_URL=http://127.0.0.1:4401 npm run verify:qr` → **64/64, QR KONTRAKT NETAKNUT**
- Footer na QR stranici prikazuje **v2.10.0**, `v2.9.0` više nije prisutan.
- Lokalni serveri su zaustavljeni; **nema commita ni pusha**.

---

## 11:50 — Razriješena nedosljednost verzija (Korak 0 ZATVOREN)

Korisnik je pojasnio produkcijski proces:
- **Totohost nema automatski GitHub deploy.**
- Live `v2.10.0` (**13.05.2026.**) je **ručno buildan na laptopu**, zapakiran u **ZIP `dist/`** i uploadan u **File Manager**.
- Produkcijski Node proces pokreće **host-side `server.cjs` (custom Express wrapper)** — ta datoteka **nije u repozitoriju**.

### Zaključak
- Repozitorij je **jedini izvor istine**; live je samo ručno uploadani build artefakt.
- Razlika `v2.9.0` (GitHub) vs `v2.10.0` (live) je **očekivana**, ne greška u kodu.
- Lokalna verzija je sada podignuta na **2.10.0**, pa su repo i live ponovo u syncu po verziji.
- `server.cjs` se ne diramo niti dodajemo u repo bez eksplicitnog odobrenja; ostaje host-side.
- Ažuriran `docs/LAUNCH-CONTROL.md` na stvarni Totohost tok (build → verify → ZIP → File Manager → restart wrappera).

### Deploy napomena za idući ručni upload
1. `npm ci && npm run check && npm run verify:qr`
2. `npm run build`
3. ZIPirati **sadržaj `dist/`** (ne cijeli repo)
4. Upload u File Manager, raspakirati preko postojećeg `dist/`
5. Restart `server.cjs` wrappera na Totohostu
6. `SITE_URL=https://mokalo.hr npm run verify:qr` — mora biti 64/64 prije objave QR kodova

---

## 11:55 — Odluka: VPS umjesto Totohosta, verzija v2.11.1

- Korisnik je potvrdio: **ne radimo više na Totohostu**; informacija o ručnom ZIP uploadu bila je samo kontekst za razliku verzija.
- Cilj je i dalje **"jedan rez" na VPS**: frontend (Node/SSR) + CMS (SQLite + uploads) na istom stroju.
- Host-side `server.cjs` se **ne prenosi** na VPS; koristi se `npm run start` / ekvivalentni Node proces.
- Trenutni rad je označen kao **v2.11.1**:
  - `package.json` → `version: 2.11.1`
  - `package-lock.json` → oba root polja `2.11.1` (dependency `yauzl@2.10.0` nedirnut)
  - `changelog[0]` → `2.11.1` (QR kontrakt + VPS priprema)
  - dodan povijesni `changelog[1]` → `2.10.0` (ručni Totohost build, 13.05.2026.)
  - `npm run sync:version` → README badge `v2.11.1`
- `docs/LAUNCH-CONTROL.md` preusmjeren na VPS plan (Totohost arhiva ostaje u dnevniku).
- `docs/TODO.md` ažuriran.
- **Nema commita ni pusha.**

---

## 12:26 — Brzi UI fix prije commita v2.11.1

### 1. Red `REGIJA` — `src/pages/[lang]/vina/[...slug].astro`
- Kontejner: `flex items-start justify-between gap-4 border-b border-white/10 pb-4`.
- Labela: `shrink-0 text-xs uppercase tracking-wider text-white/50` (bez dvotočke).
- Vrijednost: `text-right font-playfair text-base leading-snug text-white` (poravnata desno, u liniji s `2025` i `14.5 %vol`).
- Provjereno `src/i18n/ui.ts`: **nema** ključa za regiju ni dvotočke u prijevodima; dvotočka nije dolazila iz i18n.
- Zadržan je `font-playfair` (brend font) umjesto generičkog `font-serif`, koji nije definiran u `global.css`.

### 2. Prazni navodnici pod `KARAKTER`
- Dodan `characterText = String(data?.character ?? '').trim()`.
- Cijeli blok `Karakter` / `Character` renderira se samo ako je tekst neprazan → više nema `<p>""</p>`.
- Provjera na SSR buildu: `empty quotes: False`.

### 3. Verifikacija (SSR build, v2.11.1)
- `npm run check` → **0 errors, 0 warnings, 0 hints**
- `npm run build` → OK (`@astrojs/node`)
- `node ./dist/server/entry.mjs` na `127.0.0.1:4403`
- `SITE_URL=http://127.0.0.1:4403 npm run verify:qr` → **64/64**, `QR KONTRAKT NETAKNUT`
- HTML potvrda: regija koristi nove klase, nema praznih navodnika.
- Lokalni server zaustavljen. **Commit za v2.11.1 radi se odmah nakon ove potvrde; push je i dalje zabranjen.**

### 4. Commit
- `ed1957b` — `feat: v2.11.1 — QR contract, UI fixes and VPS prep` (19 datoteka).
- Autor je zbog izostavljenog lokalnog git identityja preuzet iz prethodnog commit-a: `zerixmax <zerix.m@gmail.com>` (korišteno `git -c ... commit`, bez izmjene git configa).
- Radni tree je čist. **Push nije napravljen.**

---

## 12:30 — Promjena autora za iduće commite
- Korisnik je odlučio: **od sada autor commita je `OleaD`** (obrt pod kojim trenutno radi).
- Odnosi se samo na **buduće commite**; postojeći `ed1957b` se ne mijenja.
- Email ostaje **zerix.m@gmail.com** (/github račun/) — korisnik je potvrdio da se zadržava kako ne bi bilo problema s GitHubom.
- Ne mijenjamo git config; za idući commit koristimo `git -c user.name="OleaD" -c user.email="zerix.m@gmail.com" commit ...`.
- Postojeći commit `ed1957b` ostaje s autorom `zerixmax <zerix.m@gmail.com>` (nije amendiran).

---

## 14:50 — Usporedba s `origin/laptop-v2.10-backup` (`b65ea5e`) i push `v2.11.1` na `main`

### 1. Pregled diffa (`HEAD..origin/laptop-v2.10-backup`)
- **Preneseno iz `v2.10` (`639befc`) — QR-only filtriranje:**
  - `src/components/Navigation.astro`: dodan filter `navWines = allWines.filter(wine => wine.objavljeno !== false && wine.featured === true)` (desktop dropdown + mobilni izbornik) da QR-only vina (`featured: false`, npr. NU, Basina, MONA) ne ulaze u navigaciju.
  - `src/pages/[lang]/index.astro`: `featuredVina` koristi strogi `w.featured === true`, a galerija na naslovnici iterira preko `featuredVina` umjesto `sortedVina`.
- **Već pokriveno i poboljšano u `ed1957b` (`v2.11.1`):**
  - `src/utils/wineApi.ts` (`limit=100`, `getCmsApiUrl()`, 60 s cache).
  - `src/pages/[lang]/vina/[...slug].astro` (`REGIJA` bez dvotočke s `flex items-start justify-between gap-4` i `text-right leading-snug`; uvjetno skrivanje praznog bloka `KARAKTER`; LOT `25/b1`; `theme_type`).
- **Namjerno ignorirano:**
  - `deploy.sh` (stari scp/PM2 workaround za stari hosting).
  - `src/data/versions.json` (uklonjen po dizajnu — `package.json` je jedini izvor verzije).
  - `scripts/seed-new-wines.mjs` iz laptop backupa (uklonio env-var provjeru i mapirao `alcohol` u root, dok živi CMS koristi `analiza.alkohol`).

### 2. Verifikacija i Push
- `npm run check` → **0 errors, 0 warnings, 0 hints**
- `npm run build` → SSR build OK (`@astrojs/node`)
- SSR `node ./dist/server/entry.mjs` na `127.0.0.1:4404` (port 4321 bio zauzet) + `SITE_URL=http://127.0.0.1:4404 npm run verify:qr` → **64/64, `QR KONTRAKT NETAKNUT`**
- HTML provjera: `/hr` ne prikazuje `nu-posip` niti `mona-rezerva`, prikazuje 7 istaknutih vina; direktni QR `/hr/vina/nu-posip` vraća `200`; `Regija` bez dvotočke, nema praznih navodnika `""`, footer `v2.11.1`.
- Commit napravljen s autorom `OleaD <zerix.m@gmail.com>` (`55ac2f4`) i pushan `main` na `origin/main` (`aa746aa..55ac2f4`).

---

## ✅ Sažetak dana (01.12.2026.)

### Isporučeno na `origin/main` (`v2.11.1`)
- **`ed1957b`** (`zerixmax <zerix.m@gmail.com>`): `feat: v2.11.1 — QR contract, UI fixes and VPS prep`
  - QR contract test (`scripts/verify-qr-contract.mjs` + `npm run verify:qr`), jedini izvor verzije u `package.json` (`scripts/sync-version.mjs`), popravak LOT `25/b1`, `theme_type`, legacy redirecti i `-2024` aliasi, `wineApi.ts` (`limit=100`, cache), SSR `sitemap.xml` / `rss.xml`, XSS sanitizacija u `RichText.astro`, a11y viewport, UI fix za redak `REGIJA` i prazan `KARAKTER`.
- **`55ac2f4`** (`OleaD <zerix.m@gmail.com>`): `fix: port QR-only featured filtering from laptop-v2.10-backup (v2.11.1)`
  - Preneseno strogo `featured === true` filtriranje iz `origin/laptop-v2.10-backup` (`639befc`) u `src/components/Navigation.astro` i `src/pages/[lang]/index.astro` (QR-only vina ostaju skrivena s naslovnice i iz navigacije, a dostupna putem direktnog QR linka).

### Backup referentne grane (s laptopa, `main` nije diran)
- **Astro frontend:** `zerixmax/mokalohr` → `laptop-v2.10-backup` (`b65ea5e`)
- **Payload CMS (Private):** `zerixmax/mokalohr-cms` → `laptop-backup` (`533820b`, bez `.env` i `*.db`)

### Verifikacija (finalno stanje na `main`)
- `npm run check`: **0 errors, 0 warnings, 0 hints**
- `npm run build`: SSR build OK (`@astrojs/node`)
- `npm run verify:qr` protiv lokalnog SSR builda: **64/64 (`QR KONTRAKT NETAKNUT`)**

### Ostavljeno za Fazu 2 (nakon sastanka s Borisom)
- **Čišćenje mrtvog koda:** ukloniti `src/lib/payload.ts`, `src/components/WineCard.astro`, `src/collections/Vina.ts`, neiskorištene pakete iz `package.json` te `ThemeToggle` (odluka: frontend ostaje isključivo tamna tema, CMS backend ostaje svijetla tema).
- **VPS / Coolify priprema:** zamijeniti postojeći Nginx `Dockerfile` čistim Node standalone kontejnerom (`node:20-alpine`, `npm ci`, `node ./dist/server/entry.mjs`) i dodati `.dockerignore` (Coolify već osigurava Traefik reverse proxy i SSL).
- **Sadržaj u CMS-u:** slike boca, `opis`, `character`, HR/EN prijevodi za nova vina.



