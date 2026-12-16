import type { Zone } from '../types';

export const ro = {
  appName: 'DroneZone',
  tagline: 'Pot zbura aici?',
  category: {
    prohibited: 'Interzis',
    restricted: 'Restricționat',
    authorization: 'Necesită aviz',
  },
  kind: {
    permanent: 'Zonă permanentă',
    conditional: 'Activă doar prin NOTAM',
    notam: 'Restricție temporară (NOTAM)',
    custom: 'Adăugată de administrator',
  },
  kinds: {
    permanent: 'Zone permanente',
    notam: 'Restricții NOTAM',
    conditional: 'Activabile prin NOTAM',
    custom: 'Zone DroneZone',
  },
  legend: {
    title: (day: Date) => `Zone pentru ${day.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' })}`,
  },
  popup: {
    kind: 'Tip',
    category: 'Categorie',
    limits: 'Altitudine',
    period: 'Valabilitate',
    authority: 'Autoritate',
    message: 'Mesaj',
  },
  sync: {
    loading: 'Se încarcă datele ROMATSA...',
    live: (time: string) => `ROMATSA live · verificat ${time}`,
    stale: (time: string) => `Date posibil vechi · ultima verificare ${time}`,
    unavailable: 'Datele ROMATSA nu sunt disponibile',
  },
  disclaimer:
    'Zonele sunt orientative. Aplicația are rol informativ și nu înlocuiește aprobarea oficială ROMATSA sau AACR.',
  role: { pilot: 'pilot', admin: 'administrator' },
  auth: {
    login: 'Autentificare',
    register: 'Înregistrare',
    logout: 'Ieșire',
    name: 'Nume',
    email: 'Email',
    password: 'Parolă',
    toRegister: 'Nu ai cont? Înregistrează-te',
    toLogin: 'Ai deja cont? Autentifică-te',
    prompt: 'Autentifică-te ca să verifici și să salvezi zboruri.',
  },
  flight: {
    tab: 'Verificare zbor',
    drawHint: 'Desenează aria de zbor cu unealta din colțul din dreapta sus al hărții. Dublu clic încheie desenul.',
    areaReady: 'Aria de zbor este desenată.',
    name: 'Nume zbor',
    altitude: 'Altitudine maximă (m)',
    date: 'Data zborului',
    check: 'Verifică zborul',
    save: 'Salvează planul de zbor',
    update: 'Salvează modificările',
    saved: 'Planul de zbor a fost salvat.',
    reset: 'Zbor nou',
    conflicts: 'Zone în conflict',
    noConflicts: 'Aria nu intersectează nicio zonă la altitudinea aleasă.',
    waiting: 'Verificarea este disponibilă după încărcarea zonelor oficiale.',
    noNotams: 'Datele NOTAM nu sunt disponibile. Zonele activabile prin NOTAM sunt considerate active.',
    dormant: (n: number) =>
      n === 1
        ? 'Aria atinge și o zonă care cere aviz doar când este activată prin NOTAM. Acum nu schimbă verdictul.'
        : `Aria atinge și ${n} zone care cer aviz doar când sunt activate prin NOTAM. Acum nu schimbă verdictul.`,
    recheck: 'NOTAM-urile apar de obicei cu o zi sau două înainte. Verifică din nou în ziua zborului.',
    changed: 'Verdictul s-a schimbat față de cel salvat.',
    above120: 'Peste 120 m deasupra solului, zborul cere de regulă o autorizație, indiferent de zone.',
  },
  verdict: {
    allowed: 'Permis',
    approval: 'Necesită aviz',
    prohibited: 'Interzis',
  },
  flights: {
    tab: 'Zborurile mele',
    loading: 'Se încarcă zborurile...',
    empty: 'Nu ai niciun zbor salvat.',
    open: 'Deschide',
    remove: 'Șterge',
    confirmRemove: (name: string) => `Ștergi definitiv zborul „${name}”?`,
  },
  zone: {
    add: 'Zonă nouă',
    intro: 'Zonele oficiale ROMATSA se actualizează automat și nu se editează. Aici adaugi zone proprii.',
    empty: 'Nu ai adăugat nicio zonă.',
    edit: 'Editare zonă',
    hint: 'Desenează zona sau fă clic pe ea pe hartă ca să îi muți punctele.',
    name: 'Nume',
    category: 'Categorie',
    authority: 'Autoritate',
    lower: 'Limita inferioară (m)',
    upper: 'Limita superioară (m)',
    save: 'Salvează zona',
    remove: 'Șterge zona',
    back: 'Înapoi la listă',
    confirmRemove: (name: string) => `Ștergi definitiv zona „${name}”?`,
  },
  error: {
    area: 'Desenează pe hartă o arie validă, cu un singur contur care nu se intersectează cu el însuși.',
    name: 'Completează numele.',
    altitude: 'Altitudinea maximă trebuie să fie un număr mai mare decât 0.',
    date: 'Alege o dată începând cu ziua de azi.',
    authority: 'Completează autoritatea.',
    limits: 'Limitele trebuie să fie numere pozitive, iar cea superioară mai mare decât cea inferioară.',
    generic: 'Operația nu a reușit. Verifică conexiunea și încearcă din nou.',
    codes: {
      'auth/email-already-in-use': 'Există deja un cont cu acest email.',
      'auth/invalid-credential': 'Email sau parolă greșită.',
      'auth/user-not-found': 'Email sau parolă greșită.',
      'auth/wrong-password': 'Email sau parolă greșită.',
      'auth/invalid-email': 'Adresa de email nu este validă.',
      'auth/weak-password': 'Parola trebuie să aibă cel puțin 6 caractere.',
      'auth/too-many-requests': 'Prea multe încercări. Încearcă din nou mai târziu.',
      'auth/network-request-failed': 'Nu există conexiune la internet.',
      'permission-denied': 'Nu ai dreptul să faci această operație.',
    } as Record<string, string>,
  },
};

export const limitsOf = (zone: Zone) => zone.limitsText ?? `${zone.lowerLimitM} - ${zone.upperLimitM} m`;

/** Perioada de valabilitate a unui NOTAM, in ora locala; text gol pentru zonele permanente. */
export function formatPeriod({ validFrom, validTo }: Zone) {
  if (!validFrom || !validTo) return '';
  const format = (text: string) => new Date(text).toLocaleString('ro-RO', { dateStyle: 'short', timeStyle: 'short' });
  return `${format(validFrom)} - ${format(validTo)}`;
}

export function errorMessage(error: unknown) {
  console.error(error);
  return ro.error.codes[(error as { code?: string })?.code ?? ''] ?? ro.error.generic;
}
