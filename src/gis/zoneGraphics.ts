import Graphic from '@arcgis/core/Graphic.js';
import { ro } from '../i18n/ro';
import type { Zone } from '../types';
import { toArcgisPolygon } from './serialization';
import { zoneSymbol } from './symbols';

export function zoneToGraphic(zone: Zone) {
  return new Graphic({
    geometry: toArcgisPolygon(zone.geometry),
    symbol: zoneSymbol(zone.category),
    attributes: {
      name: zone.name,
      category: ro.category[zone.category],
      limits: `${zone.lowerLimitM} - ${zone.upperLimitM} m`,
      authority: zone.authority,
    },
    popupTemplate: {
      title: '{name}',
      content: `<b>Categorie:</b> {category}<br><b>Altitudine:</b> {limits}<br><b>Autoritate:</b> {authority}`,
    },
  });
}
