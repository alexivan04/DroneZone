import type ArcgisPolygon from '@arcgis/core/geometry/Polygon.js';
import * as geometryEngine from '@arcgis/core/geometry/geometryEngine.js';
import type { Polygon } from 'geojson';
import type { FlightCheck, Verdict, Zone } from '../types';
import { toArcgisPolygon } from './serialization';

// Verificarea se reface la fiecare actualizare a datelor, deci geometriile convertite se pastreaza.
const polygons = new WeakMap<Zone, ArcgisPolygon>();

function polygonOf(zone: Zone) {
  let polygon = polygons.get(zone);
  if (!polygon) {
    polygon = toArcgisPolygon(zone.geometry);
    polygons.set(zone, polygon);
  }
  return polygon;
}

/** Un NOTAM conteaza in toate zilele (ora locala) pe care le atinge; celelalte zone, mereu. */
export function isValidOn(zone: Zone, day: Date) {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const end = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  return (!zone.validFrom || new Date(zone.validFrom) < end) && (!zone.validTo || new Date(zone.validTo) > start);
}

interface Flight {
  geometry: Polygon;
  maxAltitudeM: number;
  day: Date;
}

/**
 * O zona este in conflict daca este valabila in ziua zborului, intersecteaza aria si incepe sub
 * altitudinea maxima. O zona interzisa da verdictul "interzis"; orice alta zona in conflict cere aviz.
 *
 * Zonele "conditional" cer aviz doar cand le activeaza un NOTAM, iar acela apare separat in lista.
 * Fara date NOTAM nu stim daca sunt active, deci le consideram in conflict.
 */
export function verifyFlight(flight: Flight, zones: Zone[], notamsReady: boolean): FlightCheck {
  const area = toArcgisPolygon(flight.geometry);
  const hits = zones.filter(
    (z) =>
      z.lowerLimitM < flight.maxAltitudeM &&
      isValidOn(z, flight.day) &&
      geometryEngine.intersects(area, polygonOf(z)),
  );
  const isDormant = (z: Zone) => notamsReady && z.kind === 'conditional';
  // Zonele interzise decid verdictul, deci apar primele.
  const conflicts = hits
    .filter((z) => !isDormant(z))
    .sort((a, b) => Number(b.category === 'prohibited') - Number(a.category === 'prohibited'));
  let verdict: Verdict = 'allowed';
  if (conflicts.some((z) => z.category === 'prohibited')) verdict = 'prohibited';
  else if (conflicts.length > 0) verdict = 'approval';
  return { verdict, conflicts, dormant: hits.filter(isDormant) };
}

/** Partea din aria de zbor acoperita de zonele in conflict; null daca nu exista. */
export function overlapOf(area: Polygon, conflicts: Zone[]): ArcgisPolygon | null {
  if (conflicts.length === 0) return null;
  const zones = geometryEngine.union(conflicts.map(polygonOf));
  return geometryEngine.intersect(toArcgisPolygon(area), zones!) as ArcgisPolygon | null;
}
