import type { Zone } from '../types';

export const ro = {
  appName: 'DroneZone',
  adminBadge: 'ADMIN',
  category: {
    prohibited: 'Interzis',
    restricted: 'Restricționat',
    authorization: 'Autorizare necesară',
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
    title: 'Legendă',
    notam: 'Restricție NOTAM',
    flight: 'Zonă planificată',
  },
  layers: {
    button: 'Alege zonele afișate',
    title: (day: Date) => `Zone pentru ${day.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' })}`,
  },
  sketch: {
    toolbar: 'Unelte de desenare',
    polygon: 'Desenează un poligon',
    rectangle: 'Desenează un dreptunghi',
    edit: 'Modifică punctele',
    clear: 'Șterge desenul',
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
    live: (time: string) => `ROMATSA live · ${time}`,
    stale: (time: string) => `Date posibil vechi · ${time}`,
    unavailable: 'Datele ROMATSA nu sunt disponibile',
  },
  disclaimer:
    'Zonele sunt orientative. Aplicația are rol informativ și nu înlocuiește aprobarea oficială ROMATSA sau AACR.',
  auth: {
    pilot: 'Pilot',
    admin: 'Administrator',
    login: 'Autentificare',
    adminTitle: 'Acces administrator',
    registerTitle: 'Cont nou de pilot',
    submit: 'Intră în cont',
    create: 'Creează contul',
    logout: 'Ieșire',
    name: 'Nume',
    email: 'Email',
    password: 'Parolă',
    prompt: 'Intră în cont ca să verifici și să salvezi zboruri.',
    adminPrompt: 'Doar pentru conturile cu rol de administrator.',
    registerPrompt: 'Ai nevoie doar de un email și o parolă de minimum 6 caractere.',
    noAccount: 'Nu ai cont?',
    toRegister: 'Înregistrează-te',
    hasAccount: 'Ai deja cont?',
    backToMap: 'Înapoi la hartă',
  },
  visitor: {
    title: 'Pot zbura aici?',
    intro: 'Explorează harta cu zonele oficiale ROMATSA. Apasă pe o zonă pentru detalii.',
    account: 'Cu un cont de pilot poți desena aria de zbor, afla verdictul și salva planul de zbor.',
  },
  flight: {
    tab: 'Verificare zbor',
    drawHint: 'Desenează aria de zbor cu uneltele din colțul din stânga sus al hărții. Dublu clic încheie desenul.',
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
    label: 'Zborul tău',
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
  verdictInfo: {
    allowed: 'Nicio zonă activă în arie la altitudinea aleasă.',
    approval: 'Cere avizul autorităților pentru zonele de mai jos.',
    prohibited: 'Zborul nu este permis în această zonă.',
  },
  flights: {
    tab: 'Zborurile mele',
    loading: 'Se încarcă zborurile...',
    empty: 'Nu ai niciun zbor salvat.',
    altitude: (m: number) => `Altitudine: ${m} m max`,
    open: 'Deschide',
    remove: 'Șterge',
    confirmRemove: (name: string) => `Ștergi definitiv zborul „${name}”?`,
  },
  zone: {
    tab: 'Zone',
    add: 'Adaugă zonă nouă',
    newLabel: 'Zonă nouă',
    list: 'Lista zone',
    search: 'Caută zonă...',
    noMatch: 'Nicio zonă nu se potrivește.',
    intro: 'Zonele oficiale ROMATSA se actualizează automat și nu se editează. Aici adaugi zone proprii.',
    empty: 'Nu ai adăugat nicio zonă.',
    edit: 'Editare zonă',
    hint: 'Desenează zona sau fă clic pe ea pe hartă ca să îi muți punctele.',
    name: 'Nume zonă',
    category: 'Categorie',
    authority: 'Autoritate',
    lower: 'Limită inferioară (m)',
    upper: 'Limită superioară (m)',
    save: 'Salvează',
    remove: 'Șterge zona',
    back: 'Renunță',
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
      'app/not-admin': 'Acest cont nu are rol de administrator. Folosește autentificarea pentru piloți.',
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
