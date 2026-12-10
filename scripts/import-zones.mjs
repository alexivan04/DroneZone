// Incarca data/zones.geojson in colectia Firestore "zones" (suprascrie zonele cu acelasi ID).
// Necesita GOOGLE_APPLICATION_CREDENTIALS in .env.local.
import { readFile } from 'node:fs/promises';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Lipseste GOOGLE_APPLICATION_CREDENTIALS. Vezi .env.example.');
  process.exit(1);
}

initializeApp({
  credential: applicationDefault(),
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'dronezone-82663',
});
const db = getFirestore();

const { features } = JSON.parse(await readFile(new URL('../data/zones.geojson', import.meta.url), 'utf8'));
const batch = db.batch();
for (const { id, properties, geometry } of features) {
  batch.set(db.collection('zones').doc(id), {
    ...properties,
    geometry: JSON.stringify(geometry), // Firestore nu accepta tablouri imbricate
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: null,
  });
}
await batch.commit();
console.log(`${features.length} zone importate.`);
