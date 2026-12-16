# Ghid pentru echipă

## 1. Ce trebuie instalat

- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) 22.18 sau mai nou (`node -v`)
- Java 21 sau mai nou (`java -version`), doar pentru emulatorul Firebase

## 2. Clonare și instalare

```bash
git clone https://github.com/alexivan04/DroneZone.git
cd DroneZone
git switch setup-m1
npm install
```

Dacă ai deja repository-ul: `git fetch`, `git switch setup-m1`, `git pull`, `npm install`.

Verifică numele cu care apar commit-urile tale, înainte de primul commit:

```bash
git config user.name "Numele Tău"
git config user.email "emailul-tau-de-GitHub"
```

## 3. Pornire

### Varianta A: local, cu emulator (recomandată pentru dezvoltare)

Nu ai nevoie de chei și nu poți strica datele reale.

1. Copiază `.env.emulator.example` cu numele `.env.local`.
2. Într-un terminal: `npm run emulators`. Prima pornire descarcă emulatorul.
3. În alt terminal: `npm run dev`, apoi deschide http://localhost:5173.

Conturile și zborurile create aici dispar când oprești emulatorul.

### Varianta B: cu Firebase-ul real al proiectului

1. Copiază `.env.example` cu numele `.env.local`.
2. Completează `VITE_FIREBASE_API_KEY` și `VITE_FIREBASE_APP_ID` din Firebase Console: Project settings > General > Your apps. Dacă nu ai acces la proiect, cere-i lui Ivan.
3. `npm run dev`, apoi deschide http://localhost:5173.

Dacă schimbi `.env.local`, repornește `npm run dev`.

**Nu urca în Git** fișierul `.env.local` și nicio cheie de serviciu (`*-firebase-adminsdk-*.json`). Repository-ul este public.

### Contul de administrator

1. Creează un cont obișnuit din aplicație: Autentificare > Înregistrează-te.
2. Rulează `npm run set-admin -- emailul@contului`. În varianta A merge direct. În varianta B este nevoie de cheia de serviciu, deci cere-i lui Ivan să ruleze comanda.
3. Ieși din cont și intră din tab-ul Administrator.

## 4. Verifică înainte de fiecare commit

```bash
npm run build        # TypeScript și build
npm test             # zone, server, verificare
npm run test:rules   # regulile Firestore; oprește întâi "npm run emulators"
```

## 5. Ce are fiecare de făcut

Pentru părțile deja scrise: citește codul, testează-l, corectează sau îmbunătățește ce găsești și asigură-te că îl poți explica la prezentare. Fă commit doar pentru ce ai lucrat tu.

### Duinea Darian-Petre: Firebase, conturi, zboruri

| Task | Stare | Unde | De făcut |
|---|---|---|---|
| T9 Autentificare | scris | `src/components/auth/`, `src/services/auth.ts`, `src/context/AuthContext.tsx` | revizuire; lipsește resetarea parolei |
| T10 Roluri și reguli | scris | `firestore.rules`, `tests/firestore.rules.test.ts`, `scripts/set-admin.mjs` | revizuire; regulile nu validează câmpurile unui zbor (de exemplu `verdict`, `maxAltitudeM`) |
| T14 Zborurile mele | scris | `src/services/flights.ts`, `src/components/flight/MyFlights.tsx` | revizuire |
| **T20 Publicare** | **de făcut** | `server/index.ts`, `README.md` | Firebase Hosting servește doar fișiere statice, iar API-ul nostru cere Node. Alege o găzduire cu Node, cu `npm run build` la build și `npm start` la pornire, și adaugă domeniul ei în Firebase Authentication > Settings > Authorized domains |

### Drăghici Gabriel: zone, administrare, dashboard

| Task | Stare | Unde | De făcut |
|---|---|---|---|
| T7, T8 Datele zonelor | scris | `server/normalize.ts`, `server/feed.ts`, `server/api.ts`, `tests/server.test.ts` | revizuire: compară câteva zone cu [harta ROMATSA](https://flightplan.romatsa.ro/init/drones) |
| T11 Afișarea zonelor | scris | `src/gis/zoneGraphics.ts`, `src/gis/symbols.ts`, `src/components/map/MapCanvas.tsx` | revizuire |
| T15 Editarea zonelor | scris | `src/components/admin/ZoneEditor.tsx`, `src/services/zones.ts` | revizuire |
| **T18 Dashboard și heatmap** | **de făcut** | `src/components/admin/Dashboard.tsx`, `src/gis/heatmap.ts` (fișiere goale) | statistici pe verdict, zonele cel mai des intersectate și zborurile pe lună, apoi heatmap cu `HeatmapRenderer` din câmpul `centroid`. Adminul are deja dreptul să citească toată colecția `flights`. Tab-ul se adaugă în `ADMIN_TABS` din `src/App.tsx`; macheta este Figura 5 din Docmost |

### Ivan Alexandru-Marian: hartă, verificare, 3D

| Task | Stare | Unde |
|---|---|---|
| T12, T13 Desenare și verdict | scris | `src/components/map/SketchTool.tsx`, `src/gis/verification.ts` |
| **T16 Vizualizare 3D** | **de făcut** | `src/gis/scene3d.ts` |
| **T17 Zona alternativă** | **de făcut** | `src/gis/alternative.ts` |

### Toți

- T19: testați aplicația pe fiecare rol (vizitator, pilot, administrator) și notați problemele pe Trello.
- T21: puneți sesiunile Gen AI folosite în `docs/ai-sessions/`.
- Actualizați documentația din Docmost: aplicația are acum un server propriu pentru datele ROMATSA, iar în Firestore rămân doar zonele adăugate de administrator.

## 6. Cum trimiți modificările

Lucrează pe un branch propriu, pornit din `setup-m1`:

```bash
git switch setup-m1
git pull
git switch -c dashboard            # un nume scurt pentru ce faci

# ... modificări ...

git add src/components/admin/Dashboard.tsx src/gis/heatmap.ts
git commit -m "Dashboard cu statistici pe zboruri"
git push -u origin dashboard
```

Apoi deschide pe GitHub un pull request către `setup-m1` și cere review unui coleg.

## Probleme frecvente

| Problemă | Soluție |
|---|---|
| `Unknown file extension ".ts"` | versiunea de Node este prea veche; instalează 22.18 sau mai nou |
| „Datele ROMATSA nu sunt disponibile” | verifică internetul și dacă se deschide http://localhost:5173/api/status |
| Autentificarea nu merge în varianta A | verifică dacă rulează `npm run emulators` |
| Portul 8080 sau 9099 este ocupat | oprește emulatorul pornit în alt terminal |
