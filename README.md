# PÅ PLATS – spelarappen

PWA (Vite, React, Mapbox GL) för platsbaserade upplevelser: tipspromenader, mordgåtor, detektivgåtor för barn och utforskning. Spelarna öppnar den på **paplats.pixelworks.se**, skriver in en kod och spelar i webbläsaren utan konto eller installation.

Backenden, admin och driftmanualen finns i det privata repot `andersasplundberggren/paplats` (se `README.md` och `docs/driftmanual.md` där).

## Två domäner

| Domän | Innehåll | Repo | Deploy |
|---|---|---|---|
| paplats.pixelworks.se | Spelarappen (det här repot) | `frontend` (publikt) | GitHub Actions: end-to-end-tester → bygge → rsync av `dist/` till `~/paplats.pixelworks.se/` |
| api.pixelworks.se | API, admin, superadmin | `paplats` (privat) | GitHub Actions: tester → `scripts/deploy.sh` på servern |

- Det här repots deploy skriver aldrig till `~/api.pixelworks.se/`.
- Appen pratar med backenden via `VITE_API_BASE` (`https://api.pixelworks.se/api/v1`), som sätts som GitHub-secret vid bygget.
- Mappen `Backend/` här är en gammal, git-ignorerad kopia från maj 2026. Ändra aldrig där.

## Köra lokalt

```bash
cp .env.example .env   # fyll i VITE_MAPBOX_TOKEN och VITE_API_BASE
npm install
npm run dev
```

Bygg till en mapp utanför iCloud om bygget hänger (mappen ligger i Dokument, som synkas):

```bash
npx vite build --outDir /tmp/paplats-dist --emptyOutDir
```

## Tester

End-to-end-testerna ligger i backend-repot och spelar igenom appen i Chromium mot backend och en testdatabas, inklusive tillgänglighetstester (axe-core och tangentbord). Kör dem därifrån:

```bash
cd ~/Developer/paplats-backend
npm run test:db
FRONTEND_DIR=~/Documents/paplats-pwa-vite npm run test:e2e
```

Vid push kör båda reponas GitHub Actions samma tester mot det andra repots senaste version. Ändras både appen och testerna: pusha appen först.

## Mappar

```
src/
  main.jsx          startar kartan och appen; Mapbox utan prestandamätningar
  App.jsx           skärmväxling och session
  screens/          kodskärm, intro, karta, slutskärm
  components/       paneler (Modal), innehållsblock, mordgåtans delar
  lib/              API, kö för svar utan täckning (network.js), lagring, geo, notiser, testläge
```

## Riktlinjer

- **Tillgänglighet (WCAG 2.1 AA):** paneler och dialoger använder `Modal`; ikonknappar har `aria-label`; text i färg använder `--accent-text`, `--green-text` med flera (inte `--accent`), och text på orange knappar `--on-accent`.
- **Integritet:** positionen används bara i telefonen och skickas aldrig till servern. Appen frågar inte efter kontaktuppgifter.
- **Mapbox:** upphovsrätten och loggan ska synas (de ligger ovanför rutorna längst ner).
