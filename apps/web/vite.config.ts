import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin, type ResolvedConfig } from "vite";

const DATA_SOURCE = fileURLToPath(new URL("../../shared/quran-data/canonical/data", import.meta.url));
const DATA_SOURCE_PREFIX = DATA_SOURCE.endsWith(sep) ? DATA_SOURCE : `${DATA_SOURCE}${sep}`;

const MIME_TYPES: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function resolveDataFile(url: string): string | null {
  const pathname = url.split("?")[0];
  if (!pathname.startsWith("/data/")) return null;
  let relative: string;
  try {
    relative = decodeURIComponent(pathname.slice("/data".length));
  } catch {
    return null;
  }
  const filePath = resolve(DATA_SOURCE, `.${relative}`);
  if (!filePath.startsWith(DATA_SOURCE_PREFIX)) return null;
  return existsSync(filePath) && statSync(filePath).isFile() ? filePath : null;
}

function quranDataPlugin(): Plugin {
  let outDir = "";

  return {
    name: "quran-web-data",
    configResolved(config: ResolvedConfig) {
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next) => {
        const filePath = resolveDataFile(req.url ?? "");
        if (!filePath) {
          next();
          return;
        }
        res.setHeader("Content-Type", MIME_TYPES[extname(filePath)] ?? "application/octet-stream");
        createReadStream(filePath).pipe(res);
      });
    },
    writeBundle() {
      cpSync(DATA_SOURCE, resolve(outDir, "data"), { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), quranDataPlugin()],
  resolve: {
    alias: {
      "@core": fileURLToPath(new URL("../../shared/quran-core/src", import.meta.url)),
    },
  },
});
