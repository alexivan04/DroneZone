import { useEffect, useRef } from 'react';
import type { Polygon } from 'geojson';
import type ArcgisPolygon from '@arcgis/core/geometry/Polygon.js';
import Graphic from '@arcgis/core/Graphic.js';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer.js';
import * as reactiveUtils from '@arcgis/core/core/reactiveUtils.js';
import type MapView from '@arcgis/core/views/MapView.js';
import Sketch from '@arcgis/core/widgets/Sketch.js';
import { toArcgisPolygon, toGeoJsonPolygon } from '../../gis/serialization';
import { sketchSymbol } from '../../gis/symbols';

interface Props {
  view: MapView;
  initial: Polygon | null;
  onChange: (area: Polygon | null) => void;
}

/**
 * Deseneaza si editeaza un singur poligon: aria de zbor a pilotului sau zona editata de admin.
 * Pentru alt poligon de pornire, componenta se monteaza din nou (prop-ul key).
 */
export default function SketchTool({ view, initial, onChange }: Props) {
  const notify = useRef(onChange);
  useEffect(() => {
    notify.current = onChange;
  });

  useEffect(() => {
    const layer = new GraphicsLayer({ title: 'Desen' });
    view.map!.add(layer);
    const sketch = new Sketch({
      view,
      layer,
      useLegacyCreateTools: true, // uneltele noi pot desena curbe, pe care GeoJSON nu le suporta
      availableCreateTools: ['polygon', 'rectangle'],
      creationMode: 'single',
      visibleElements: {
        selectionTools: { 'lasso-selection': false, 'rectangle-selection': false },
        duplicateButton: false,
        settingsMenu: false,
        snappingControls: false,
      },
    });
    sketch.viewModel.polygonSymbol = sketchSymbol();
    view.ui.add(sketch, 'top-right');

    let last = JSON.stringify(initial);
    function emit() {
      const graphic = layer.graphics.at(0);
      const area = graphic ? toGeoJsonPolygon(graphic.geometry as ArcgisPolygon) : null;
      // Iesirea din editare fara modificari nu trebuie sa anuleze verdictul.
      const text = JSON.stringify(area);
      if (text === last) return;
      last = text;
      notify.current(area);
    }

    if (initial) {
      const geometry = toArcgisPolygon(initial);
      layer.add(new Graphic({ geometry, symbol: sketchSymbol() }));
      view
        .when(() => view.goTo(geometry.extent!.clone().expand(2)))
        .catch(() => {}); // animatia poate fi intrerupta de utilizator
    }

    // Un popup deschis ar acoperi harta si ar prinde clicurile de desenare.
    const popupWatch = reactiveUtils.watch(
      () => sketch.activeTool,
      (tool) => {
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
      if (event.state === 'complete' || event.toolEventInfo?.type.endsWith('-stop')) emit();
      if (/^vertex-(add|remove)$/.test(event.toolEventInfo?.type ?? '')) emit();
    });
    sketch.on(['undo', 'redo', 'delete'] as never, emit);

    return () => {
      popupWatch.remove();
      sketch.destroy();
      view.map?.remove(layer);
      layer.destroy();
    };
    // "initial" conteaza doar la montare.
  }, [view]);

  return null;
}
