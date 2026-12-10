import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { ZONE_CATEGORIES } from '../src/types';

const { features } = JSON.parse(readFileSync('data/zones.geojson', 'utf8'));

test('zones.geojson contine zone valide, cu ID-uri unice', () => {
  expect(features.length).toBeGreaterThan(0);
  expect(new Set(features.map((f: any) => f.id)).size).toBe(features.length);
  for (const { properties, geometry } of features) {
    expect(ZONE_CATEGORIES).toContain(properties.category);
    expect(properties.upperLimitM).toBeGreaterThan(properties.lowerLimitM);
    const ring = geometry.coordinates[0];
    expect(ring.at(-1)).toEqual(ring[0]);
    let area = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[i + 1];
      area += x1 * y2 - x2 * y1;
      expect(x1).toBeGreaterThan(20);
      expect(x1).toBeLessThan(30);
      expect(y1).toBeGreaterThan(43);
      expect(y1).toBeLessThan(49);
    }
    expect(area).toBeGreaterThan(0); // antiorar, conform RFC 7946
  }
});
