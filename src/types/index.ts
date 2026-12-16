import type { Polygon } from 'geojson';

export const ZONE_CATEGORIES = ['prohibited', 'restricted', 'authorization'] as const;
export type ZoneCategory = (typeof ZONE_CATEGORIES)[number];

/**
 * permanent: zona ROMATSA mereu activa; conditional: zona ROMATSA valabila doar cand o activeaza un NOTAM;
 * notam: restrictie temporara; custom: zona adaugata de administrator (singura pastrata in Firestore).
 */
export type ZoneKind = 'permanent' | 'conditional' | 'notam' | 'custom';

export interface Zone {
  id: string;
  name: string;
  kind: ZoneKind;
  category: ZoneCategory;
  lowerLimitM: number;
  upperLimitM: number | null; // null = fara o valoare publicata ("BY NOTAM")
  authority: string;
  geometry: Polygon;
  limitsText?: string; // textul oficial, cu referinta AGL / AMSL / FL
  message?: string; // textul NOTAM-ului
  validFrom?: string;
  validTo?: string;
}

/** O zona noua nu are inca ID; acesta este generat de Firestore. */
export interface ZoneInput {
  id?: string;
  name: string;
  category: ZoneCategory;
  lowerLimitM: number;
  upperLimitM: number;
  authority: string;
  geometry: Polygon;
}

/** Starea unei surse ROMATSA, asa cum o raporteaza /api/status. */
export interface FeedStatus {
  version: string | null; // null = sursa nu a putut fi citita niciodata
  count: number;
  checkedAt: string | null;
  failed: boolean;
}

export interface ApiStatus {
  zones: FeedStatus;
  notams: FeedStatus;
}

export type Role = 'pilot' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
}

export type Verdict = 'allowed' | 'approval' | 'prohibited';

export interface FlightCheck {
  verdict: Verdict;
  conflicts: Zone[];
  /** Zone din arie care cer aviz doar daca le activeaza un NOTAM. Nu schimba verdictul. */
  dormant: Zone[];
}

export interface Flight {
  id: string;
  uid: string;
  name: string;
  geometry: Polygon;
  maxAltitudeM: number;
  plannedDate: Date;
  verdict: Verdict;
  conflictingZones: string[];
  centroid: { lat: number; lng: number };
}

export type FlightInput = Omit<Flight, 'id'> & { id?: string };

/** Valorile din formularul de zbor, asa cum le scrie pilotul. */
export interface FlightDraft {
  id?: string;
  name: string;
  maxAltitudeM: string;
  plannedDate: string; // AAAA-LL-ZZ
}
