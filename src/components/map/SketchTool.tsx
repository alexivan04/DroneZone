import { useEffect, useRef, useState } from 'react';
import type { Polygon } from 'geojson';
import * as reactiveUtils from '@arcgis/core/core/reactiveUtils.js';
import type ArcgisPolygon from '@arcgis/core/geometry/Polygon.js';
import Graphic from '@arcgis/core/Graphic.js';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import type MapView from '@arcgis/core/views/MapView.js';
import SketchViewModel from '@arcgis/core/widgets/Sketch/SketchViewModel.js';
import { toArcgisPolygon, toGeoJsonPolygon } from '../../gis/serialization';
import { labelSymbol, sketchSymbol } from '../../gis/symbols';
import { ro } from '../../i18n/ro';
import Icon, { type IconName } from '../layout/Icon';

interface Props {
  view: MapView;
  initial: Polygon | null;
  color: string;
  label: string;
  /** Porneste direct cu punctele poligonului vizibile. */
  editOnOpen: boolean;
  onChange: (area: Polygon | null) => void;
}

interface Controls {
  draw: (tool: 'polygon' | 'rectangle') => void;
  edit: () => void;
  clear: () => void;
}

/**
 * Deseneaza si editeaza un singur poligon: aria de zbor a pilotului sau zona editata de admin.
 * Pentru alt poligon de pornire, componenta se monteaza din nou (prop-ul key).
 */
export default function SketchTool({ view, initial, color, label, editOnOpen, onChange }: Props) {
  const notify = useRef(onChange);
  const [controls, setControls] = useState<Controls | null>(null);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [hasArea, setHasArea] = useState(initial !== null);

  useEffect(() => {
    notify.current = onChange;
  });

  useEffect(() => {
    const layer = new GraphicsLayer({ title: 'Desen' });
    const labels = new GraphicsLayer({ title: 'Eticheta desenului' });
    view.map!.addMany([layer, labels]);
    const sketch = new SketchViewModel({
      view,
      layer,
      useLegacyCreateTools: true, // uneltele noi pot desena curbe, pe care GeoJSON nu le suporta
      defaultUpdateOptions: { tool: 'reshape', toggleToolOnClick: false, highlightOptions: { enabled: false } },
    });
    sketch.polygonSymbol = sketchSymbol(color);

    function placeLabel() {
      labels.removeAll();
      const geometry = layer.graphics.at(0)?.geometry as ArcgisPolygon | undefined;
      if (geometry?.centroid) labels.add(new Graphic({ geometry: geometry.centroid, symbol: labelSymbol(label, color) }));
    }

    let last = JSON.stringify(initial);
    function emit() {
      placeLabel();
      const graphic = layer.graphics.at(0);
      setHasArea(!!graphic);
      const area = graphic ? toGeoJsonPolygon(graphic.geometry as ArcgisPolygon) : null;
      // Iesirea din editare fara modificari nu trebuie sa anuleze verdictul.
      const text = JSON.stringify(area);
      if (text === last) return;
      last = text;
      notify.current(area);
    }

    function edit() {
      const graphic = layer.graphics.at(0);
      if (graphic) sketch.update(graphic).catch(() => {}); // intrerupta de alta unealta
    }

    if (initial) {
      const geometry = toArcgisPolygon(initial);
      layer.add(new Graphic({ geometry, symbol: sketchSymbol(color) }));
      placeLabel();
      view
        .when(() => view.goTo(geometry.extent!.clone().expand(2)))
        .then(() => editOnOpen && !sketch.destroyed && edit())
        .catch(() => {}); // animatia poate fi intrerupta de utilizator
    }

    const toolWatch = reactiveUtils.watch(
      () => sketch.activeTool,
      (tool) => {
        setActiveTool(tool ?? null);
        // Un popup deschis ar acoperi harta si ar prinde clicurile de desenare.
        if (tool) view.closePopup();
      },
    );

    sketch.on('create', (event) => {
      if (event.state !== 'complete') return;
      // Un desen nou il inlocuieste pe cel vechi.
      layer.graphics.removeMany(layer.graphics.filter((g) => g !== event.graphic).toArray());
      emit();
    });
    sketch.on('update', (event) => {
      const action = event.toolEventInfo?.type ?? '';
      if (event.state === 'complete' || /-stop$|^vertex-(add|remove)$/.test(action)) emit();
    });
    sketch.on(['undo', 'redo', 'delete'] as never, emit);

    setControls({
      draw: (tool) => void sketch.create(tool).catch(() => {}),
      edit,
      clear: () => {
        sketch.cancel();
        layer.removeAll();
        emit();
      },
    });

    return () => {
      toolWatch.remove();
      sketch.destroy();
      view.map?.removeMany([layer, labels]);
      layer.destroy();
      labels.destroy();
    };
    // Celelalte props conteaza doar la montare.
  }, [view]);

  const button = (icon: IconName, text: string, active: boolean, disabled: boolean, action: () => void) => (
    <button type="button" aria-label={text} title={text} aria-pressed={active} disabled={disabled} onClick={action}>
      <Icon name={icon} size={22} />
    </button>
  );

  return (
    <div className="sketch-tools card" role="toolbar" aria-label={ro.sketch.toolbar}>
      {button('polygon', ro.sketch.polygon, activeTool === 'polygon', !controls, () => controls?.draw('polygon'))}
      {button('rectangle', ro.sketch.rectangle, activeTool === 'rectangle', !controls, () => controls?.draw('rectangle'))}
      {button('edit', ro.sketch.edit, activeTool === 'reshape', !hasArea, () => controls?.edit())}
      {button('trash', ro.sketch.clear, false, !hasArea, () => controls?.clear())}
    </div>
  );
}
