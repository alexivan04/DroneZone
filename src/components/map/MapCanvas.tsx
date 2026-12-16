import { useEffect, useRef, useState, type ReactNode } from 'react';
import Graphic from '@arcgis/core/Graphic.js';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import OpenStreetMapLayer from '@arcgis/core/layers/OpenStreetMapLayer.js';
import ArcGISMap from '@arcgis/core/Map.js';
import MapView from '@arcgis/core/views/MapView.js';
import { INITIAL_VIEW } from '../../config/arcgis';
import { CATEGORY_COLORS, zoneColor } from '../../config/constants';
import { toArcgisPolygon } from '../../gis/serialization';
import { conflictSymbol, labelSymbol, overlapSymbol, zoneFill, zoneOutline } from '../../gis/symbols';
import { overlapOf } from '../../gis/verification';
import { zoneToGraphic } from '../../gis/zoneGraphics';
import type { Polygon } from 'geojson';
import type { FlightCheck, Zone } from '../../types';

interface Props {
  zones: Zone[];
  area: Polygon | null;
  /** null cat timp nu exista un verdict. */
  check: FlightCheck | null;
  children: (view: MapView) => ReactNode;
}

function createMap(container: HTMLDivElement) {
  // Harta de baza este estompata ca zonele sa iasa in evidenta.
  const base = new OpenStreetMapLayer({ effect: 'saturate(75%) opacity(80%)' });
  const fills = new GraphicsLayer({ title: 'Zone' });
  const outlines = new GraphicsLayer({ title: 'Contururi' });
  const highlights = new GraphicsLayer({ title: 'Conflicte' });
  const view = new MapView({
    container,
    map: new ArcGISMap({ layers: [base, fills, outlines, highlights] }),
    ...INITIAL_VIEW,
  });
  view.ui.move('zoom', 'top-right');
  return { view, fills, outlines, highlights };
}

export default function MapCanvas({ zones, area, check, children }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<ReturnType<typeof createMap> | null>(null);

  useEffect(() => {
    const created = createMap(container.current!);
    setMap(created);
    return () => {
      setMap(null);
      created.view.destroy();
    };
  }, []);

  useEffect(() => {
    if (!map) return;
    map.fills.removeAll();
    map.outlines.removeAll();
    map.fills.addMany(zones.map((z) => zoneToGraphic(z, zoneFill(z), true)));
    map.outlines.addMany(zones.map((z) => zoneToGraphic(z, zoneOutline(z))));
    // Etichete doar la zonele proprii: numele celor peste 1000 de zone oficiale ar acoperi harta.
    map.outlines.addMany(
      zones
        .filter((z) => z.kind === 'custom')
        .map((z) => new Graphic({ geometry: toArcgisPolygon(z.geometry).centroid, symbol: labelSymbol(z.name, zoneColor(z)) })),
    );
  }, [map, zones]);

  // Dupa verificare, restul zonelor se estompeaza si raman in evidenta doar conflictele.
  useEffect(() => {
    if (!map) return;
    map.fills.opacity = check ? 0.1 : 0.28;
    map.outlines.opacity = check ? 0.35 : 0.9;
    map.highlights.removeAll();
    if (!check || !area) return;
    map.highlights.addMany(check.conflicts.map((z) => zoneToGraphic(z, conflictSymbol(z))));
    const overlap = overlapOf(area, check.conflicts);
    const color = CATEGORY_COLORS[check.verdict === 'prohibited' ? 'prohibited' : 'restricted'];
    if (overlap) map.highlights.add(new Graphic({ geometry: overlap, symbol: overlapSymbol(color) }));
  }, [map, area, check]);

  return (
    <>
      <div ref={container} className="map" />
      {map && children(map.view)}
    </>
  );
}
