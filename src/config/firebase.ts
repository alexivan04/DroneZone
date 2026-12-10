import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

// Fara .env.local aplicatia porneste cu zonele locale, deci auth si db pot fi null.
const app = config.apiKey && config.projectId && config.appId ? initializeApp(config) : null;

export const auth = app && getAuth(app);
export const db = app && getFirestore(app);
