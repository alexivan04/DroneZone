import * as geometryEngine from '@arcgis/core/geometry/geometryEngine.js';
import ArcgisPolygon from '@arcgis/core/geometry/Polygon.js';
import * as webMercatorUtils from '@arcgis/core/geometry/support/webMercatorUtils.js';
import type { Polygon } from 'geojson';

/** Aria cu semn a unui inel: pozitiva daca inelul este antiorar. */
function signedArea(ring: number[][]) {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return area;
}

/**
 * ArcGIS vrea inelul exterior orar si gaurile antiorare. Orientarea se verifica la fiecare inel,
 * pentru ca o parte din zonele ROMATSA nu respecta orientarea din RFC 7946.
 */
export function toArcgisPolygon(geometry: Polygon) {
  return new ArcgisPolygon({
    rings: geometry.coordinates.map((ring, i) => {
      const clockwise = signedArea(ring) < 0;
      return clockwise === (i === 0) ? ring : [...ring].reverse();
    }),
    spatialReference: { wkid: 4326 },
  });
}

/**
 * Poligonul desenat pe harta -> GeoJSON in WGS84.
 * Returneaza null daca nu are exact un contur exterior (de exemplu, laturile se intersecteaza).
 */
export function toGeoJsonPolygon(polygon: ArcgisPolygon): Polygon | null {
  const wgs84 = polygon.spatialReference?.isWebMercator
    ? (webMercatorUtils.webMercatorToGeographic(polygon) as ArcgisPolygon)
    : polygon;
  const simple = geometryEngine.simplify(wgs84) as ArcgisPolygon | null;
  if (!simple) return null;
  const rings = simple.rings.map((ring) =>
    ring.map(([x, y]) => [Number(x.toFixed(6)), Number(y.toFixed(6))]).reverse(),
  );
  const outer = rings.filter((ring) => signedArea(ring) > 0);
  if (outer.length !== 1) return null;
  return { type: 'Polygon', coordinates: [outer[0], ...rings.filter((ring) => ring !== outer[0])] };
}

export function centroidOf(geometry: Polygon) {
  const { latitude, longitude } = toArcgisPolygon(geometry).centroid!;
  return { lat: latitude!, lng: longitude! };
}
