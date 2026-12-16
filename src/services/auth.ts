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

export async function login(email: string, password: string) {
  const { user } = await signInWithEmailAndPassword(requireFirebase().auth, email, password);
  // Repara conturile la care crearea profilului a esuat la inregistrare.
  await ensureProfile(user, user.displayName ?? email);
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
