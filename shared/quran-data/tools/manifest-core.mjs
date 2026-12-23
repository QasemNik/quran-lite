// Shared deterministic manifest/checksum logic for the single canonical Quran dataset.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

export const CANONICAL_ROOT = 'canonical/data';
export const CHECKSUMS_FILE = 'checksums.sha256';
export const SOURCES_ROOT = 'sources';
export const DATA_ROOT = fileURLToPath(new URL('..', import.meta.url));

export const DATASETS = [
  {
    id: 'quran-text-base',
    kind: 'quran-text',
    requiredBy: ['desktop', 'web'],
    offline: ['desktop'],
    lazy: false,
    description: 'Surah catalogue, 114 surah ayah files, and attribution notice.',
  },
  {
    id: 'search-index',
    kind: 'search-index',
    requiredBy: ['desktop', 'web'],
    offline: ['desktop'],
    lazy: false,
    description: 'Prebuilt search index over the canonical Arabic text.',
  },
  {
    id: 'quran-scripts',
    kind: 'scripts',
    requiredBy: ['desktop'],
    offline: ['desktop'],
    lazy: false,
    description: 'Additional Uthmani and simple script bundles for the desktop reader.',
  },
];

export function listFiles(relativeDir) {
  const base = join(DATA_ROOT, relativeDir);
  const result = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        const rel = relative(DATA_ROOT, full).split(sep).join('/');
        result.push({
          path: rel,
          size: statSync(full).size,
          sha256: createHash('sha256').update(readFileSync(full)).digest('hex'),
        });
      }
    }
  }
  walk(base);
  result.sort((a, b) => a.path.localeCompare(b.path, 'en'));
  return result;
}

export function classifyDataset(relativePath) {
  if (relativePath.startsWith('canonical/data/scripts/')) return 'quran-scripts';
  if (relativePath === 'canonical/data/search-index.json') return 'search-index';
  if (relativePath.startsWith('canonical/data/')) return 'quran-text-base';
  return null;
}

export function buildManifest() {
  const dataFiles = listFiles(CANONICAL_ROOT);
  const sourceFiles = listFiles(SOURCES_ROOT);
  const datasets = DATASETS.map((dataset) => ({
    ...dataset,
    files: dataFiles
      .filter((file) => classifyDataset(file.path) === dataset.id)
      .map((file) => file.path.slice(`${CANONICAL_ROOT}/`.length)),
  }));
  return {
    schemaVersion: 1,
    source: 'shared/quran-data/canonical/data',
    canonicalRoot: CANONICAL_ROOT,
    checksumsFile: CHECKSUMS_FILE,
    fileCount: dataFiles.length,
    totalBytes: dataFiles.reduce((sum, file) => sum + file.size, 0),
    files: dataFiles.map((file) => ({
      path: file.path.slice(`${CANONICAL_ROOT}/`.length),
      size: file.size,
      sha256: file.sha256,
    })),
    sources: sourceFiles,
    datasets,
  };
}

export function buildChecksums(manifest) {
  return manifest.files.map((file) => `${file.sha256}  ${manifest.canonicalRoot}/${file.path}`).join('\n') + '\n';
}
