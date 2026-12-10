import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol.js';
import Color from '@arcgis/core/Color.js';
import { CATEGORY_COLORS } from '../config/constants';
import type { ZoneCategory } from '../types';

export function zoneSymbol(category: ZoneCategory) {
  const outline = new Color(CATEGORY_COLORS[category]);
  const fill = outline.clone();
  fill.a = 0.35;
  return new SimpleFillSymbol({ color: fill, outline: { color: outline, width: 2 } });
}
