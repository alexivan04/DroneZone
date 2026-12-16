import type { Zone, ZoneCategory } from '../types';

// Codul de culori EASA: rosu, portocaliu, galben.
export const CATEGORY_COLORS: Record<ZoneCategory, string> = {
  prohibited: '#d32f2f',
  restricted: '#f57c00',
  authorization: '#fbc02d',
};

export const NOTAM_COLOR = '#7b1fa2';
export const CONDITIONAL_COLOR = '#607d8b';
export const SKETCH_COLOR = '#1565c0';

/** Restrictiile temporare si zonele neactivate au culori proprii; restul, culoarea categoriei. */
export function zoneColor({ kind, category }: Pick<Zone, 'kind' | 'category'>) {
  if (category === 'prohibited') return CATEGORY_COLORS.prohibited;
  if (kind === 'notam') return NOTAM_COLOR;
  if (kind === 'conditional') return CONDITIONAL_COLOR;
  return CATEGORY_COLORS[category];
}
