import type SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol.js';
import Graphic from '@arcgis/core/Graphic.js';
import { formatPeriod, limitsOf, ro } from '../i18n/ro';
import type { Zone } from '../types';
import { toArcgisPolygon } from './serialization';

/** Textele vin din surse externe, deci sunt puse in pagina ca text, nu ca HTML. */
function popupContent(zone: Zone) {
  const root = document.createElement('div');
  const rows = [
    [ro.popup.kind, ro.kind[zone.kind]],
    [ro.popup.category, ro.category[zone.category]],
    [ro.popup.limits, limitsOf(zone)],
    [ro.popup.period, formatPeriod(zone)],
    [ro.popup.authority, zone.authority],
    [ro.popup.message, zone.message],
  ];
  for (const [label, value] of rows) {
    if (!value) continue;
    const row = document.createElement('p');
    row.className = 'popup-row';
    const title = document.createElement('b');
    title.textContent = `${label}: `;
    row.append(title, value);
    root.append(row);
  }
  return root;
}

export function zoneToGraphic(zone: Zone, symbol: SimpleFillSymbol, withPopup = false) {
  return new Graphic({
    geometry: toArcgisPolygon(zone.geometry),
    symbol,
    popupTemplate: withPopup ? { title: zone.name, content: () => popupContent(zone) } : null,
  });
}
