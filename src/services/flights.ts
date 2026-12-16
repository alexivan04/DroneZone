import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Flight, FlightInput } from '../types';

function flights() {
  if (!db) throw new Error('Firebase nu este configurat (.env.local)');
  return collection(db, 'flights');
}

/** Salveaza un zbor nou sau, daca are ID, il actualizeaza pe cel redeschis. Returneaza ID-ul. */
export async function saveFlight({ id, ...flight }: FlightInput): Promise<string> {
  const data = {
    ...flight,
    geometry: JSON.stringify(flight.geometry), // Firestore nu accepta tablouri imbricate
    plannedDate: Timestamp.fromDate(flight.plannedDate),
  };
  if (id) {
    await updateDoc(doc(flights(), id), data);
    return id;
  }
  return (await addDoc(flights(), { ...data, createdAt: serverTimestamp() })).id;
}

/** Urmareste live zborurile unui pilot, cele mai recente primele. Sortarea in client evita un index compus. */
export function watchFlights(
  uid: string,
  onChange: (flights: Flight[]) => void,
  onError: (error: unknown) => void,
): () => void {
  return onSnapshot(
    query(flights(), where('uid', '==', uid)),
    (snapshot) =>
      onChange(
        snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              ...data,
              id: d.id,
              geometry: JSON.parse(data.geometry),
              plannedDate: (data.plannedDate as Timestamp).toDate(),
            } as Flight;
          })
          .sort((a, b) => b.plannedDate.getTime() - a.plannedDate.getTime()),
      ),
    onError,
  );
}

export async function deleteFlight(id: string) {
  await deleteDoc(doc(flights(), id));
}
