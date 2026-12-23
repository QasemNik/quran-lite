import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import precachePlugin from './scripts/precache-plugin.mjs';

const desktopRoot = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = join(desktopRoot, '..', '..');
const canonicalDataDir = join(repoRoot, 'shared', 'quran-data', 'canonical', 'data');
const { version: appVersion } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8')
) as { version: string };

function canonicalDataPlugin() {
  return {
    name: 'quran-canonical-data',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ? decodeURIComponent(req.url.split('?')[0]) : '';
        if (!url.startsWith('/data/')) return next();
        const relative = url.slice('/data/'.length);
        const file = resolve(canonicalDataDir, relative);
        if (file !== canonicalDataDir && !file.startsWith(canonicalDataDir + sep)) return next();
        if (!existsSync(file)) return next();
        const ext = file.split('.').pop();
        const type = ext === 'json' ? 'application/json; charset=utf-8' : 'application/octet-stream';
        res.setHeader('Content-Type', type);
        res.end(readFileSync(file));
      });
    },
    writeBundle() {
      const outData = join(desktopRoot, 'dist', 'data');
      mkdirSync(dirname(outData), { recursive: true });
      cpSync(canonicalDataDir, outData, { recursive: true });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  plugins: [react(), tailwindcss(), canonicalDataPlugin(), precachePlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});


