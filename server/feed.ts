import { createHash } from 'node:crypto';
import type { FeedStatus, Zone } from '../src/types/index.ts';

const RETRY_MS = 60_000;

export interface Download {
  body: string;
  lastModified?: string;
}

export interface FeedOptions {
  ttlMs: number;
  /** Returneaza null daca sursa nu s-a schimbat fata de lastModified. */
  download: (lastModified?: string) => Promise<Download | null>;
  parse: (text: string) => Zone[];
  now?: () => number;
}

/**
 * Tine in memorie ultima versiune buna a unei surse si o reimprospateaza la cerere, dupa ttlMs.
 * Daca sursa nu raspunde, datele vechi raman disponibile, iar checkedAt arata de cand sunt.
 */
export function createFeed({ ttlMs, download, parse, now = Date.now }: FeedOptions) {
  let zones: Zone[] | null = null;
  let json = '';
  let version = '';
  let lastModified: string | undefined;
  let checkedAt = 0;
  let nextCheck = 0;
  let failed = false;
  let pending: Promise<void> | null = null;

  async function refresh() {
    try {
      const result = await download(zones ? lastModified : undefined);
      if (result) {
        zones = parse(result.body);
        json = JSON.stringify(zones);
        version = createHash('sha1').update(json).digest('hex').slice(0, 12);
        lastModified = result.lastModified;
      }
      failed = false;
      checkedAt = now();
      nextCheck = checkedAt + ttlMs;
    } catch (error) {
      console.error('Sursa ROMATSA nu a putut fi citita:', error);
      failed = true;
      nextCheck = now() + Math.min(RETRY_MS, ttlMs);
    }
  }

  /** Cererile simultane asteapta aceeasi descarcare. */
  async function update() {
    if (now() < nextCheck) return;
    pending ??= refresh().finally(() => {
      pending = null;
    });
    await pending;
  }

  return {
    async status(): Promise<FeedStatus> {
      await update();
      return {
        version: version || null,
        count: zones?.length ?? 0,
        checkedAt: checkedAt ? new Date(checkedAt).toISOString() : null,
        failed,
      };
    },
    async json(): Promise<string | null> {
      await update();
      return zones && json;
    },
  };
}

export type Feed = ReturnType<typeof createFeed>;
