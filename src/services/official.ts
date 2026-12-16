import type { ApiStatus, Zone } from '../types';

const POLL_MS = 60_000;

export interface OfficialData {
  zones: Zone[] | null; // null = inca nu au putut fi citite
  notams: Zone[] | null;
  status: ApiStatus | null;
  /** Ultima verificare a esuat: datele afisate pot fi vechi. */
  failed: boolean;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json() as Promise<T>;
}

/**
 * Tine zonele oficiale la zi: intreaba /api/status in fiecare minut si cand utilizatorul revine
 * in pagina, apoi descarca doar sursa a carei versiune s-a schimbat.
 */
export function watchOfficial(onChange: (data: OfficialData) => void): () => void {
  let data: OfficialData = { zones: null, notams: null, status: null, failed: false };
  const loaded = { zones: '', notams: '' };
  let stopped = false;
  let busy = false;

  async function load(name: 'zones' | 'notams', version: string | null) {
    if (!version || version === loaded[name]) return;
    const zones = await getJson<Zone[]>(`/api/${name}`);
    loaded[name] = version;
    data = { ...data, [name]: zones };
  }

  async function poll() {
    if (busy || document.hidden) return;
    busy = true;
    try {
      const status = await getJson<ApiStatus>('/api/status');
      const results = await Promise.allSettled([
        load('zones', status.zones.version),
        load('notams', status.notams.version),
      ]);
      const failed = status.zones.failed || status.notams.failed || results.some((r) => r.status === 'rejected');
      data = { ...data, status, failed };
    } catch (error) {
      console.error('Zonele oficiale nu au putut fi actualizate', error);
      data = { ...data, failed: true };
    } finally {
      busy = false;
    }
    if (!stopped) onChange(data);
  }

  void poll();
  const timer = setInterval(poll, POLL_MS);
  document.addEventListener('visibilitychange', poll);
  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', poll);
  };
}
