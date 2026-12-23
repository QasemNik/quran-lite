// Verify that the single canonical dataset matches manifest.json and checksums.sha256.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildChecksums, buildManifest, DATA_ROOT } from './manifest-core.mjs';

const manifest = JSON.parse(readFileSync(join(DATA_ROOT, 'manifest.json'), 'utf8'));
const checksums = readFileSync(join(DATA_ROOT, manifest.checksumsFile), 'utf8');
const actual = buildManifest();

assert.equal(manifest.schemaVersion, 1, 'Unsupported manifest schema version');
assert.equal(manifest.source, 'shared/quran-data/canonical/data', 'Unexpected canonical source');
assert.equal(manifest.canonicalRoot, actual.canonicalRoot, 'Unexpected canonical root');
assert.equal(manifest.checksumsFile, actual.checksumsFile, 'Unexpected checksums file');
assert.equal(manifest.fileCount, actual.fileCount, 'Canonical file count changed without regenerating the manifest');
assert.equal(manifest.totalBytes, actual.totalBytes, 'Canonical total size changed without regenerating the manifest');
assert.deepEqual(manifest.files, actual.files, 'Canonical file contents changed without regenerating the manifest');
assert.deepEqual(manifest.sources, actual.sources, 'Source inputs changed without regenerating the manifest');
assert.equal(checksums, buildChecksums(actual), 'checksums.sha256 does not match the canonical dataset');

const listed = manifest.datasets.flatMap((dataset) => dataset.files);
const expected = actual.files.map((file) => file.path);
assert.equal(new Set(listed).size, listed.length, 'A canonical file is listed in more than one dataset');
assert.deepEqual([...listed].sort((a, b) => a.localeCompare(b, 'en')), expected, 'Dataset file lists do not cover the canonical dataset exactly');
assert.deepEqual(manifest.datasets.map((dataset) => dataset.id), actual.datasets.map((dataset) => dataset.id), 'Dataset list changed');

console.log(`Canonical data manifest verified: ${manifest.fileCount} files, ${manifest.totalBytes} bytes, ${manifest.sources.length} source inputs, ${manifest.datasets.length} datasets.`);
