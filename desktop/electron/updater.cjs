const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { spawn } = require('child_process');

const DEFAULT_UPDATE_MANIFEST_URL =
  'https://github.com/vdartacademy3/Vdart-comp/releases/latest/download/latest.json';
const SEMVER_REGEX =
  /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;
const SHA256_REGEX = /^[a-f0-9]{64}$/;
const MAX_REDIRECTS = 5;
const MAX_MANIFEST_BYTES = 128 * 1024; // 128 KB
const DEFAULT_MAX_INSTALLER_BYTES = 300 * 1024 * 1024; // 300 MB
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

function parseSemver(version) {
  const raw = String(version || '').trim();
  const match = raw.match(SEMVER_REGEX);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

function isValidSemver(version) {
  return parseSemver(version) !== null;
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) {
    throw new Error(`Invalid semantic version comparison: "${a}" vs "${b}"`);
  }
  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;

  // Per SemVer 2.0.0: pre-release has lower precedence than normal release
  const preA = pa.prerelease;
  const preB = pb.prerelease;
  if (preA.length === 0 && preB.length === 0) return 0;
  if (preA.length === 0) return 1;
  if (preB.length === 0) return -1;

  const len = Math.max(preA.length, preB.length);
  for (let i = 0; i < len; i++) {
    if (i >= preA.length) return -1;
    if (i >= preB.length) return 1;
    const ia = preA[i];
    const ib = preB[i];
    if (ia === ib) continue;
    const na = /^\d+$/.test(ia);
    const nb = /^\d+$/.test(ib);
    if (na && nb) {
      return Number(ia) > Number(ib) ? 1 : -1;
    }
    if (na !== nb) return na ? -1 : 1;
    return ia > ib ? 1 : -1;
  }
  return 0;
}

function isLoopbackHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === '127.0.0.1' || h === 'localhost' || h === '::1';
}

function validateUpdateUrl(rawUrl, options = {}) {
  const allowLoopbackHttp = Boolean(options.allowLoopbackHttp);
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error('Invalid update URL format.');
  }

  if (parsed.protocol === 'https:') {
    return parsed;
  }
  if (parsed.protocol === 'http:' && allowLoopbackHttp && isLoopbackHost(parsed.hostname)) {
    return parsed;
  }
  throw new Error(`Insecure update URL blocked (HTTPS required): ${parsed.protocol}//${parsed.host}`);
}

function validateManifest(manifest, options = {}) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new Error('Update manifest must be a JSON object.');
  }
  const version = String(manifest.version || '').trim().replace(/^v/, '');
  if (!isValidSemver(version)) {
    throw new Error('Update manifest has invalid semantic version.');
  }
  const urlRaw = String(manifest.url || '').trim();
  if (!urlRaw) {
    throw new Error('Update manifest is missing installer URL.');
  }
  const validatedUrl = validateUpdateUrl(urlRaw, options);
  const sha256 = String(manifest.sha256 || '').trim().toLowerCase();
  if (!SHA256_REGEX.test(sha256)) {
    throw new Error('Update manifest missing valid 64-character SHA-256 checksum.');
  }
  const releaseNotes = String(manifest.releaseNotes || '').slice(0, 4000);
  return {
    version,
    url: validatedUrl.toString(),
    sha256,
    releaseNotes,
  };
}

function getDefaultFeedUrl(pkgPathOverride) {
  const envUrl = (process.env.VCAMP_UPDATE_MANIFEST_URL || '').trim();
  if (envUrl) return envUrl;
  try {
    const pkgPath = pkgPathOverride || path.resolve(__dirname, '..', 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const url = String(pkg?.vcampUpdateManifestUrl || '').trim();
      if (url) return url;
    }
  } catch {}
  return DEFAULT_UPDATE_MANIFEST_URL;
}

function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex').toLowerCase()));
    stream.on('error', reject);
  });
}

function fetchJson(urlStr, options = {}, redirectCount = 0, visited = new Set()) {
  const timeoutMs = Number(options.requestTimeoutMs) || 15000;
  let parsed;
  try {
    parsed = validateUpdateUrl(urlStr, options);
  } catch (err) {
    return Promise.reject(err);
  }

  const canonical = parsed.toString();
  if (visited.has(canonical)) {
    return Promise.reject(new Error('Update manifest redirect loop detected.'));
  }
  visited.add(canonical);

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(hardTimer);
      if (err) reject(err);
      else resolve(val);
    };

    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.get(
      parsed,
      {
        timeout: timeoutMs,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'VCamp-Desktop-Updater/1.0',
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          if (redirectCount >= MAX_REDIRECTS) {
            finish(new Error('Too many redirects fetching update manifest.'));
            return;
          }
          let nextUrl;
          try {
            nextUrl = validateUpdateUrl(new URL(res.headers.location, parsed).toString(), options);
          } catch (redirectErr) {
            finish(redirectErr);
            return;
          }
          fetchJson(nextUrl.toString(), options, redirectCount + 1, visited).then(
            (v) => finish(null, v),
            (e) => finish(e)
          );
          return;
        }

        if (status !== 200) {
          res.resume();
          finish(new Error(`Update feed returned HTTP ${status}`));
          return;
        }

        const chunks = [];
        let totalBytes = 0;
        res.on('data', (chunk) => {
          totalBytes += chunk.length;
          if (totalBytes > MAX_MANIFEST_BYTES) {
            req.destroy(new Error('Update manifest exceeded maximum allowed size.'));
            return;
          }
          chunks.push(chunk);
        });
        res.on('end', () => {
          try {
            const parsedJson = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            finish(null, parsedJson);
          } catch {
            finish(new Error('Malformed JSON update manifest.'));
          }
        });
        res.on('error', (err) => finish(err));
      }
    );

    const hardTimer = setTimeout(() => {
      req.destroy(new Error('Update check timed out.'));
    }, timeoutMs);

    req.on('timeout', () => {
      req.destroy(new Error('Update check timed out.'));
    });
    req.on('error', (err) => finish(err));
  });
}

class SafeUpdater {
  constructor(logger, options = {}) {
    this.logger = logger || {
      info: () => {},
      warn: () => {},
      error: () => {},
    };
    this.electronApp = options.app || require('electron').app;
    this.spawnFn = options.spawnFn || spawn;
    this.feedUrlOverride = options.feedUrl || null;
    this.pkgPathOverride = options.pkgPath || null;
    this.allowLoopbackHttp = Boolean(options.allowLoopbackHttp);
    this.requestTimeoutMs = Number(options.requestTimeoutMs) || 15000;
    this.downloadTimeoutMs = Number(options.downloadTimeoutMs) || 5 * 60 * 1000;
    this.socketTimeoutMs = Number(options.socketTimeoutMs) || 30000;
    this.maxInstallerBytes = Number(options.maxInstallerBytes) || DEFAULT_MAX_INSTALLER_BYTES;

    this.downloadedInstallerPath = null;
    this.verifiedSha256 = null;
    this.verifiedVersion = null;
    this.latestManifest = null;
    this.latestStatus = {
      status: 'idle',
      currentVersion: this.getCurrentVersion(),
      updateAvailable: false,
      readyToInstall: false,
      message: '',
    };

    this._checking = false;
    this._downloading = false;
    this._installing = false;
    this._autoInstallAttemptedVersions = new Set();
  }

  getCurrentVersion() {
    try {
      return String(this.electronApp.getVersion() || '1.0.0').replace(/^v/, '');
    } catch {
      return '1.0.0';
    }
  }

  getUpdatesDir() {
    const dir = path.join(this.electronApp.getPath('userData'), 'updates');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  getStateFilePath() {
    return path.join(this.getUpdatesDir(), 'updater-state.json');
  }

  readState() {
    try {
      const p = this.getStateFilePath();
      if (!fs.existsSync(p)) return {};
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  writeState(patch) {
    try {
      const next = { ...this.readState(), ...patch };
      fs.writeFileSync(this.getStateFilePath(), JSON.stringify(next, null, 2), 'utf8');
    } catch {}
  }

  getFeedUrl() {
    if (this.feedUrlOverride !== null) return String(this.feedUrlOverride).trim();
    return getDefaultFeedUrl(this.pkgPathOverride);
  }

  getStatus() {
    return {
      ...this.latestStatus,
      currentVersion: this.getCurrentVersion(),
    };
  }

  canAutoInstallVersion(version) {
    const clean = String(version || '').trim().replace(/^v/, '');
    if (!clean) return false;
    if (this._autoInstallAttemptedVersions.has(clean)) return false;
    const state = this.readState();
    if (state.lastAutoInstallAttemptedVersion === clean && state.deferredVersion !== clean) {
      // Prevent automatic install loop across restarts if an upgrade failed previously
      return false;
    }
    return true;
  }

  deferVersion(version) {
    const clean = String(version || this.verifiedVersion || this.latestManifest?.version || '')
      .trim()
      .replace(/^v/, '');
    if (!clean) return this.getStatus();
    this.writeState({ deferredVersion: clean, deferredAt: new Date().toISOString() });
    this.latestStatus = {
      ...this.latestStatus,
      deferred: true,
      message: `Update v${clean} postponed. You can install it anytime from Settings/Account.`,
    };
    return this.getStatus();
  }

  cleanupOldInstallers(keepPath) {
    try {
      const dir = this.getUpdatesDir();
      for (const name of fs.readdirSync(dir)) {
        if (!name.startsWith('VCamp-Setup-')) continue;
        const full = path.join(dir, name);
        if (keepPath && path.resolve(full) === path.resolve(keepPath)) continue;
        if (name.endsWith('.exe') || name.endsWith('.partial')) {
          try {
            fs.unlinkSync(full);
          } catch {}
        }
      }
    } catch {}
  }

  async checkForUpdates() {
    if (this._checking) {
      return {
        ...this.getStatus(),
        busy: true,
        message: 'An update check is already in progress.',
      };
    }

    const currentVersion = this.getCurrentVersion();
    const feedUrl = this.getFeedUrl();
    if (!feedUrl) {
      this.latestStatus = {
        status: 'unconfigured',
        currentVersion,
        updateAvailable: false,
        readyToInstall: false,
        message: 'Automatic update server URL is not configured yet (VCAMP_UPDATE_MANIFEST_URL).',
      };
      return this.latestStatus;
    }

    this._checking = true;
    try {
      const urlOpts = {
        allowLoopbackHttp: this.allowLoopbackHttp,
        requestTimeoutMs: this.requestTimeoutMs,
      };
      const rawManifest = await fetchJson(feedUrl, urlOpts);
      const manifest = validateManifest(rawManifest, urlOpts);
      const cmp = compareSemver(manifest.version, currentVersion);

      this.writeState({ lastCheckedAt: new Date().toISOString() });

      if (cmp <= 0) {
        this.latestManifest = null;
        this.latestStatus = {
          status: 'up_to_date',
          currentVersion,
          latestVersion: manifest.version,
          updateAvailable: false,
          readyToInstall: false,
          downgradeRejected: cmp < 0,
          message:
            cmp < 0
              ? `Update manifest v${manifest.version} ignored (installed v${currentVersion} is newer).`
              : `You are running the latest version (VCamp ${currentVersion}).`,
        };
        return this.latestStatus;
      }

      this.latestManifest = manifest;
      const alreadyVerified = Boolean(
        this.downloadedInstallerPath &&
          this.verifiedVersion === manifest.version &&
          this.verifiedSha256 === manifest.sha256 &&
          fs.existsSync(this.downloadedInstallerPath)
      );

      this.latestStatus = {
        status: alreadyVerified ? 'ready' : 'available',
        currentVersion,
        latestVersion: manifest.version,
        updateAvailable: true,
        readyToInstall: alreadyVerified,
        releaseNotes: manifest.releaseNotes,
        message: alreadyVerified
          ? `VCamp ${manifest.version} is verified and ready to install.`
          : `VCamp ${manifest.version} is available (installed: ${currentVersion}).`,
      };
      return this.latestStatus;
    } catch (err) {
      this.logger.warn(`Update check failed: ${err.message}`);
      this.latestStatus = {
        status: 'error',
        currentVersion,
        updateAvailable: false,
        readyToInstall: Boolean(this.downloadedInstallerPath && fs.existsSync(this.downloadedInstallerPath)),
        message: `Unable to check for updates: ${err.message}`,
      };
      return this.latestStatus;
    } finally {
      this._checking = false;
    }
  }

  async downloadUpdate(onProgress) {
    if (this._downloading) {
      return {
        ok: false,
        busy: true,
        message: 'An update download is already in progress.',
      };
    }

    if (!this.latestManifest || !this.latestManifest.url) {
      const check = await this.checkForUpdates();
      if (!check.updateAvailable) {
        return { ok: false, message: check.message };
      }
    }

    const manifest = this.latestManifest;
    const urlOpts = { allowLoopbackHttp: this.allowLoopbackHttp };
    try {
      validateManifest(manifest, urlOpts);
    } catch (err) {
      return { ok: false, message: `Installer blocked: ${err.message}` };
    }

    if (compareSemver(manifest.version, this.getCurrentVersion()) <= 0) {
      return { ok: false, message: 'Downgrade or identical version installation blocked.' };
    }

    const updatesDir = this.getUpdatesDir();
    const targetPath = path.join(updatesDir, `VCamp-Setup-${manifest.version}.exe`);
    const partialPath = `${targetPath}.partial`;

    this._downloading = true;
    try {
      // Reuse already-downloaded file only if SHA-256 passes
      if (fs.existsSync(targetPath)) {
        const cachedHash = await sha256File(targetPath);
        if (cachedHash === manifest.sha256) {
          this.downloadedInstallerPath = targetPath;
          this.verifiedSha256 = manifest.sha256;
          this.verifiedVersion = manifest.version;
          this.cleanupOldInstallers(targetPath);
          this.latestStatus = {
            status: 'ready',
            currentVersion: this.getCurrentVersion(),
            latestVersion: manifest.version,
            updateAvailable: true,
            readyToInstall: true,
            percent: 100,
            releaseNotes: manifest.releaseNotes,
            message: `VCamp ${manifest.version} verified and ready to install.`,
          };
          return {
            ok: true,
            installerPath: targetPath,
            version: manifest.version,
            sha256: manifest.sha256,
            cached: true,
            message: 'Verified update ready to install.',
          };
        }
        fs.unlinkSync(targetPath);
      }

      if (fs.existsSync(partialPath)) {
        fs.unlinkSync(partialPath);
      }

      await this._streamDownloadWithValidation(manifest.url, partialPath, onProgress);

      const actualHash = await sha256File(partialPath);
      if (actualHash !== manifest.sha256) {
        try {
          fs.unlinkSync(partialPath);
        } catch {}
        this.latestStatus = {
          status: 'error',
          currentVersion: this.getCurrentVersion(),
          latestVersion: manifest.version,
          updateAvailable: true,
          readyToInstall: false,
          message: 'Installer integrity check failed (SHA-256 mismatch).',
        };
        return { ok: false, message: 'Installer integrity check failed (SHA-256 mismatch).' };
      }

      if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
      fs.renameSync(partialPath, targetPath);

      this.downloadedInstallerPath = targetPath;
      this.verifiedSha256 = manifest.sha256;
      this.verifiedVersion = manifest.version;
      this.cleanupOldInstallers(targetPath);
      this.writeState({
        lastDownloadedVersion: manifest.version,
        lastDownloadedSha256: manifest.sha256,
        lastDownloadedAt: new Date().toISOString(),
        deferredVersion: null,
      });

      this.latestStatus = {
        status: 'ready',
        currentVersion: this.getCurrentVersion(),
        latestVersion: manifest.version,
        updateAvailable: true,
        readyToInstall: true,
        percent: 100,
        releaseNotes: manifest.releaseNotes,
        message: `VCamp ${manifest.version} verified and ready to install.`,
      };

      return {
        ok: true,
        installerPath: targetPath,
        version: manifest.version,
        sha256: manifest.sha256,
        message: 'Verified update ready to install.',
      };
    } catch (err) {
      try {
        if (fs.existsSync(partialPath)) fs.unlinkSync(partialPath);
      } catch {}
      this.logger.error(`Update download error: ${err.message}`);
      this.latestStatus = {
        status: 'error',
        currentVersion: this.getCurrentVersion(),
        latestVersion: manifest.version,
        updateAvailable: true,
        readyToInstall: false,
        message: `Download interrupted: ${err.message}`,
      };
      return { ok: false, message: `Download interrupted: ${err.message}` };
    } finally {
      this._downloading = false;
    }
  }

  _streamDownloadWithValidation(initialUrl, partialPath, onProgress) {
    const urlOpts = { allowLoopbackHttp: this.allowLoopbackHttp };
    const maxBytes = this.maxInstallerBytes;
    const socketTimeoutMs = this.socketTimeoutMs;
    const totalTimeoutMs = this.downloadTimeoutMs;

    return new Promise((resolve, reject) => {
      let settled = false;
      let activeReq = null;
      let activeOut = null;

      const fail = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(overallTimer);
        try {
          activeReq && activeReq.destroy();
        } catch {}
        try {
          activeOut && activeOut.destroy();
        } catch {}
        reject(err);
      };

      const succeed = () => {
        if (settled) return;
        settled = true;
        clearTimeout(overallTimer);
        resolve();
      };

      const overallTimer = setTimeout(() => {
        fail(new Error('Installer download exceeded maximum duration timeout.'));
      }, totalTimeoutMs);

      const visited = new Set();
      const attempt = (targetUrlStr, redirectCount) => {
        let parsed;
        try {
          parsed = validateUpdateUrl(targetUrlStr, urlOpts);
        } catch (err) {
          fail(err);
          return;
        }
        const canonical = parsed.toString();
        if (visited.has(canonical)) {
          fail(new Error('Installer download redirect loop detected.'));
          return;
        }
        visited.add(canonical);

        const lib = parsed.protocol === 'https:' ? https : http;
        const req = lib.get(
          parsed,
          {
            timeout: socketTimeoutMs,
            headers: { 'User-Agent': 'VCamp-Desktop-Updater/1.0' },
          },
          (res) => {
            const status = res.statusCode || 0;
            if (status >= 300 && status < 400 && res.headers.location) {
              res.resume();
              if (redirectCount >= MAX_REDIRECTS) {
                fail(new Error('Too many redirects downloading installer.'));
                return;
              }
              let nextUrl;
              try {
                nextUrl = validateUpdateUrl(
                  new URL(res.headers.location, parsed).toString(),
                  urlOpts
                );
              } catch (redirectErr) {
                fail(redirectErr);
                return;
              }
              attempt(nextUrl.toString(), redirectCount + 1);
              return;
            }

            if (status !== 200) {
              res.resume();
              fail(new Error(`Download failed with HTTP ${status}`));
              return;
            }

            const declaredTotal = parseInt(res.headers['content-length'] || '0', 10) || 0;
            if (declaredTotal > maxBytes) {
              res.resume();
              fail(new Error(`Installer exceeds maximum allowed size (${maxBytes} bytes).`));
              return;
            }

            const out = fs.createWriteStream(partialPath);
            activeOut = out;
            let received = 0;
            let lastEmit = 0;

            res.on('data', (chunk) => {
              received += chunk.length;
              if (received > maxBytes) {
                req.destroy(new Error('Installer download exceeded maximum allowed size.'));
                return;
              }
              const now = Date.now();
              if (typeof onProgress === 'function' && (now - lastEmit >= 200 || received === declaredTotal)) {
                lastEmit = now;
                const percent =
                  declaredTotal > 0 ? Math.min(100, Math.round((received / declaredTotal) * 100)) : null;
                onProgress({ percent, receivedBytes: received, totalBytes: declaredTotal });
              }
            });

            res.on('aborted', () => {
              fail(new Error('Download stream aborted before completion.'));
            });
            res.on('error', fail);
            out.on('error', fail);
            out.on('finish', () => {
              if (declaredTotal > 0 && received !== declaredTotal) {
                out.close(() =>
                  fail(new Error(`Incomplete download (${received}/${declaredTotal} bytes).`))
                );
                return;
              }
              out.close(() => succeed());
            });
            res.pipe(out);
          }
        );

        activeReq = req;
        req.on('timeout', () => req.destroy(new Error('Installer download socket timed out.')));
        req.on('error', fail);
      };

      attempt(initialUrl, 0);
    });
  }

  async installDownloadedUpdate(gracefulQuitFn, options = {}) {
    if (this._installing) {
      return { ok: false, busy: true, message: 'Update installation is already starting.' };
    }
    if (!this.downloadedInstallerPath || !fs.existsSync(this.downloadedInstallerPath)) {
      return { ok: false, message: 'No downloaded update installer found.' };
    }
    if (!SHA256_REGEX.test(String(this.verifiedSha256 || ''))) {
      return { ok: false, message: 'Refusing to execute installer without verified SHA-256 checksum.' };
    }

    const version = this.verifiedVersion || this.latestManifest?.version || '';
    if (!isValidSemver(version) || compareSemver(version, this.getCurrentVersion()) <= 0) {
      return { ok: false, message: 'Refusing to install non-newer or invalid version.' };
    }

    const isAuto = Boolean(options.auto);
    if (isAuto && !this.canAutoInstallVersion(version)) {
      return {
        ok: false,
        skipped: true,
        message: `Automatic install already attempted for v${version}; awaiting manual confirmation.`,
      };
    }

    this._installing = true;
    try {
      // Re-verify checksum right before launching installer
      const diskHash = await sha256File(this.downloadedInstallerPath);
      if (diskHash !== this.verifiedSha256) {
        try {
          fs.unlinkSync(this.downloadedInstallerPath);
        } catch {}
        this.downloadedInstallerPath = null;
        this.verifiedSha256 = null;
        return {
          ok: false,
          message: 'Installer integrity re-check failed before execution (SHA-256 mismatch).',
        };
      }

      const relaunch = options.relaunch !== false;
      const installerArgs = ['/S', '--updated', ...(relaunch ? ['--force-run'] : [])];

      if (isAuto) {
        this._autoInstallAttemptedVersions.add(version);
        this.writeState({
          lastAutoInstallAttemptedVersion: version,
          lastAutoInstallAttemptedAt: new Date().toISOString(),
        });
      } else {
        this._autoInstallAttemptedVersions.add(version);
      }

      const child = await new Promise((resolve, reject) => {
        let settled = false;
        let proc;
        try {
          proc = this.spawnFn(this.downloadedInstallerPath, installerArgs, {
            detached: true,
            stdio: 'ignore',
            windowsHide: true,
          });
        } catch (spawnErr) {
          reject(spawnErr);
          return;
        }

        const onError = (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(readyTimer);
          reject(err);
        };

        proc.once('error', onError);
        const readyTimer = setTimeout(() => {
          if (settled) return;
          settled = true;
          proc.removeListener('error', onError);
          try {
            if (typeof proc.unref === 'function') proc.unref();
          } catch {}
          resolve(proc);
        }, 120);
      });

      this.logger.info(
        `Launched verified silent NSIS update v${version} (pid=${child?.pid || 'unknown'}, args=${installerArgs.join(' ')})`
      );

      if (typeof gracefulQuitFn === 'function') {
        await gracefulQuitFn();
      }
      return {
        ok: true,
        version,
        args: installerArgs,
        message: `Installing VCamp v${version} silently and relaunching...`,
      };
    } catch (err) {
      this.logger.error(`Failed to launch update installer: ${err.message}`);
      return { ok: false, message: `Failed to start update installer: ${err.message}` };
    } finally {
      this._installing = false;
    }
  }
}

module.exports = {
  DEFAULT_MAX_INSTALLER_BYTES,
  DEFAULT_UPDATE_MANIFEST_URL,
  MAX_MANIFEST_BYTES,
  MAX_REDIRECTS,
  SIX_HOURS_MS,
  SafeUpdater,
  compareSemver,
  isValidSemver,
  parseSemver,
  sha256File,
  validateManifest,
  validateUpdateUrl,
};
