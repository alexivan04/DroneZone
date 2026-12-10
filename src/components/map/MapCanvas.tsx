import { useEffect, useRef } from 'react';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import OpenStreetMapLayer from '@arcgis/core/layers/OpenStreetMapLayer.js';
import ArcGISMap from '@arcgis/core/Map.js';
import MapView from '@arcgis/core/views/MapView.js';
import { INITIAL_VIEW } from '../../config/arcgis';
import { zoneToGraphic } from '../../gis/zoneGraphics';
import type { Zone } from '../../types';

export default function MapCanvas({ zones }: { zones: Zone[] }) {
  const container = useRef<HTMLDivElement>(null);
  const zonesLayer = useRef<GraphicsLayer | null>(null);

  useEffect(() => {
    const layer = new GraphicsLayer({ title: 'Zone' });
    const view = new MapView({
      container: container.current!,
      map: new ArcGISMap({ layers: [new OpenStreetMapLayer(), layer] }),
      ...INITIAL_VIEW,
    });
    zonesLayer.current = layer;
    return () => {
      zonesLayer.current = null;
      view.destroy();
    };
  }, []);

  useEffect(() => {
    const layer = zonesLayer.current;
    if (!layer) return;
    layer.removeAll();
    layer.addMany(zones.map(zoneToGraphic));
  }, [zones]);

  return <div ref={container} className="map" />;
}
