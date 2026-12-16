# DroneZone
Aplicație web GIS pentru piloții de drone: desenezi pe hartă aria de zbor și afli dacă zborul e permis, necesită aviz sau e interzis în România. ArcGIS Maps SDK, Firebase, vizualizare 3D a spațiului aerian.


## Pornire locală

Pentru colegii de echipă: pașii compleți și ce are fiecare de făcut sunt în [docs/ghid-echipa.md](docs/ghid-echipa.md).

Necesită Node.js 22.18 sau mai nou.

```bash
npm install
cp .env.example .env.local   # completează cheile din Firebase Console
npm run dev                  # http://localhost:5173
```

`npm run dev` pornește și aplicația, și API-ul. Fără `.env.local`, harta și zonele oficiale funcționează, dar nu și conturile, zborurile și zonele proprii.

| Comandă | Rol |
|---|---|
| `npm run build` | verificare TypeScript și build de producție |
| `npm start` | serverul de producție (aplicația din `dist` și API-ul), pe portul `PORT` sau 3000 |
| `npm test` | teste pentru server, zone și modulul de verificare |
| `npm run test:rules` | teste pentru regulile Firestore, în emulator (necesită Java 21+) |
| `npm run emulators` | Firebase local, pentru teste fără date reale (necesită Java 21+) |
| `npm run import-zones` | importă în Firestore zonele demonstrative din `data/zones.geojson`, ca zone proprii |
| `npm run set-admin -- <email> [pilot]` | schimbă rolul unui cont deja înregistrat |

`import-zones` și `set-admin` cer `GOOGLE_APPLICATION_CREDENTIALS` în `.env.local`.

## Funcționalități (M2)

- **Vizitator:** vede harta și zonele, cu detalii în popup; se poate înregistra și autentifica.
- **Pilot:** desenează aria de zbor, introduce numele, altitudinea și data, primește verdictul și lista zonelor în conflict; își salvează, redeschide și șterge zborurile.
- **Autentificare:** pagina `#/autentificare` pentru piloți (cu înregistrare) și `#/admin` pentru administratori. Un cont devine administrator cu `npm run set-admin -- <email>`.
- **Administrator:** adaugă, editează (inclusiv geometria, pe hartă) și șterge zonele proprii. Zonele oficiale nu se editează.

Verdictul ține cont de zonele care intersectează aria, sunt valabile în ziua zborului și încep sub altitudinea maximă: o zonă `prohibited` înseamnă „Interzis”, orice altă zonă înseamnă „Necesită aviz”, iar fără conflicte zborul este „Permis”. Verdictul se recalculează singur când se schimbă zonele.

Aproximativ 90 de zone permanente cer aviz doar „when activated by NOTAM”. Ele sunt semnalate, dar nu schimbă verdictul; activarea lor apare ca NOTAM separat. Dacă datele NOTAM lipsesc, sunt considerate active. Limitele ROMATSA folosesc referințe diferite (AGL, AMSL, FL) și sunt comparate ca metri, fără corecție de relief.

Vizualizarea 3D, aria alternativă și dashboard-ul sunt planificate pentru etapa următoare.

## API

Serverul din `server/` citește datele publicate de ROMATSA, le aduce la un format comun și le ține în memorie. Aplicația întreabă `/api/status` în fiecare minut și descarcă doar ce s-a schimbat. Serverul este necesar pentru că fișierul zonelor nu permite acces direct din alte site-uri.

| Adresă | Conținut | Reîmprospătare de la ROMATSA |
|---|---|---|
| `GET /api/status` | versiunea, numărul de zone și ora ultimei verificări | - |
| `GET /api/zones` | zonele permanente din toată țara | cel mult la 15 minute |
| `GET /api/notams` | restricțiile temporare (NOTAM) | cel mult la 2 minute |

Dacă ROMATSA nu răspunde, API-ul păstrează ultima versiune bună, iar aplicația afișează că datele pot fi vechi.

## Baza de date

Cloud Firestore, proiectul `dronezone-82663`, urmărit live din aplicație. Regulile de acces sunt în `firestore.rules`.

| Colecție | Conținut |
|---|---|
| `users` | profilul și rolul fiecărui cont |
| `flights` | planurile de zbor ale piloților |
| `zones` | doar zonele adăugate de administrator |

## Resurse GIS

| Resursă | Tip | Utilizare |
|---|---|---|
| OpenStreetMap | servicii de dale (tiles) | harta de bază, fără API key |
| [ROMATSA, zone UAS](https://flightplan.romatsa.ro/init/drones) | JSON, poligoane WGS84 | zonele permanente |
| ROMATSA, restricții NOTAM | serviciu WFS (GeoServer), GeoJSON | restricțiile temporare |
| `data/zones.geojson` | GeoJSON, poligoane WGS84 | zone demonstrative, cu limite estimate; aplicația nu le folosește direct |

Nu folosim un Feature Service ArcGIS, deci restricția conturilor publice nu ne afectează.
