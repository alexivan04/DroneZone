// API-ul aplicatiei: GET /api/status, /api/zones, /api/notams.
import https from 'node:https';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { createFeed, type Download, type Feed } from './feed.ts';
import { parseNotams, parseZones } from './normalize.ts';

const BASE = 'https://flightplan.romatsa.ro/init/';
const ZONES_URL = `${BASE}static/zone_restrictionate_uav.json`;
const NOTAM_URL = `${BASE}geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=carto%3Arestrictii_notam_pt_uav&maxFeatures=5000&outputFormat=application%2Fjson`;
const MINUTE = 60_000;

function download(url: string, lastModified?: string): Promise<Download | null> {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      {
        // Serverul ROMATSA foloseste o cheie Diffie-Hellman de 1024 de biti, refuzata implicit de
        // OpenSSL. O acceptam doar pentru aceasta conexiune; certificatul este verificat in continuare.
        ciphers: 'DEFAULT@SECLEVEL=1',
        headers: lastModified ? { 'if-modified-since': lastModified } : {},
        signal: AbortSignal.timeout(20_000),
      },
      (response) => {
        if (response.statusCode === 304) {
          response.resume();
          resolve(null);
          return;
        }
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`ROMATSA a raspuns cu ${response.statusCode}`));
          return;
        }
        const chunks: Buffer[] = [];
        response.on('data', (chunk: Buffer) => chunks.push(chunk));
        response.on('error', reject);
        response.on('end', () =>
          resolve({
            body: Buffer.concat(chunks).toString('utf8'),
            lastModified: response.headers['last-modified'],
          }),
        );
      },
    );
    request.on('error', reject);
  });
}

const feeds = {
  zones: createFeed({ ttlMs: 15 * MINUTE, download: (since) => download(ZONES_URL, since), parse: parseZones }),
  notams: createFeed({ ttlMs: 2 * MINUTE, download: (since) => download(NOTAM_URL, since), parse: parseNotams }),
};

const compress = promisify(gzip);

async function send(response: ServerResponse, status: number, body: string) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-encoding': 'gzip',
    'cache-control': 'no-store',
  });
  response.end(await compress(body));
}

async function sendFeed(response: ServerResponse, feed: Feed) {
  const json = await feed.json();
  await send(response, json === null ? 503 : 200, json ?? '{"error":"Sursa ROMATSA nu este disponibila"}');
}

/** Raspunde la cererile /api/*. Returneaza false pentru orice alta adresa. */
export function handleApi(request: IncomingMessage, response: ServerResponse): boolean {
  const pathname = (request.url ?? '/').split('?')[0];
  if (!pathname.startsWith('/api/')) return false;

  async function route() {
    if (pathname === '/api/zones') return sendFeed(response, feeds.zones);
    if (pathname === '/api/notams') return sendFeed(response, feeds.notams);
    if (pathname === '/api/status') {
      const [zones, notams] = await Promise.all([feeds.zones.status(), feeds.notams.status()]);
      return send(response, 200, JSON.stringify({ zones, notams }));
    }
    return send(response, 404, '{"error":"Adresa necunoscuta"}');
  }

  route().catch((error) => {
    console.error(error);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  });
  return true;
}
