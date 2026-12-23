import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  HardDrive,
  Laptop,
  MonitorDown,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
} from 'lucide-react';

const GITHUB_RELEASES_PAGE = 'https://github.com/vdartacademy3/Vdart-comp/releases';
const GITHUB_RELEASES_LIST_API =
  'https://api.github.com/repos/vdartacademy3/Vdart-comp/releases?per_page=1';
const DEFAULT_DOWNLOAD_URL =
  import.meta.env.VITE_DESKTOP_DOWNLOAD_URL ||
  'https://github.com/vdartacademy3/Vdart-comp/releases/latest/download/VCamp-Setup.exe';

export const VERCEL_INSTALLER_FALLBACK = {
  version: 'v1.0.0',
  filename: 'VCamp-Setup.exe',
  platform: 'Windows 10 / 11 (x64)',
  sizeLabel: '97.20 MB',
  sha256: '0f07555d7f97b63e081760a4ddacfdc0573b953f7b5e7a6ac4cf26de7b59d0ac',
};

interface ReleaseInfo {
  version: string;
  filename: string;
  downloadUrl: string;
  sizeLabel: string;
  publishedAt: string | null;
  sha256: string;
  source: 'github-live' | 'configured';
}

function formatMb(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DownloadDesktopModule: React.FC = () => {
  const [release, setRelease] = useState<ReleaseInfo>({
    version: VERCEL_INSTALLER_FALLBACK.version,
    filename: VERCEL_INSTALLER_FALLBACK.filename,
    downloadUrl: DEFAULT_DOWNLOAD_URL,
    sizeLabel: VERCEL_INSTALLER_FALLBACK.sizeLabel,
    publishedAt: null,
    sha256: VERCEL_INSTALLER_FALLBACK.sha256,
    source: 'configured',
  });
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [releaseCheckNote, setReleaseCheckNote] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadReleaseInfo = async () => {
      try {
        const res = await fetch(GITHUB_RELEASES_LIST_API, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) {
          if (active) {
            setReleaseCheckNote('Using configured direct Windows installer link.');
          }
          return;
        }
        const list = await res.json();
        const data = Array.isArray(list) ? list[0] : null;
        if (!data) {
          if (active) {
            setReleaseCheckNote(
              'GitHub Release workflow is publishing v1.0.0; check GitHub Releases if direct download is still indexing.'
            );
          }
          return;
        }
        const exeAsset = Array.isArray(data?.assets)
          ? data.assets.find(
              (a: any) =>
                typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.exe')
            )
          : null;

        if (!active) return;
        if (exeAsset) {
          setRelease((prev) => ({
            ...prev,
            version: data.tag_name || prev.version,
            filename: exeAsset.name || prev.filename,
            downloadUrl:
              import.meta.env.VITE_DESKTOP_DOWNLOAD_URL ||
              exeAsset.browser_download_url ||
              prev.downloadUrl,
            sizeLabel: formatMb(Number(exeAsset.size)),
            publishedAt: data.published_at
              ? new Date(data.published_at).toLocaleDateString()
              : null,
            source: 'github-live',
          }));
        }
      } catch {
        if (active) {
          setReleaseCheckNote('Using configured direct Windows installer download URL.');
        }
      }
    };
    void loadReleaseInfo();
    return () => {
      active = false;
    };
  }, []);

  const verifyCommand = `Get-FileHash .\\${release.filename} -Algorithm SHA256`;

  const copyText = async (text: string, type: 'cmd' | 'hash') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'cmd') {
        setCopiedCmd(true);
        setTimeout(() => setCopiedCmd(false), 2000);
      } else {
        setCopiedHash(true);
        setTimeout(() => setCopiedHash(false), 2000);
      }
    } catch {
      // Clipboard blocked in insecure context
    }
  };

  return (
    <div className="space-y-6" data-testid="download-desktop-page">
      {/* Hero Banner */}
      <div className="bg-white border border-vcamp-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vcamp-secondary border border-blue-200 text-vcamp-primary text-[11px] font-bold uppercase tracking-wider">
              <MonitorDown className="w-3.5 h-3.5" />
              <span>VDart Companion • Windows Desktop App</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-vcamp-text tracking-tight leading-tight">
              Install VCamp Desktop for Windows
            </h2>

            <p className="text-xs sm:text-sm text-vcamp-muted leading-relaxed">
              Launch your interactive 3D workplace companion directly from Windows without keeping a
              browser tab open. Includes cloud-synced login, Gemma AI chat &amp; check-ins, Sheru
              Bhai &amp; Athletic avatars, and automatic system-tray presence.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-vcamp-muted">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-vcamp-border font-medium text-vcamp-text">
                <Laptop className="w-3.5 h-3.5 text-vcamp-primary" />
                Windows 10 / 11 (x64)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-vcamp-border font-medium text-vcamp-text">
                <HardDrive className="w-3.5 h-3.5 text-vcamp-primary" />
                Setup Size: {release.sizeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-vcamp-border font-medium text-vcamp-text">
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                Cloud Backend Connected
              </span>
            </div>
          </div>

          {/* Primary Download CTA Card */}
          <div className="w-full lg:w-80 shrink-0 bg-slate-50 border border-vcamp-border rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-vcamp-text">{release.filename}</span>
              <span className="px-2 py-0.5 rounded-full bg-vcamp-secondary text-vcamp-primary font-semibold text-[10px]">
                {release.version}
              </span>
            </div>

            <a
              href={release.downloadUrl}
              download={release.filename}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setDownloadStarted(true)}
              data-testid="download-exe-btn"
              className="w-full py-3 px-4 rounded-xl bg-vcamp-primary hover:bg-vcamp-primaryHover text-white font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Download VCamp Setup (.EXE)</span>
            </a>

            <a
              href={GITHUB_RELEASES_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 border border-vcamp-border text-vcamp-text font-semibold text-[11px] transition-colors flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-vcamp-muted" />
              <span>Open GitHub Releases Page</span>
            </a>

            {downloadStarted && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Download started! Run <strong>{release.filename}</strong> once finished and follow
                  the steps below.
                </span>
              </div>
            )}

            {releaseCheckNote && (
              <p className="text-[10px] text-vcamp-muted leading-snug">{releaseCheckNote}</p>
            )}
          </div>
        </div>
      </div>

      {/* 4-Step Installation Guide */}
      <div className="bg-white border border-vcamp-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-vcamp-primary" />
          <h3 className="text-sm font-bold text-vcamp-text">Quick Installation Guide</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'Download Installer',
              desc: `Click "Download VCamp Setup (.EXE)" to save ${release.filename} to your Windows Downloads folder.`,
            },
            {
              step: '02',
              title: 'Approve Windows SmartScreen',
              desc: 'If Windows SmartScreen appears for internal unsigned builds, click "More info" and choose "Run anyway".',
            },
            {
              step: '03',
              title: 'Complete Guided Setup',
              desc: 'Choose your install folder (or accept the default) and finish setup. Desktop & Start Menu shortcuts are added automatically.',
            },
            {
              step: '04',
              title: 'Sign In & Select Avatar',
              desc: 'Open VCamp, sign in with your employee credentials, and interact with Sheru Bhai, Athletic Man, or Athletic Women.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-4 rounded-xl bg-slate-50 border border-vcamp-border space-y-1.5"
            >
              <span className="inline-block px-2 py-0.5 rounded-md bg-vcamp-secondary text-vcamp-primary font-mono text-[10px] font-bold">
                STEP {item.step}
              </span>
              <h4 className="text-xs font-bold text-vcamp-text">{item.title}</h4>
              <p className="text-[11px] text-vcamp-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Verification & System Requirements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-vcamp-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-vcamp-primary" />
            <h3 className="text-sm font-bold text-vcamp-text">Verify Installer Integrity (SHA-256)</h3>
          </div>

          <p className="text-[11px] text-vcamp-muted leading-relaxed">
            Verify the downloaded installer matches the official build checksum before installing:
          </p>

          {release.sha256 && (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-vcamp-border flex items-center justify-between gap-2">
              <code className="text-[10px] font-mono text-vcamp-text break-all">
                {release.sha256}
              </code>
              <button
                type="button"
                onClick={() => void copyText(release.sha256, 'hash')}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-vcamp-secondary border border-vcamp-border text-[10px] font-semibold text-vcamp-primary shrink-0 flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedHash ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}

          <div className="p-2.5 rounded-xl bg-slate-900 text-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Terminal className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <code className="text-[11px] font-mono truncate">{verifyCommand}</code>
            </div>
            <button
              type="button"
              onClick={() => void copyText(verifyCommand, 'cmd')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-100 shrink-0 flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedCmd ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-vcamp-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Laptop className="w-4 h-4 text-vcamp-primary" />
            <h3 className="text-sm font-bold text-vcamp-text">System Requirements &amp; Architecture</h3>
          </div>

          <ul className="space-y-2 text-[11px] text-vcamp-muted">
            <li className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span>Operating System</span>
              <span className="font-semibold text-vcamp-text">Windows 10 / 11 (64-bit)</span>
            </li>
            <li className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span>Memory &amp; Graphics</span>
              <span className="font-semibold text-vcamp-text">8 GB RAM (CPU/Integrated GPU supported)</span>
            </li>
            <li className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span>Free Disk Space</span>
              <span className="font-semibold text-vcamp-text">~400 MB temporary + app install</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Cloud Synchronization</span>
              <span className="font-mono text-[10px] text-vcamp-primary">vdart-comp.onrender.com</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
