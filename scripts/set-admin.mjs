// Schimba rolul unui cont deja inregistrat. Necesita GOOGLE_APPLICATION_CREDENTIALS in .env.local.
//   npm run set-admin -- <email> [pilot]
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

const [email, role = 'admin'] = process.argv.slice(2);
if (!email || !['admin', 'pilot'].includes(role)) {
  console.error('Utilizare: npm run set-admin -- <email> [pilot]');
  process.exit(1);
}

initializeApp({
  credential: applicationDefault(),
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'dronezone-82663',
});

const user = await getAuth().getUserByEmail(email);
const ref = getFirestore().collection('users').doc(user.uid);
if ((await ref.get()).exists) {
  await ref.update({ role });
} else {
  await ref.set({
    uid: user.uid,
    email,
    displayName: user.displayName ?? email,
    role,
    createdAt: FieldValue.serverTimestamp(),
  });
}
console.log(`${email} are acum rolul ${role}.`);
