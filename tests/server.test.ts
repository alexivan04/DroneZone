import { expect, test, vi } from 'vitest';
import { createFeed, type Download } from '../server/feed';
import { parseNotams, parseZones, toMeters } from '../server/normalize';

const geometry = { type: 'Polygon', coordinates: [[[26, 44], [27, 44], [27, 45], [26, 44]]] };
const collection = (...properties: object[]) =>
  JSON.stringify({ type: 'FeatureCollection', features: properties.map((p) => ({ type: 'Feature', properties: p, geometry })) });
const zone = (zone_id: string, extra = {}) => ({ zone_id, lower_lim: 'GND', upper_lim: '120 m AGL', contact: 'x', status: 'RESTRICTED', ...extra });

test('limitele de altitudine sunt convertite in metri', () => {
  expect(['GND', '120m AGL', '120 M AGL', '2000 FT AMSL', '9500FT STD', 'FL105', '0m AGL'].map(toMeters))
    .toEqual([0, 120, 120, 610, 2896, 3200, 0]);
  expect(toMeters('BY NOTAM')).toBeNull();
});

test('zonele permanente: activare prin NOTAM si regula sub 120 m', () => {
  const [plain, conditional, tower] = parseZones(collection(
    zone('RZ 1'),
    zone('RZ 2', { upper_lim: 'BY NOTAM', contact: 'Authorization needed when activated by NOTAM due to military flights.' }),
    zone('RZ 3', { lower_lim: '120m AGL', contact: 'twr@romatsa.roFor flights up to 120m AGL in this zone, contact TWR' }),
  ));
  expect(plain).toMatchObject({ id: 'rz-1', kind: 'permanent', lowerLimitM: 0, upperLimitM: 120 });
  expect(conditional).toMatchObject({ kind: 'conditional', upperLimitM: null });
  expect(tower).toMatchObject({ lowerLimitM: 0, limitsText: '120m AGL - 120 m AGL' });
  expect(() => parseZones(collection())).toThrow();
});

test('NOTAM: limite, mesaj, valabilitate si categorie', () => {
  const notam = (code: string) => ({
    serie: 'D1/2026', dfrom: '2026-12-16T08:00:00Z', dto: '2026-12-16T20:00:00Z', tip: 'R',
    mesaj: `(D1/26 NOTAMN\rQ) LRBB/${code}/IV/BO /W /000/045/4556N02137E012\rA) LRBB B) 2612160800 C) 2612162000\rE) AREA ACTIVATED.\r   MIL FLT\rF) 500FT AGL G) FL105)\r`,
  });
  const [restricted, warning, prohibited] = parseNotams(collection(notam('QRRCA'), notam('QWULW'), notam('QRPCA')));
  expect(restricted).toMatchObject({
    id: 'notam-d1-2026', kind: 'notam', category: 'restricted', lowerLimitM: 152, upperLimitM: 3200,
    limitsText: '500FT AGL - FL105', message: 'AREA ACTIVATED.\nMIL FLT', validTo: '2026-12-16T20:00:00Z',
  });
  expect(warning.category).toBe('authorization');
  expect(prohibited.category).toBe('prohibited');
});

test('sursa se reimprospateaza dupa TTL si pastreaza ultima versiune buna la eroare', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  let time = 1_000_000;
  const download = vi.fn<(since?: string) => Promise<Download | null>>()
    .mockResolvedValue({ body: collection(zone('RZ 1')), lastModified: 'luni' });
  const feed = createFeed({ ttlMs: 1000, download, parse: parseZones, now: () => time });

  const [first] = await Promise.all([feed.status(), feed.status(), feed.json()]);
  expect(download).toHaveBeenCalledTimes(1);
  expect(first).toMatchObject({ count: 1, failed: false });

  time += 1001;
  download.mockResolvedValueOnce(null); // 304
  const unchanged = await feed.status();
  expect(download).toHaveBeenLastCalledWith('luni');
  expect(unchanged.version).toBe(first.version);
  expect(unchanged.checkedAt).not.toBe(first.checkedAt);

  time += 1001;
  download.mockRejectedValueOnce(new Error('offline'));
  expect(await feed.status()).toEqual({ ...unchanged, failed: true });
  expect(JSON.parse((await feed.json())!)).toHaveLength(1);

  time += 1001;
  download.mockResolvedValueOnce({ body: collection(zone('RZ 1'), zone('RZ 2')) });
  const changed = await feed.status();
  expect(changed).toMatchObject({ count: 2, failed: false });
  expect(changed.version).not.toBe(first.version);
});

test('o sursa care nu a raspuns niciodata nu trece drept lista goala', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const feed = createFeed({ ttlMs: 1000, download: () => Promise.reject(new Error('offline')), parse: parseZones });
  expect(await feed.status()).toMatchObject({ version: null, failed: true });
  expect(await feed.json()).toBeNull();
});
