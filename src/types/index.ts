import type { Polygon } from 'geojson';

export const ZONE_CATEGORIES = ['prohibited', 'restricted', 'authorization'] as const;
export type ZoneCategory = (typeof ZONE_CATEGORIES)[number];

export interface Zone {
  id: string;
  name: string;
  category: ZoneCategory;
  lowerLimitM: number;
  upperLimitM: number;
  authority: string;
  geometry: Polygon;
}
