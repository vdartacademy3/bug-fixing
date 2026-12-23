# VCamp Desktop — Production Auto-Update Guide

## 1. Architecture Overview

VCamp Desktop (`VCamp.exe`) uses an Electron main-process custom updater (`desktop/electron/updater.cjs`, class `SafeUpdater`) paired with NSIS (`electron-builder`) installers hosted on GitHub Releases (`vdartacademy3/Vdart-comp`).

- **Update Feed URL:** `https://github.com/vdartacademy3/Vdart-comp/releases/latest/download/latest.json`
- **Cloud Backend:** Desktop clients remain connected to `https://vdart-comp.onrender.com/api` without bundling local Python/PostgreSQL services.
- **UI Channels:** Strict preload IPC allowlist in `desktop/electron/preload.cjs` forwards update progress and status to `UpdateBanner.tsx` and `EmployeeAccountTab.tsx`.

### Release Artifact Schema (`latest.json`)

Every release publishes three files to GitHub Releases:

1. `VCamp-Setup.exe` — Windows x64 NSIS installer.
2. `SHA256SUMS.txt` — Verification checksum file.
3. `latest.json` — Updater manifest:

```json
{
  "version": "1.0.1",
  "url": "https://github.com/vdartacademy3/Vdart-comp/releases/download/v1.0.1/VCamp-Setup.exe",
  "sha256": "<64-char lowercase SHA-256 hex digest>",
  "releaseNotes": "VCamp v1.0.1 production update"
}
```

### Security Controls in `SafeUpdater`

- **Strict HTTPS Enforcement:** Both the initial feed/installer URLs and every HTTP redirect hop (`max 5` redirects, loop detection enabled) must use `https:`. Any downgrade redirect to `http://` is blocked.
- **Mandatory SHA-256 Verification:** Manifests without a 64-character hex `sha256` are rejected immediately. Downloaded bytes are hashed in `<userData>/updates/*.partial`, verified before atomic rename, and **re-verified on disk immediately prior to installer execution**.
- **Manifest & Download Guardrails:** Bounded manifest size (`128 KB`), bounded installer size (`300 MB`), request & download timeouts, strict SemVer 2.0.0 parsing, downgrade rejection, and concurrency locks prevent duplicate downloads or installs.
- **Electron Sandbox & Preload Isolation:** Updates execute strictly inside `desktop/electron/main.cjs` (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`). React never spawns processes or reads update signing credentials.

---

## 2. Employee Update Lifecycle & Data Preservation

1. **Startup Check & Periodic Polling:** VCamp checks `latest.json` `12s` after startup (non-blocking) and every **6 hours** thereafter. Network failures/offline launches are logged silently without crashing.
2. **Background Download:** If `manifest.version > installedVersion`, VCamp streams the installer to `%APPDATA%\VCamp\updates\VCamp-Setup-<version>.exe.partial`, verifies SHA-256, atomically renames it, and prunes older installers.
3. **Employee Notification:** Emits `vcamp:update-status`, displays a Windows Desktop Notification, shows `UpdateBanner` on the desktop companion + Account tab, and adds `Install Update (vX.Y.Z)` to the system tray menu.
4. **Safe Restart Policy:**
   - **Manual:** Clicking **Restart & Update** triggers `gracefulQuit()` and spawns the verified NSIS installer with `/S --updated --force-run`.
   - **Safe Idle Auto-Restart:** Unless postponed via **Later**, if the workstation remains idle (`>= 180s`), VCamp upgrades silently and relaunches automatically without interrupting active work.
   - **Same-Version Loop Guard:** `updater-state.json` records `lastAutoInstallAttemptedVersion` so a failed silent upgrade never triggers an endless restart loop.
5. **Data & Credential Preservation:** NSIS is configured with `"deleteAppDataOnUninstall": false` and `--updated` passes `--keep-app-data` to the uninstaller. All DPAPI encrypted JWT tokens (`%APPDATA%\VCamp\vcamp_secure\*.enc`), preferences (`vcamp_data/*.json`), and avatar selections remain intact across upgrades.

---

## 3. GitHub Secrets & Permissions

The release workflow `.github/workflows/vcamp-release.yml` uses only GitHub's built-in ephemeral token:

- **Permissions:** `permissions: contents: write` (least-privilege scope needed to create Releases and upload release binaries).
- **Optional Future Code-Signing Secrets (when Authenticode certificate is purchased):**
  - `CSC_LINK` — Base64-encoded `.pfx` Windows Authenticode certificate.
  - `CSC_KEY_PASSWORD` — Certificate password (stored in **GitHub Repository → Settings → Secrets and variables → Actions**, never committed to source or exposed to renderer).

---

## 4. Release Workflow & Version Bump Procedure

`.github/workflows/vcamp-release.yml` triggers automatically on pushing semantic tags (`v*`) on `windows-latest` with Node.js 22:

1. Verifies `desktop/package.json` version == `desktop/package-lock.json` version == pushed tag version (`v1.0.1` → `1.0.1`).
2. Runs TypeScript typecheck, `tests/test_auto_updater.cjs`, UI/layout tests, and 3D GLB asset tests.
3. Builds `release/VCamp-Setup.exe`, `release/SHA256SUMS.txt`, and `release/latest.json` via `scripts/build_windows_installer.ps1`.
4. Verifies all three artifacts exist and hashes match `VCamp-Setup.exe`.
5. Publishes the GitHub Release (fails immediately if any step or artifact check fails).

### Exact Version Bump & Release Commands

Always bump `desktop/` so installed clients (`1.0.0`) detect the new version (`1.0.1+`):

```powershell
# 1. Bump both desktop/package.json and desktop/package-lock.json cleanly
cd desktop
npm version 1.0.1 --no-git-tag-version
cd ..

# 2. Run local validation tests
node tests/test_auto_updater.cjs
cd desktop && npx tsc --noEmit && cd ..

# 3. Commit version bump, tag release, and push both to GitHub
git add desktop/package.json desktop/package-lock.json
git commit -m "chore(release): bump VCamp desktop to v1.0.1"
git tag v1.0.1
git push origin main
git push origin v1.0.1
```

---

## 5. Rollback Process

1. **Halt / Revert Live Update Feed:** In GitHub Releases, delete `latest.json` (or mark the bad release as pre-release / re-upload a hotfix tag `v1.0.2` where `version` > installed bad version).
2. **Never Publish a Downgrade in `latest.json`:** `SafeUpdater` rejects versions `<=` installed version (`compareSemver`), so fixing a broken `v1.0.1` release requires publishing `v1.0.2` (rolling forward) rather than editing `latest.json` back to `v1.0.0`.
3. **Manual Rollback:** Employees who have not upgraded yet will ignore the removed release; affected workstations can manually install a prior `VCamp-Setup.exe` cleanly while preserving `%APPDATA%\VCamp` userData.

---

## 6. Windows Code Signing Requirements

- Unsigned NSIS installers trigger **Windows Defender SmartScreen** warnings during interactive downloads and manual runs.
- Before broad external distribution, obtain an **EV Code Signing Certificate** (or Azure Trusted Signing / DigiCert KeyLocker) and inject `CSC_LINK` + `CSC_KEY_PASSWORD` in GitHub Actions Secrets so `electron-builder` Authenticode-signs `VCamp.exe`, the uninstaller, and `VCamp-Setup.exe`.

---

## 7. Troubleshooting

| Symptom | Diagnosis | Resolution |
| :--- | :--- | :--- |
| Update shows `status: error` | Corporate firewall/offline or `latest.json` missing on GitHub Releases | Check `%APPDATA%\VCamp\logs\vcamp_desktop.log`; verify `https://github.com/vdartacademy3/Vdart-comp/releases/latest/download/latest.json` returns HTTP 200 |
| `SHA-256 mismatch` in logs | CDN/proxy interrupted file or stale `latest.json` hash | Re-run CI workflow on `v*` tag to regenerate matching `VCamp-Setup.exe` and `latest.json` |
| `Tag version mismatch` in CI | `desktop/package.json` or `package-lock.json` wasn't bumped to match tag | Run `npm version <x.y.z> --no-git-tag-version` in `desktop/`, commit, re-tag |
| Auto-install skipped for `vX.Y.Z` | User clicked **Later** or a prior auto-install attempt already ran for that version | Click **Check Updates → Restart & Install** in Dashboard → Account tab |
