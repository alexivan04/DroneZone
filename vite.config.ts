import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';
import { handleApi } from './server/api.ts';

const middleware: Connect.NextHandleFunction = (request, response, next) => {
  if (!handleApi(request, response)) next();
};

/** Acelasi API ca in productie, in procesul Vite, ca "npm run dev" sa porneasca totul. */
const api: Plugin = {
  name: 'dronezone-api',
  configureServer: (server) => void server.middlewares.use(middleware),
  configurePreviewServer: (server) => void server.middlewares.use(middleware),
};

export default defineConfig({
  plugins: [react(), api],
  // Browsere care cunosc light-dark(); conversia pentru cele mai vechi strica tema ArcGIS.
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
});
