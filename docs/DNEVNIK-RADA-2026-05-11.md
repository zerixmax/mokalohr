# DNEVNIK RADA - 11.05.2026.

## 📅 STATUS PROJEKTA
- **Astro Frontend:** v2.9.1 (Filtrirana navigacija i galerija)
- **Payload CMS:** v2.4.0 (Uspješno seedana nova vina)
- **Zadnji radni dan:** 08.05.2026.

---

## ✅ OBAVLJENO (11.05.2026.)

### 1. Objava novih vina (Bulk Seed)
Uspješno je pokrenuta skripta `npm run seed:wines` koja je unijela 6 novih etiketa (HR+EN) na produkcijski CMS.
- **Problem:** Inicijalna skripta je pucala jer su polja na produkciji bila drukčija od lokalne definicije.
- **Rješenje:** Popravljeno mapiranje polja `alcohol` i `character`.

**Snippet popravljene skripte:**
```javascript
const body = {
    naziv: data.naziv,
    slug,
    lot,
    godiste: String(year),
    year,
    character: data.character, // Mapirano prema produkcijskom API-ju
    alcohol: data.alcohol,     // Mapirano u root objekta
    objavljeno: true,
    featured: false,           // Sakriveno s naslovnice
    _status: "published",
};
```

### 2. Sakrivanje vina iz navigacije (QR-only mode) - FIX
Inicijalni filter nije radio ispravno jer je Payload CMS vraćao samo 10 dokumenata (default limit), što je uzrokovalo nestanak starih vina iz navigacije nakon dodavanja novih.

**Popravci:**
- **API Limit:** U `src/utils/wineApi.ts` dodan parametar `limit=100` kako bi se dohvatila sva vina.
- **Eksplicitni Filter:** U `Navigation.astro` i `index.astro` filter promijenjen iz `!== false` u `=== true`. 
- **UX Pravilo:** Vina se pojavljuju u meniju samo ako je u CMS-u ručno označeno **"Istaknuto (Naslovnica)"**. Nova vina su po defaultu `featured: false` i time vidljiva samo preko direktnog QR linka.

### 4. Build i priprema za Deployment
- **Verzija:** Podignuta na **v2.9.2** (vidljivo u footeru za potvrdu deploymenta).
- **Astro Build:** Uspješno izvršen `npm run build`. Rezultat je u `dist/` mapi.
- **Prijenos:** Pripremljene datoteke za ručni FTP prijenos (dist/, package.json, package-lock.json).

### 5. Git Commit
- Sve promjene (API limit fix, featured filter, version bump) su commitane u lokalni repozitorij.

---

## 📝 ZAKLJUČAK DANA
Danas smo uspješno:
- ✅ Seeding: Unijeli 6 novih vina u produkcijski CMS.
- ✅ UX Fix: Sakrili nova vina iz navigacije i galerije (dostupna samo preko QR linka).
- ✅ API Fix: Riješen problem s limitom od 10 stavki (povećano na 100).
- ✅ Versioning: Podignuta verzija na v2.9.2 radi lakše validacije.
- ✅ Build: Generirali produkcijsku verziju frontenda spremnu za server.
- ✅ Docs: Ažurirali dnevnik rada i TODO listu.

---

## 📝 BILJEŠKE
- Nastavljamo strogo poštujući "Zlatna pravila arhitekture" od 07.05.2026.
- Fokus je na stabilnosti i UX-u za klijenta.
- QR kodovi su prioritet P0 - ne mijenjati slugove!
