'use strict';

const { app, ipcMain, shell } = require('electron');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const FIRST_CHECK_DELAY_MS = 15_000;
const CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;
const MANIFEST_TIMEOUT_MS = 25_000;
const MAX_PORTABLE_SIZE = 1024 * 1024 * 1024;

const GITHUB_OWNER = 'QasemNik';
const GITHUB_REPO = 'quran-lite';
const GITHUB_BASE = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
// The app never downloads or replaces anything itself. Clicking the update
// prompt opens the exact release asset in the browser so the download starts
// immediately; the user installs the downloaded file manually.
const PORTABLE_MANIFEST_URL = `${GITHUB_BASE}/releases/latest/download/latest-portable.json`;
const EXPECTED_APP_ID = 'com.quranreader.lite';
const EXPECTED_PRODUCT_NAME = 'Quran Reader Lite';

let updaterStarted = false;

function updaterLog(level, message, details = undefined) {
  try {
    const directory = path.join(app.getPath('userData'), 'logs');
    fs.mkdirSync(directory, { recursive: true });
    const suffix = details ? ` ${JSON.stringify(details)}` : '';
    fs.appendFileSync(
      path.join(directory, 'updater.log'),
      `${new Date().toISOString()} [${level}] ${message}${suffix}\r\n`,
      'utf8'
    );
  } catch {
    // Logging must never prevent normal app use.
  }
}

function getMainWindow(getWindow) {
  const window = typeof getWindow === 'function' ? getWindow() : null;
  return window && !window.isDestroyed() ? window : null;
}

function sendToRenderer(getWindow, channel, payload) {
  const window = getMainWindow(getWindow);
  if (!window || window.webContents.isDestroyed()) return;
  window.webContents.send(channel, payload);
}

// The renderer owns the styled update dialog. The main process only asks it for
// a decision and receives the answer over a validated IPC channel.
let pendingUpdateResponse = null;

function registerUpdaterResponder(isTrustedRenderer) {
  ipcMain.handle('updater:respond', (event, accepted) => {
    if (!isTrustedRenderer(event) || typeof accepted !== 'boolean') return false;
    if (typeof pendingUpdateResponse !== 'function') return false;
    const resolve = pendingUpdateResponse;
    pendingUpdateResponse = null;
    resolve(accepted);
    return true;
  });
}

function askToUpdate(getWindow, version) {
  return new Promise((resolve) => {
    const window = getMainWindow(getWindow);
    if (!window) {
      resolve(false);
      return;
    }
    pendingUpdateResponse = resolve;
    window.once('closed', () => {
      if (pendingUpdateResponse === resolve) {
        pendingUpdateResponse = null;
        resolve(false);
      }
    });
    sendToRenderer(getWindow, 'updater:available', { version });
  });
}

function compareStableVersions(left, right) {
  const parse = (value) => {
    if (typeof value !== 'string' || !/^\d+\.\d+\.\d+$/.test(value)) return null;
    return value.split('.').map((part) => Number.parseInt(part, 10));
  };
  const a = parse(left);
  const b = parse(right);
  if (!a || !b) return null;
  for (let index = 0; index < 3; index += 1) {
    if (a[index] > b[index]) return 1;
    if (a[index] < b[index]) return -1;
  }
  return 0;
}

async function fetchText(url, timeoutMs) {
  const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`, {
    method: 'GET',
    redirect: 'follow',
    cache: 'no-store',
    headers: {
      Accept: 'application/octet-stream, application/json, text/plain;q=0.9, */*;q=0.8',
      'Cache-Control': 'no-cache, no-store',
      Pragma: 'no-cache',
      'User-Agent': 'Quran-Reader-Lite-Updater',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} while requesting update metadata`);
  return response.text();
}

function validatePortableManifest(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new Error('Update manifest is not a JSON object.');
  }
  if (manifest.schemaVersion !== 1) throw new Error('Unsupported portable update manifest schema.');
  if (manifest.appId !== EXPECTED_APP_ID) throw new Error('Update manifest belongs to another application.');
  if (manifest.productName !== EXPECTED_PRODUCT_NAME) throw new Error('Unexpected product name in update manifest.');
  if (manifest.platform !== 'win32' || manifest.arch !== 'x64') {
    throw new Error('This portable update is not a Windows x64 build.');
  }
  if (typeof manifest.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(manifest.version)) {
    throw new Error('Invalid version in portable update manifest.');
  }
  if (manifest.tag !== `v${manifest.version}`) throw new Error('Release tag and version do not match.');
  if (
    typeof manifest.fileName !== 'string' ||
    !/^[A-Za-z0-9][A-Za-z0-9 ._-]*\.exe$/i.test(manifest.fileName) ||
    path.basename(manifest.fileName) !== manifest.fileName
  ) {
    throw new Error('Invalid portable executable file name.');
  }
  if (!Number.isSafeInteger(manifest.size) || manifest.size < 1_000_000 || manifest.size > MAX_PORTABLE_SIZE) {
    throw new Error('Invalid portable update file size.');
  }
  if (typeof manifest.sha512 !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(manifest.sha512)) {
    throw new Error('Invalid SHA-512 value in portable update manifest.');
  }

  const expectedDownloadUrl = `${GITHUB_BASE}/releases/download/${manifest.tag}/${encodeURIComponent(manifest.fileName)}`;
  if (manifest.downloadUrl !== expectedDownloadUrl) {
    throw new Error('Portable update URL does not match the configured GitHub repository.');
  }
}

function getDownloadUrl(manifest) {
  const isPortable = Boolean(
    process.env.PORTABLE_EXECUTABLE_FILE || process.env.PORTABLE_EXECUTABLE_DIR
  );
  // Portable builds use the URL already verified against the signed manifest.
  if (isPortable) return manifest.downloadUrl;
  // Installed builds download their own NSIS installer from the same release.
  return `${GITHUB_BASE}/releases/download/${manifest.tag}/Quran-Reader-Lite-Setup-${manifest.version}.exe`;
}

async function getVerifiedPortableManifest() {
  const publicKeyPath = path.join(__dirname, 'portable-update-public.pem');
  if (!fs.existsSync(publicKeyPath)) {
    throw new Error('Portable update public key is missing from the application package.');
  }

  const envelopeText = await fetchText(PORTABLE_MANIFEST_URL, MANIFEST_TIMEOUT_MS);
  let envelope;
  try {
    envelope = JSON.parse(envelopeText);
  } catch {
    throw new Error('Portable update envelope contains invalid JSON.');
  }

  if (
    !envelope ||
    typeof envelope !== 'object' ||
    typeof envelope.signedPayload !== 'string' ||
    typeof envelope.signature !== 'string'
  ) {
    throw new Error('Portable update signature envelope is invalid.');
  }

  const payloadBytes = Buffer.from(envelope.signedPayload, 'base64');
  const signature = Buffer.from(envelope.signature, 'base64');
  if (
    payloadBytes.length === 0 ||
    payloadBytes.toString('base64') !== envelope.signedPayload ||
    signature.length !== 64 ||
    signature.toString('base64') !== envelope.signature
  ) {
    throw new Error('Portable update signature encoding is invalid.');
  }

  const publicKey = crypto.createPublicKey(fs.readFileSync(publicKeyPath, 'utf8'));
  const signatureIsValid = crypto.verify(null, payloadBytes, publicKey, signature);
  if (!signatureIsValid) throw new Error('Portable update manifest signature is invalid.');

  let manifest;
  try {
    manifest = JSON.parse(payloadBytes.toString('utf8'));
  } catch {
    throw new Error('Signed portable update manifest contains invalid JSON.');
  }

  validatePortableManifest(manifest);
  return manifest;
}

function startAutoUpdates(getWindow) {
  if (updaterStarted || !app.isPackaged || process.platform !== 'win32') return;
  updaterStarted = true;

  let declinedVersion = null;
  let checkRunning = false;

  const checkForUpdates = async () => {
    if (checkRunning) return;
    checkRunning = true;

    try {
      const manifest = await getVerifiedPortableManifest();
      const comparison = compareStableVersions(manifest.version, app.getVersion());
      if (comparison === null || comparison <= 0 || manifest.version === declinedVersion) return;

      const accepted = await askToUpdate(getWindow, manifest.version);
      if (!accepted) {
        declinedVersion = manifest.version;
        return;
      }

      const downloadUrl = getDownloadUrl(manifest);
      await shell.openExternal(downloadUrl);
      updaterLog('info', 'Opened the direct release download in the browser.', {
        from: app.getVersion(),
        to: manifest.version,
        downloadUrl,
      });
    } catch (error) {
      updaterLog('warning', 'Update check failed; the app will continue offline.', {
        message: error?.message || String(error),
      });
    } finally {
      checkRunning = false;
    }
  };

  const firstCheck = setTimeout(() => { void checkForUpdates(); }, FIRST_CHECK_DELAY_MS);
  const recurringCheck = setInterval(() => { void checkForUpdates(); }, CHECK_INTERVAL_MS);
  app.once('before-quit', () => {
    clearTimeout(firstCheck);
    clearInterval(recurringCheck);
  });

  updaterLog('info', 'Manual-download update checks started.', { currentVersion: app.getVersion() });
}

module.exports = { registerUpdaterResponder, startAutoUpdates };
