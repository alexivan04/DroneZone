import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { UserProfile } from '../types';

function requireFirebase() {
  if (!auth || !db) throw new Error('Firebase nu este configurat (.env.local)');
  return { auth, db };
}

/** Creeaza documentul users/{uid} daca lipseste. Regulile permit doar rolul pilot. */
async function ensureProfile(user: User, displayName: string) {
  const ref = doc(requireFirebase().db, 'users', user.uid);
  if ((await getDoc(ref)).exists()) return;
  await setDoc(ref, {
    uid: user.uid,
    email: user.email,
    displayName,
    role: 'pilot',
    createdAt: serverTimestamp(),
  });
}

export async function register(displayName: string, email: string, password: string) {
  const { user } = await createUserWithEmailAndPassword(requireFirebase().auth, email, password);
  await updateProfile(user, { displayName });
  await ensureProfile(user, displayName);
}

/** Cu adminOnly, un cont fara rol de administrator este deconectat. Datele sunt aparate oricum de firestore.rules. */
export async function login(email: string, password: string, adminOnly = false) {
  const firebase = requireFirebase();
  const { user } = await signInWithEmailAndPassword(firebase.auth, email, password);
  // Repara conturile la care crearea profilului a esuat la inregistrare.
  await ensureProfile(user, user.displayName ?? email);
  if (!adminOnly) return;
  const profile = await getDoc(doc(firebase.db, 'users', user.uid));
  if (profile.data()?.role !== 'admin') {
    await signOut(firebase.auth);
    throw Object.assign(new Error('Contul nu are rol de administrator'), { code: 'app/not-admin' });
  }
}

export async function logout() {
  await signOut(requireFirebase().auth);
}

/**
 * Anunta utilizatorul conectat sau null. Profilul este urmarit live,
 * deci o schimbare de rol se vede fara reautentificare.
 */
export function watchUser(onChange: (user: UserProfile | null) => void): () => void {
  if (!auth || !db) {
    onChange(null);
    return () => {};
  }
  const firestore = db;
  let stopProfile = () => {};
  const stopAuth = onAuthStateChanged(auth, (user) => {
    stopProfile();
    stopProfile = () => {};
    if (!user) {
      onChange(null);
      return;
    }
    const fallback: UserProfile = {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? user.email ?? '',
      role: 'pilot',
    };
    stopProfile = onSnapshot(
      doc(firestore, 'users', user.uid),
      (snapshot) => onChange({ ...fallback, ...snapshot.data() }),
      (error) => {
        console.error('Profilul nu a putut fi citit', error);
        onChange(fallback);
      },
    );
  });
  return () => {
    stopProfile();
    stopAuth();
  };
}
