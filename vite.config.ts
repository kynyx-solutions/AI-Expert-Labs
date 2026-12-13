import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {pathToFileURL} from 'url';
import {defineConfig, loadEnv, type Plugin} from 'vite';

// The admin panel is its own app (admin/index.html). On the dev server, send
// /admin/<anything> to it, the way vercel.json does on the live site.
function adminFallback(): Plugin {
  return {
    name: 'admin-fallback',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (/^\/admin(\/[^.]*)?(\?.*)?$/.test(req.url ?? '')) req.url = '/admin/index.html';
        next();
      });
    },
  };
}

// Serves the Express API (server/) on the same dev server under /api, the way the
// Vercel function does on the live site, so `npm run dev` runs everything.
// Server env comes from server/.env, then any non-VITE_ variable in the root .env files.
// Changes to server code need a dev-server restart.
function apiInProcess(mode: string): Plugin {
  return {
    name: 'api-in-process',
    apply: 'serve',
    async configureServer(server) {
      const dotenv = await import('dotenv');
      dotenv.config({path: path.resolve(__dirname, 'server/.env'), quiet: true});
      for (const [k, v] of Object.entries(loadEnv(mode, '.', ''))) {
        if (!k.startsWith('VITE_') && process.env[k] === undefined) process.env[k] = v;
      }
      let app: ((req: unknown, res: unknown, next: () => void) => void) | null = null;
      server.middlewares.use(async (req, res, next) => {
        if (!/^\/api(\/|\?|$)/.test(req.url ?? '')) return next();
        try {
          app ??= (await import(pathToFileURL(path.resolve(__dirname, 'server/src/app.js')).href)).default;
          app!(req, res, next);
        } catch (err) {
          next(err as Error);
        }
      });
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), adminFallback(), apiInProcess(mode)],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          admin: path.resolve(__dirname, 'admin/index.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
