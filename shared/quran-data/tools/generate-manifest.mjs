// Regenerate manifest.json and checksums.sha256 after intentional canonical data changes.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildChecksums, buildManifest, DATA_ROOT } from './manifest-core.mjs';

const manifest = buildManifest();
writeFileSync(join(DATA_ROOT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
writeFileSync(join(DATA_ROOT, manifest.checksumsFile), buildChecksums(manifest), 'utf8');
console.log(`Manifest generated: ${manifest.fileCount} canonical files, ${manifest.totalBytes} bytes, ${manifest.sources.length} source inputs.`);
