/**
 * VCamp Auto-Updater Security, Lifecycle & Reliability Test Suite
 * Tests SafeUpdater directly with local HTTP mock servers & isolated temp userData directories.
 */
const assert = require('assert');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const {
  SafeUpdater,
  compareSemver,
  isValidSemver,
  sha256File,
  validateManifest,
  validateUpdateUrl,
} = require('../desktop/electron/updater.cjs');

const silentLogger = { info: () => {}, warn: () => {}, error: () => {} };

function createMockApp(userDataDir, version = '1.0.0') {
  return {
    getVersion: () => version,
    getPath: (name) => {
      if (name === 'userData') return userDataDir;
      return userDataDir;
    },
  };
}

function sha256Buf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').toLowerCase();
}

function startServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

async function runTests() {
  const rootTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vcamp_updater_test_'));
  let passed = 0;
  const step = (name) => {
    passed += 1;
    console.log(`  ✓ [${passed}] ${name}`);
  };

  try {
    // 1. Version comparison
    assert.strictEqual(isValidSemver('1.0.0'), true);
    assert.strictEqual(isValidSemver('1.0.1-beta.2'), true);
    assert.strictEqual(isValidSemver('1.0'), false);
    assert.strictEqual(isValidSemver('invalid'), false);
    assert.strictEqual(compareSemver('1.0.1', '1.0.0'), 1);
    assert.strictEqual(compareSemver('1.10.0', '1.2.9'), 1);
    assert.strictEqual(compareSemver('1.0.1', '1.0.1-rc.1'), 1);
    assert.strictEqual(compareSemver('1.0.1-rc.2', '1.0.1-rc.1'), 1);
    assert.strictEqual(compareSemver('1.0.0', '1.0.0'), 0);
    assert.strictEqual(compareSemver('1.0.0', '1.0.1'), -1);
    step('SemVer validation and comparison rules');

    // 2. HTTP URL & redirect rejection when HTTPS required
    assert.throws(() => validateUpdateUrl('http://github.com/latest.json'), /HTTPS required/i);
    assert.throws(() => validateUpdateUrl('http://127.0.0.1:8080/latest.json'), /HTTPS required/i);
    assert.doesNotThrow(() =>
      validateUpdateUrl('https://github.com/vdartacademy3/Vdart-comp/releases/latest/download/latest.json')
    );
    assert.throws(
      () =>
        validateManifest({
          version: '1.0.1',
          url: 'http://evil.example/VCamp-Setup.exe',
          sha256: 'a'.repeat(64),
        }),
      /HTTPS required/i
    );

    const { server: redirectServer, baseUrl: redirectBase } = await startServer((req, res) => {
      if (req.url === '/manifest-http-redirect') {
        res.writeHead(302, { Location: 'http://evil.example/VCamp-Setup.exe' });
        res.end();
        return;
      }
      if (req.url === '/loop-a') {
        res.writeHead(302, { Location: '/loop-b' });
        res.end();
        return;
      }
      if (req.url === '/loop-b') {
        res.writeHead(302, { Location: '/loop-a' });
        res.end();
        return;
      }
      if (req.url === '/manifest-dl-redirect') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            version: '1.0.1',
            url: `${redirectBase}/dl-http-evil`,
            sha256: 'a'.repeat(64),
          })
        );
        return;
      }
      if (req.url === '/dl-http-evil') {
        res.writeHead(302, { Location: 'http://malicious.example/VCamp-Setup.exe' });
        res.end();
        return;
      }
      res.writeHead(404);
      res.end();
    });

    try {
      const uRedirect = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'redirect1'), '1.0.0'),
        feedUrl: `${redirectBase}/manifest-http-redirect`,
        allowLoopbackHttp: true,
      });
      const resRedirect = await uRedirect.checkForUpdates();
      assert.strictEqual(resRedirect.status, 'error');
      assert.match(resRedirect.message, /HTTPS required/i);

      const uLoop = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'loop'), '1.0.0'),
        feedUrl: `${redirectBase}/loop-a`,
        allowLoopbackHttp: true,
      });
      const resLoop = await uLoop.checkForUpdates();
      assert.strictEqual(resLoop.status, 'error');
      assert.match(resLoop.message, /redirect loop/i);

      const uDlRedirect = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'dlredirect'), '1.0.0'),
        feedUrl: `${redirectBase}/manifest-dl-redirect`,
        allowLoopbackHttp: true,
      });
      const checkDl = await uDlRedirect.checkForUpdates();
      assert.strictEqual(checkDl.updateAvailable, true);
      const dlFail = await uDlRedirect.downloadUpdate();
      assert.strictEqual(dlFail.ok, false);
      assert.match(dlFail.message, /HTTPS required/i);
    } finally {
      await closeServer(redirectServer);
    }
    step('HTTP downgrade, unsafe redirect, and redirect-loop rejection');

    // 3. Invalid manifests & missing/malformed SHA-256 checksum
    const invalidCases = [
      null,
      [],
      { version: 'bad', url: 'https://example.com/a.exe', sha256: 'a'.repeat(64) },
      { version: '1.0.1', sha256: 'a'.repeat(64) },
      { version: '1.0.1', url: 'https://example.com/a.exe' },
      { version: '1.0.1', url: 'https://example.com/a.exe', sha256: '' },
      { version: '1.0.1', url: 'https://example.com/a.exe', sha256: 'deadbeef' },
    ];
    for (const c of invalidCases) {
      assert.throws(() => validateManifest(c), Error);
    }

    const { server: badFeedServer, baseUrl: badFeedBase } = await startServer((req, res) => {
      if (req.url === '/malformed-json') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{not-json');
      } else if (req.url === '/missing-sha') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            version: '1.0.1',
            url: `${badFeedBase}/setup.exe`,
          })
        );
      } else if (req.url === '/downgrade') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            version: '1.0.0',
            url: `${badFeedBase}/setup.exe`,
            sha256: 'a'.repeat(64),
          })
        );
      } else if (req.url === '/same') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            version: '1.0.5',
            url: `${badFeedBase}/setup.exe`,
            sha256: 'a'.repeat(64),
          })
        );
      }
    });

    try {
      const badJsonUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'badjson'), '1.0.0'),
        feedUrl: `${badFeedBase}/malformed-json`,
        allowLoopbackHttp: true,
      });
      const rBadJson = await badJsonUpd.checkForUpdates();
      assert.strictEqual(rBadJson.status, 'error');
      assert.match(rBadJson.message, /Malformed JSON/i);

      const noShaUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'nosha'), '1.0.0'),
        feedUrl: `${badFeedBase}/missing-sha`,
        allowLoopbackHttp: true,
      });
      const rNoSha = await noShaUpd.checkForUpdates();
      assert.strictEqual(rNoSha.status, 'error');
      assert.match(rNoSha.message, /SHA-256/i);

      const downUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'down'), '1.0.5'),
        feedUrl: `${badFeedBase}/downgrade`,
        allowLoopbackHttp: true,
      });
      const rDown = await downUpd.checkForUpdates();
      assert.strictEqual(rDown.status, 'up_to_date');
      assert.strictEqual(rDown.updateAvailable, false);
      assert.strictEqual(rDown.downgradeRejected, true);

      const sameUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'same'), '1.0.5'),
        feedUrl: `${badFeedBase}/same`,
        allowLoopbackHttp: true,
      });
      const rSame = await sameUpd.checkForUpdates();
      assert.strictEqual(rSame.status, 'up_to_date');
      assert.strictEqual(rSame.updateAvailable, false);
    } finally {
      await closeServer(badFeedServer);
    }
    step('Invalid manifest, missing checksum, no-update, and downgrade rejection');

    // 4. Mock release server: available update, progress, SHA-256 mismatch, interrupted download, oversized limit
    const validPayload = crypto.randomBytes(64 * 1024);
    const validHash = sha256Buf(validPayload);
    let dropConnection = false;
    let sendWrongHash = false;
    let slowStream = false;

    const { server: relServer, baseUrl: relBase } = await startServer((req, res) => {
      if (req.url === '/latest.json') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            version: '1.0.1',
            url: `${relBase}/VCamp-Setup.exe`,
            sha256: sendWrongHash ? 'f'.repeat(64) : validHash,
            releaseNotes: 'Test release 1.0.1',
          })
        );
        return;
      }
      if (req.url === '/VCamp-Setup.exe') {
        if (dropConnection) {
          res.writeHead(200, { 'Content-Length': String(validPayload.length) });
          res.write(validPayload.slice(0, 1024));
          setTimeout(() => res.destroy(), 20);
          return;
        }
        if (slowStream) {
          res.writeHead(200, { 'Content-Length': String(validPayload.length) });
          res.write(validPayload.slice(0, 1024));
          setTimeout(() => {
            res.end(validPayload.slice(1024));
          }, 120);
          return;
        }
        res.writeHead(200, { 'Content-Length': String(validPayload.length) });
        res.end(validPayload);
      }
    });

    try {
      // 4a. SHA-256 mismatch
      sendWrongHash = true;
      const mismatchDir = path.join(rootTmp, 'mismatch');
      const mismatchUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(mismatchDir, '1.0.0'),
        feedUrl: `${relBase}/latest.json`,
        allowLoopbackHttp: true,
      });
      assert.strictEqual((await mismatchUpd.checkForUpdates()).updateAvailable, true);
      const mismatchDl = await mismatchUpd.downloadUpdate();
      assert.strictEqual(mismatchDl.ok, false);
      assert.match(mismatchDl.message, /SHA-256 mismatch/i);
      assert.strictEqual(
        fs.existsSync(path.join(mismatchDir, 'updates', 'VCamp-Setup-1.0.1.exe')),
        false
      );
      assert.strictEqual(
        fs.existsSync(path.join(mismatchDir, 'updates', 'VCamp-Setup-1.0.1.exe.partial')),
        false
      );
      step('SHA-256 mismatch cleanup & rejection');

      // 4b. Interrupted download cleanup
      sendWrongHash = false;
      dropConnection = true;
      const dropDir = path.join(rootTmp, 'drop');
      const dropUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(dropDir, '1.0.0'),
        feedUrl: `${relBase}/latest.json`,
        allowLoopbackHttp: true,
      });
      assert.strictEqual((await dropUpd.checkForUpdates()).updateAvailable, true);
      const dropDl = await dropUpd.downloadUpdate();
      assert.strictEqual(dropDl.ok, false);
      assert.strictEqual(
        fs.existsSync(path.join(dropDir, 'updates', 'VCamp-Setup-1.0.1.exe')),
        false
      );
      assert.strictEqual(
        fs.existsSync(path.join(dropDir, 'updates', 'VCamp-Setup-1.0.1.exe.partial')),
        false
      );
      step('Interrupted download cleanup without corruption');

      // 4c. Max size limit enforcement
      dropConnection = false;
      const sizeUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(path.join(rootTmp, 'maxbytes'), '1.0.0'),
        feedUrl: `${relBase}/latest.json`,
        allowLoopbackHttp: true,
        maxInstallerBytes: 1024,
      });
      assert.strictEqual((await sizeUpd.checkForUpdates()).updateAvailable, true);
      const sizeDl = await sizeUpd.downloadUpdate();
      assert.strictEqual(sizeDl.ok, false);
      assert.match(sizeDl.message, /maximum allowed size/i);
      step('Maximum installer download size enforcement');

      // 4d. Concurrent download prevention + userData preservation + tamper pre-exec check
      slowStream = true;
      const okDir = path.join(rootTmp, 'ok_user');
      fs.mkdirSync(path.join(okDir, 'vcamp_secure'), { recursive: true });
      fs.mkdirSync(path.join(okDir, 'vcamp_data'), { recursive: true });
      fs.mkdirSync(path.join(okDir, 'updates'), { recursive: true });
      const dpapiMarker = path.join(okDir, 'vcamp_secure', 'auth_token.enc');
      const prefsMarker = path.join(okDir, 'vcamp_data', 'preferences.json');
      const oldInstaller = path.join(okDir, 'updates', 'VCamp-Setup-0.9.9.exe');
      fs.writeFileSync(dpapiMarker, 'DPAPI_ENCRYPTED_JWT_BLOB');
      fs.writeFileSync(prefsMarker, '{"selectedCharacterId":"sheru_bhai"}');
      fs.writeFileSync(oldInstaller, 'OLD_INSTALLER');

      let spawnArgsCaptured = null;
      let quitCalled = 0;
      const okUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(okDir, '1.0.0'),
        feedUrl: `${relBase}/latest.json`,
        allowLoopbackHttp: true,
        spawnFn: (exe, args) => {
          spawnArgsCaptured = { exe, args };
          const emitter = new EventEmitter();
          emitter.pid = 4242;
          emitter.unref = () => {};
          return emitter;
        },
      });

      // Concurrent check test
      const [c1, c2] = await Promise.all([okUpd.checkForUpdates(), okUpd.checkForUpdates()]);
      assert.strictEqual(c1.updateAvailable || c2.updateAvailable, true);
      assert.strictEqual(Boolean(c1.busy || c2.busy), true);

      // Concurrent download test + progress events
      const progressEvents = [];
      const [d1, d2] = await Promise.all([
        okUpd.downloadUpdate((p) => progressEvents.push(p)),
        okUpd.downloadUpdate(),
      ]);
      assert.strictEqual(d1.ok, true);
      assert.strictEqual(d2.ok, false);
      assert.strictEqual(d2.busy, true);
      assert.ok(progressEvents.length >= 1);
      assert.strictEqual(await sha256File(d1.installerPath), validHash);

      // Verify old installer cleaned up while DPAPI & user preferences stay untouched
      assert.strictEqual(fs.existsSync(oldInstaller), false);
      assert.strictEqual(fs.readFileSync(dpapiMarker, 'utf8'), 'DPAPI_ENCRYPTED_JWT_BLOB');
      assert.strictEqual(
        fs.readFileSync(prefsMarker, 'utf8'),
        '{"selectedCharacterId":"sheru_bhai"}'
      );
      step('Concurrent check/download prevention & userData/DPAPI preservation');

      // 4e. Successful silent NSIS install + auto-relaunch flags + repeat-loop prevention
      const instOk = await okUpd.installDownloadedUpdate(
        async () => {
          quitCalled += 1;
        },
        { auto: true, relaunch: true }
      );
      assert.strictEqual(instOk.ok, true);
      assert.deepStrictEqual(spawnArgsCaptured.args, ['/S', '--updated', '--force-run']);
      assert.strictEqual(quitCalled, 1);

      const repeatAuto = await okUpd.installDownloadedUpdate(
        async () => {
          quitCalled += 1;
        },
        { auto: true, relaunch: true }
      );
      assert.strictEqual(repeatAuto.ok, false);
      assert.strictEqual(repeatAuto.skipped, true);
      assert.strictEqual(quitCalled, 1);
      step('Silent NSIS install flags (/S --updated --force-run) & same-version loop guard');

      // 4f. Tampered installer detected BEFORE execution
      fs.writeFileSync(d1.installerPath, 'TAMPERED_BINARY');
      let tamperedSpawned = false;
      const tamperUpd = new SafeUpdater(silentLogger, {
        app: createMockApp(okDir, '1.0.0'),
        feedUrl: `${relBase}/latest.json`,
        allowLoopbackHttp: true,
        spawnFn: () => {
          tamperedSpawned = true;
          return new EventEmitter();
        },
      });
      tamperUpd.downloadedInstallerPath = d1.installerPath;
      tamperUpd.verifiedSha256 = validHash;
      tamperUpd.verifiedVersion = '1.0.1';
      const tamperRes = await tamperUpd.installDownloadedUpdate(async () => {});
      assert.strictEqual(tamperRes.ok, false);
      assert.strictEqual(tamperedSpawned, false);
      assert.match(tamperRes.message, /re-check failed/i);
      step('Pre-execution SHA-256 verification blocks tampered installer');
    } finally {
      slowStream = false;
      await closeServer(relServer);
    }

    // 5. Installer execution spawn error & offline startup
    const failDir = path.join(rootTmp, 'spawn_fail');
    fs.mkdirSync(path.join(failDir, 'updates'), { recursive: true });
    const dummyExe = path.join(failDir, 'updates', 'VCamp-Setup-1.0.2.exe');
    fs.writeFileSync(dummyExe, validPayload);

    let failQuitCalled = 0;
    const spawnFailUpd = new SafeUpdater(silentLogger, {
      app: createMockApp(failDir, '1.0.0'),
      feedUrl: 'http://127.0.0.1:1/unreachable-latest.json',
      allowLoopbackHttp: true,
      spawnFn: () => {
        const emitter = new EventEmitter();
        setTimeout(() => emitter.emit('error', new Error('EACCES permission denied')), 15);
        return emitter;
      },
    });
    const offlineCheck = await spawnFailUpd.checkForUpdates();
    assert.strictEqual(offlineCheck.status, 'error');
    assert.strictEqual(offlineCheck.updateAvailable, false);

    spawnFailUpd.downloadedInstallerPath = dummyExe;
    spawnFailUpd.verifiedSha256 = validHash;
    spawnFailUpd.verifiedVersion = '1.0.2';
    const spawnFailRes = await spawnFailUpd.installDownloadedUpdate(async () => {
      failQuitCalled += 1;
    });
    assert.strictEqual(spawnFailRes.ok, false);
    assert.strictEqual(failQuitCalled, 0);
    step('Offline startup error handling & installer spawn failure recovery');

    // 6. Verify Electron main/preload security constraints
    const mainSrc = fs.readFileSync(
      path.resolve(__dirname, '../desktop/electron/main.cjs'),
      'utf8'
    );
    const preloadSrc = fs.readFileSync(
      path.resolve(__dirname, '../desktop/electron/preload.cjs'),
      'utf8'
    );
    assert.ok(mainSrc.includes('contextIsolation: true'), 'contextIsolation must be true');
    assert.ok(mainSrc.includes('nodeIntegration: false'), 'nodeIntegration must be false');
    assert.ok(mainSrc.includes('sandbox: true'), 'sandbox must be true');
    assert.ok(preloadSrc.includes("'get_update_status'"), 'preload must allow get_update_status');
    assert.ok(preloadSrc.includes("'defer_update'"), 'preload must allow defer_update');
    assert.ok(!preloadSrc.includes('exec'), 'preload must never expose child_process/exec');
    step('Electron BrowserWindow & Preload IPC security constraints');

    console.log(`\nALL ${passed} VCamp Auto-Updater Security & Lifecycle Tests PASSED!`);
  } finally {
    try {
      fs.rmSync(rootTmp, { recursive: true, force: true });
    } catch {}
  }
}

runTests().catch((err) => {
  console.error('\n❌ Auto-Updater test suite failed:', err);
  process.exit(1);
});
