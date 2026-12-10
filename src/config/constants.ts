import type { ZoneCategory } from '../types';

// Codul de culori EASA: rosu, portocaliu, galben.
export const CATEGORY_COLORS: Record<ZoneCategory, string> = {
  prohibited: '#d32f2f',
  restricted: '#f57c00',
  authorization: '#fbc02d',
};
