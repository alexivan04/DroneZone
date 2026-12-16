import { useSyncExternalStore } from 'react';

const ROUTES = { '#/autentificare': 'login', '#/inregistrare': 'register', '#/admin': 'admin' } as const;
export type AuthRoute = (typeof ROUTES)[keyof typeof ROUTES];

const PATHS: Record<AuthRoute | '', string> = {
  '': '#',
  login: '#/autentificare',
  register: '#/inregistrare',
  admin: '#/admin',
};

export function navigate(route: AuthRoute | '') {
  window.location.hash = PATHS[route];
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Pagina de autentificare ceruta in adresa sau null pentru harta. */
export const useAuthRoute = (): AuthRoute | null =>
  useSyncExternalStore(subscribe, () => ROUTES[window.location.hash as keyof typeof ROUTES] ?? null);
