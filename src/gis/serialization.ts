import Polygon from '@arcgis/core/geometry/Polygon.js';
import type { Polygon as GeoJsonPolygon } from 'geojson';

// Inelele GeoJSON exterioare sunt antiorare, iar ArcGIS le vrea orare.
export function toArcgisPolygon(geometry: GeoJsonPolygon) {
  return new Polygon({
    rings: geometry.coordinates.map((ring) => [...ring].reverse()),
    spatialReference: { wkid: 4326 },
  });
}
