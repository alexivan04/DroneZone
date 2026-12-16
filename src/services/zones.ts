import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Zone, ZoneInput } from '../types';

/**
 * Urmareste live zonele adaugate de administrator. Zonele oficiale vin din /api (vezi official.ts);
 * copiile lor importate mai demult in Firestore sunt ignorate.
 */
export function watchCustomZones(onChange: (zones: Zone[]) => void, onError: () => void): () => void {
  if (!db) {
    onChange([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'zones'),
    (snapshot) =>
      onChange(
        snapshot.docs
          .filter((d) => d.data().source !== 'ROMATSA')
          .map((d) => {
            const data = d.data();
            return { ...data, id: d.id, kind: 'custom', geometry: JSON.parse(data.geometry) } as Zone;
          }),
      ),
    (error) => {
      console.error('Zonele proprii nu au putut fi citite', error);
      onError();
    },
  );
}

/** Adauga sau actualizeaza o zona (doar admin, conform firestore.rules). */
export async function saveZone({ id, ...zone }: ZoneInput, uid: string) {
  if (!db) throw new Error('Firebase nu este configurat (.env.local)');
  const data = {
    ...zone,
    geometry: JSON.stringify(zone.geometry), // Firestore nu accepta tablouri imbricate
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  if (id) await updateDoc(doc(db, 'zones', id), data);
  else await addDoc(collection(db, 'zones'), data);
}

export async function deleteZone(id: string) {
  if (!db) throw new Error('Firebase nu este configurat (.env.local)');
  await deleteDoc(doc(db, 'zones', id));
}
