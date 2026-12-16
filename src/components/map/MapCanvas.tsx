import { useEffect, useRef, useState, type ReactNode } from 'react';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import OpenStreetMapLayer from '@arcgis/core/layers/OpenStreetMapLayer.js';
import ArcGISMap from '@arcgis/core/Map.js';
import MapView from '@arcgis/core/views/MapView.js';
import { INITIAL_VIEW } from '../../config/arcgis';
import { conflictSymbol, zoneFill, zoneOutline } from '../../gis/symbols';
import { zoneToGraphic } from '../../gis/zoneGraphics';
import type { Zone } from '../../types';

interface Props {
  zones: Zone[];
  /** Zonele in conflict cu zborul verificat; null cat timp nu exista un verdict. */
  conflicts: Zone[] | null;
  children: (view: MapView) => ReactNode;
}

function createMap(container: HTMLDivElement) {
  // Harta de baza este estompata ca zonele sa iasa in evidenta.
  const base = new OpenStreetMapLayer({ effect: 'grayscale(60%) opacity(65%)' });
  const fills = new GraphicsLayer({ title: 'Zone' });
  const outlines = new GraphicsLayer({ title: 'Contururi' });
  const highlights = new GraphicsLayer({ title: 'Conflicte' });
  const view = new MapView({
    container,
    map: new ArcGISMap({ layers: [base, fills, outlines, highlights] }),
    ...INITIAL_VIEW,
  });
  return { view, fills, outlines, highlights };
}

export default function MapCanvas({ zones, conflicts, children }: Props) {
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
  }, [map, zones]);

  // Dupa verificare, restul zonelor se estompeaza si raman in evidenta doar conflictele.
  useEffect(() => {
    if (!map) return;
    map.fills.opacity = conflicts ? 0.06 : 0.2;
    map.outlines.opacity = conflicts ? 0.25 : 0.9;
    map.highlights.removeAll();
    map.highlights.addMany((conflicts ?? []).map((z) => zoneToGraphic(z, conflictSymbol(z))));
  }, [map, conflicts]);

  return (
    <>
      <div ref={container} className="map" />
      {map && children(map.view)}
    </>
  );
}
