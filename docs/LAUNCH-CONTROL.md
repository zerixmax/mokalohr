# 🚀 LAUNCH CONTROL: Mrgudić Bura Vina v2.11.1
**Priprema za deploy na VPS**

Totohost se više **ne koristi**. Podatak o ručnom `v2.10.0` buildu (ZIP `dist/` + host-side Express `server.cjs`) arhiviran je u `docs/DNEVNIK-RADA-2026-12-01.md` i objašnjava povijesnu razliku verzija GitHub vs live. To nije budući deploy model.

**Cilj (faza 2):** jedan rez na VPS — frontend (Node/SSR) + CMS (SQLite + uploads) na istom stroju.

---

## 🛰️ 1. CMS provjera (prije builda)
CMS je izvorni podatak; frontend ga samo čita.

```bash
curl -sS 'https://cms.mokalo.hr/api/vina?limit=100' | python3 -m json.tool
```

- [ ] `totalDocs = 14`, `hasNextPage = false`
- [ ] Nema slugova sa `-2024`
- [ ] `theme_type` je top-level polje (`Marica-Red`, `Rukatac-Blue`, `Amare-Gold`)

---

## 🏗️ 2. Build + QR kontrakt (lokalno)

```bash
npm ci
npm run check
npm run verify:qr
npm run build
```

- [ ] `npm run check` → 0 errors / 0 warnings / 0 hints
- [ ] `verify:qr` → **64/64**, `QR KONTRAKT NETAKNUT`
- [ ] `npm run build` → SSR output (`dist/server/entry.mjs`, `dist/client/`)

Ako `verify:qr` padne — **ne deployati**.

---

## 🖥️ 3. VPS deploy (faza 2 — još nije implementirano)

Plan, ne još izvedeno:

- [ ] Node standalone iza reverse proxyja (Nginx/Caddy), ne statički Nginx root
- [ ] `CMS_URL` postavljen na VPS interni URL CMS-a
- [ ] CMS + SQLite baza + `uploads/` preneseni izvan repozitorija (sigurnosna kopija, ne u git)
- [ ] Env tajne (`PAYLOAD_SECRET`, `CMS_URL`) izvan repozitorija
- [ ] Health-check i restart politika procesa
- [ ] Stari Totohost `server.cjs` se **ne prenosi** — koristi se `npm run start` ili ekvivalentni Node proces bez wrappera

---

## 🧪 4. Finalni QA na VPS

```bash
SITE_URL=https://mokalo.hr npm run verify:qr
```

- [ ] **64/64** — 7 tiskanih QR putanja `/hr/vina/{slug}/25/b1` → 200
- [ ] LOT prikazuje **`25/b1`** (ne `25`, ne `LOT05022025`)
- [ ] Teme: Rukatac/Sivi = plava, Mare = zlatna, ostali = crvena
- [ ] 4 stara `/QRvina/*.html` + `-2024` aliasi završavaju na kanonskim slugovima (200)
- [ ] Footer prikazuje **v2.11.1**
- [ ] `/sitemap.xml` → 31 URL (HR + EN, uklj. `mona-rezerva`)
- [ ] `/rss.xml` se generira iz CMS-a
- [ ] Zoom nije blokiran; RichText ne propušta sirovi HTML

Tiskani QR kodovi se **ne mijenjaju**. Nijedan CMS slug se ne mijenjuje.

---

- **Lead Architect:** z3r1x
- **Deploy model:** VPS (Node/SSR + CMS), "jedan rez"
- **Verzija:** v2.11.1
- **Status:** kod spreman, VPS korak pending
- **Potpis:** __________________________
