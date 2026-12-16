// Transforma datele publicate de ROMATSA in formatul Zone al aplicatiei.
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import type { Zone, ZoneCategory } from '../src/types/index.ts';

type ZoneProperties = Record<'zone_id' | 'lower_lim' | 'upper_lim' | 'contact', string>;
type NotamProperties = Record<'serie' | 'dfrom' | 'dto' | 'mesaj' | 'tip', string>;

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** "120 m AGL", "2000 FT AMSL", "FL105", "GND" -> metri; null daca nu exista o valoare ("BY NOTAM"). */
export function toMeters(text: string): number | null {
  const t = text.toUpperCase().trim();
  if (/^(GND|SFC)\b/.test(t)) return 0;
  const level = t.match(/^FL\s*(\d+)/);
  if (level) return Math.round(Number(level[1]) * 100 * 0.3048);
  const value = t.match(/^(\d+(?:\.\d+)?)\s*(M|FT)\b/);
  if (!value) return null;
  return Math.round(Number(value[1]) * (value[2] === 'M' ? 1 : 0.3048));
}

/** Cinci zecimale inseamna aproximativ 1 m, suficient aici si mult mai putin de transferat. */
function roundGeometry(geometry: Polygon): Polygon {
  return {
    type: 'Polygon',
    coordinates: geometry.coordinates.map((ring) =>
      ring.map(([x, y]) => [Number(x.toFixed(5)), Number(y.toFixed(5))]),
    ),
  };
}

function permanentZone({ properties: p, geometry }: Feature<Polygon, ZoneProperties>): Zone {
  // Unele zone incep la 120 m, dar cer contactarea turnului si sub 120 m. Le tratam de la sol.
  const alsoBelow = /flights up to 120\s*m AGL/i.test(p.contact);
  return {
    id: slug(p.zone_id),
    name: p.zone_id,
    kind: /when activated by NOTAM/i.test(p.contact) ? 'conditional' : 'permanent',
    category: 'restricted', // ROMATSA le marcheaza pe toate RESTRICTED
    lowerLimitM: alsoBelow ? 0 : (toMeters(p.lower_lim) ?? 0),
    upperLimitM: toMeters(p.upper_lim),
    limitsText: `${p.lower_lim} - ${p.upper_lim}`,
    authority: p.contact.trim().replace(/([a-z])\.?(For )/g, '$1. $2'),
    geometry: roundGeometry(geometry),
  };
}

function notamCategory(message: string): ZoneCategory {
  const code = message.match(/Q\)\s*\w+\/Q(\w{2})/)?.[1];
  if (code === 'RP') return 'prohibited'; // zona interzisa
  return code?.startsWith('R') ? 'restricted' : 'authorization'; // restul sunt avertizari de navigatie
}

function notamZone({ properties: p, geometry }: Feature<Polygon, NotamProperties>): Zone {
  const message = p.mesaj.replace(/\r\n?/g, '\n');
  const limits = message.match(/\nF\)\s*(.+?)\s*G\)\s*(.+?)\)?\s*$/);
  const [lower, upper] = limits ? [limits[1], limits[2]] : ['GND', '?'];
  return {
    id: `notam-${slug(p.serie)}`,
    name: `NOTAM ${p.serie}`,
    kind: 'notam',
    category: notamCategory(message),
    lowerLimitM: toMeters(lower) ?? 0,
    upperLimitM: toMeters(upper),
    limitsText: `${lower} - ${upper}`,
    authority: 'ROMATSA',
    message: (message.match(/\nE\)\s*([\s\S]*?)\nF\)/)?.[1] ?? message).replace(/\n\s+/g, '\n').trim(),
    validFrom: p.dfrom,
    validTo: p.dto,
    geometry: roundGeometry(geometry),
  };
}

/** O geometrie MultiPolygon devine mai multe zone, ca nicio parte sa nu lipseasca la verificare. */
function toZones<P>(text: string, convert: (feature: Feature<Polygon, P>) => Zone): Zone[] {
  const data = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon, P>;
  if (!Array.isArray(data.features)) throw new Error('Raspuns ROMATSA neasteptat');
  return data.features.flatMap((feature) => {
    const { geometry } = feature;
    if (geometry?.type === 'Polygon') return [convert({ ...feature, geometry })];
    if (geometry?.type !== 'MultiPolygon') throw new Error('Geometrie ROMATSA neasteptata');
    return geometry.coordinates.map((coordinates, i) => {
      const zone = convert({ ...feature, geometry: { type: 'Polygon', coordinates } });
      return { ...zone, id: `${zone.id}-${i + 1}` };
    });
  });
}

export function parseZones(text: string): Zone[] {
  const zones = toZones(text, permanentZone);
  // Lista permanenta nu este niciodata goala: un raspuns gol ar face toate zborurile "permise".
  if (zones.length === 0) throw new Error('Lista de zone ROMATSA este goala');
  return zones;
}

export const parseNotams = (text: string): Zone[] => toZones(text, notamZone);
