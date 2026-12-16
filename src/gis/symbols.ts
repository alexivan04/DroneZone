import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol.js';
import Color from '@arcgis/core/Color.js';
import { SKETCH_COLOR, zoneColor } from '../config/constants';
import type { Zone } from '../types';

function fillSymbol(hex: string, opacity: number, width: number, style: 'solid' | 'dash' = 'solid') {
  const color = new Color(hex);
  const fill = color.clone();
  fill.a = opacity;
  return new SimpleFillSymbol({ color: fill, outline: { color, width, style } });
}

/** Umplere opaca: transparenta o da stratul, ca zonele suprapuse sa nu se inchida la culoare. */
export const zoneFill = (zone: Zone) => fillSymbol(zoneColor(zone), 1, 0);

export const zoneOutline = (zone: Zone) =>
  fillSymbol(zoneColor(zone), 0, 1, zone.kind === 'conditional' ? 'dash' : 'solid');

export const conflictSymbol = (zone: Zone) => fillSymbol(zoneColor(zone), 0.15, 2.5);

export const sketchSymbol = () => fillSymbol(SKETCH_COLOR, 0.35, 3);
