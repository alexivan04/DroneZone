import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol.js';
import TextSymbol from '@arcgis/core/symbols/TextSymbol.js';
import Color from '@arcgis/core/Color.js';
import { zoneColor } from '../config/constants';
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

export const sketchSymbol = (hex: string) => fillSymbol(hex, 0.35, 2.5);

/** Partea din zbor care se suprapune cu zonele in conflict. */
export const overlapSymbol = (hex: string) =>
  new SimpleFillSymbol({ color: hex, style: 'backward-diagonal', outline: { color: hex, width: 1.5 } });

export const labelSymbol = (text: string, hex: string) =>
  new TextSymbol({
    text,
    color: Color.blendColors(new Color(hex), new Color('#000'), 0.3),
    haloColor: '#fff',
    haloSize: 1.5,
    font: { size: 11, weight: 'bold', family: 'sans-serif' },
    verticalAlignment: 'middle',
  });
