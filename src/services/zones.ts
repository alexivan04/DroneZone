import type { FeatureCollection, Polygon } from 'geojson';
import { collection, getDocs } from 'firebase/firestore';
import localZones from '../../data/zones.geojson?raw';
import { db } from '../config/firebase';
import type { Zone } from '../types';

export interface ZonesResult {
  zones: Zone[];
  source: 'firestore' | 'local';
}

function readLocalZones(): Zone[] {
  const data = JSON.parse(localZones) as FeatureCollection<Polygon, Omit<Zone, 'id' | 'geometry'>>;
  return data.features.map((f) => ({ ...f.properties, id: String(f.id), geometry: f.geometry }));
}

async function readFirestoreZones(): Promise<Zone[]> {
  if (!db) return [];
  const snapshot = await getDocs(collection(db, 'zones'));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, geometry: JSON.parse(data.geometry) } as Zone;
  });
}

/** Citeste zonele din Firestore; daca nu exista sau apare o eroare, foloseste fisierul local. */
export async function loadZones(): Promise<ZonesResult> {
  try {
    const zones = await readFirestoreZones();
    if (zones.length > 0) return { zones, source: 'firestore' };
  } catch (error) {
    console.error('Zonele nu au putut fi citite din Firestore', error);
  }
  return { zones: readLocalZones(), source: 'local' };
}
