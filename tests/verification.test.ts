import type { Polygon } from 'geojson';
import { expect, test } from 'vitest';
import { toArcgisPolygon, toGeoJsonPolygon } from '../src/gis/serialization';
import { isValidOn, verifyFlight as verify } from '../src/gis/verification';
import type { Zone, ZoneCategory } from '../src/types';

const square = (x: number, y: number, size: number): Polygon => ({
  type: 'Polygon',
  coordinates: [[[x, y], [x + size, y], [x + size, y + size], [x, y + size], [x, y]]],
});
const reversed = (p: Polygon): Polygon => ({ ...p, coordinates: p.coordinates.map((r) => [...r].reverse()) });
const zone = (category: ZoneCategory, geometry: Polygon, lowerLimitM = 0): Zone => ({
  id: category, name: category, kind: 'permanent', category, geometry, lowerLimitM, upperLimitM: 1000, authority: 'test',
});

const day = new Date(2026, 11, 16);
const verifyFlight = (geometry: Polygon, maxAltitudeM: number, zones: Zone[], notamsReady = true) =>
  verify({ geometry, maxAltitudeM, day }, zones, notamsReady);

const area = square(26, 44, 0.1);
const over = square(26.05, 44.05, 0.1);

test('fara zone in conflict zborul este permis', () => {
  expect(verifyFlight(area, 100, [zone('prohibited', square(27, 44, 0.1))])).toEqual({ verdict: 'allowed', conflicts: [], dormant: [] });
});

test('verdictul depinde de categoria zonelor intersectate', () => {
  expect(verifyFlight(area, 100, [zone('restricted', over)]).verdict).toBe('approval');
  expect(verifyFlight(area, 100, [zone('authorization', over)]).verdict).toBe('approval');
  const both = verifyFlight(area, 100, [zone('restricted', over), zone('prohibited', over)]);
  expect(both.verdict).toBe('prohibited');
  expect(both.conflicts.map((z) => z.category)).toEqual(['prohibited', 'restricted']);
});

test('conteaza doar zonele care incep sub altitudinea maxima', () => {
  const high = [zone('prohibited', over, 120)];
  expect(verifyFlight(area, 120, high).verdict).toBe('allowed');
  expect(verifyFlight(area, 121, high).verdict).toBe('prohibited');
});

test('un NOTAM conteaza doar in zilele in care este valabil', () => {
  const notam = (from: Date, to: Date): Zone => ({
    ...zone('restricted', over), kind: 'notam', validFrom: from.toISOString(), validTo: to.toISOString(),
  });
  const today = notam(new Date(2026, 11, 16, 22), new Date(2026, 11, 17, 2));
  expect(verifyFlight(area, 100, [today]).verdict).toBe('approval');
  expect(isValidOn(today, new Date(2026, 11, 17))).toBe(true);
  expect(isValidOn(today, new Date(2026, 11, 18))).toBe(false);
  expect(isValidOn(today, new Date(2026, 11, 15))).toBe(false);
  expect(verifyFlight(area, 100, [notam(new Date(2026, 11, 15), new Date(2026, 11, 16))]).verdict).toBe('allowed');
});

test('zonele activabile prin NOTAM nu schimba verdictul, decat daca lipsesc datele NOTAM', () => {
  const conditional: Zone = { ...zone('restricted', over), kind: 'conditional' };
  const check = verifyFlight(area, 100, [conditional]);
  expect(check).toEqual({ verdict: 'allowed', conflicts: [], dormant: [conditional] });
  expect(verifyFlight(area, 100, [conditional], false)).toMatchObject({ verdict: 'approval', dormant: [] });
});

test('aria aflata complet in zona este in conflict, oricare ar fi orientarea inelelor', () => {
  const big = square(25, 43, 3);
  for (const a of [area, reversed(area)]) {
    for (const z of [big, reversed(big)]) {
      expect(verifyFlight(a, 100, [zone('prohibited', z)]).verdict).toBe('prohibited');
    }
  }
});

test('o gaura din zona nu este in conflict', () => {
  const ring: Polygon = {
    type: 'Polygon',
    coordinates: [...square(25, 43, 3).coordinates, ...reversed(square(25.5, 43.5, 1)).coordinates],
  };
  expect(verifyFlight(area, 100, [zone('prohibited', ring)]).verdict).toBe('allowed');
  expect(verifyFlight(square(25.1, 43.1, 0.1), 100, [zone('prohibited', ring)]).verdict).toBe('prohibited');
});

test('conversia ArcGIS - GeoJSON pastreaza poligonul si respinge autointersectarile', () => {
  const back = toGeoJsonPolygon(toArcgisPolygon(area))!;
  expect(new Set(back.coordinates[0].map(String))).toEqual(new Set(area.coordinates[0].map(String)));
  const bowtie: Polygon = { type: 'Polygon', coordinates: [[[26, 44], [27, 45], [27, 44], [26, 45], [26, 44]]] };
  expect(toGeoJsonPolygon(toArcgisPolygon(bowtie))).toBeNull();
});
