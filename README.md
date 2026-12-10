# DroneZone
Aplicație web GIS pentru piloții de drone: desenezi pe hartă aria de zbor și afli dacă zborul e permis, necesită aviz sau e interzis în România. ArcGIS Maps SDK, Firebase, vizualizare 3D a spațiului aerian.


## Pornire locală

Necesită Node.js 22.

```bash
npm install
cp .env.example .env.local   # completează cheile din Firebase Console
npm run dev                  # http://localhost:5173
```

Fără `.env.local`, aplicația pornește cu zonele din `data/zones.geojson`.

Alte comenzi: `npm run build`, `npm test`, `npm run import-zones` (încarcă zonele în Firestore).

## Baza de date

Cloud Firestore, proiectul `dronezone-82663`, cu colecțiile `users`, `zones` și `flights`. Regulile de acces sunt în `firestore.rules`.

## Resurse GIS

| Resursă | Tip | Utilizare |
|---|---|---|
| OpenStreetMap | servicii de dale (tiles) | harta de bază, fără API key |
| `data/zones.geojson` | GeoJSON, poligoane WGS84 | setul inițial de zone, importat în Firestore |
| Harta zonelor geografice UAS ROMATSA | hartă oficială | referință pentru corectarea zonelor |

Nu folosim un Feature Service ArcGIS, deci restricția conturilor publice nu ne afectează.

**Zonele actuale sunt provizorii:** cercuri în jurul unor puncte din București și Ilfov. Razele, altitudinile, categoriile și autoritățile sunt estimate și trebuie verificate pe harta ROMATSA.
