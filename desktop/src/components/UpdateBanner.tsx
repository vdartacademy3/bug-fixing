import React from 'react';
import { Download, RefreshCw, Sparkles, X } from 'lucide-react';

export interface DesktopUpdateStatus {
  status: string;
  currentVersion?: string;
  latestVersion?: string;
  updateAvailable?: boolean;
  readyToInstall?: boolean;
  percent?: number | null;
  releaseNotes?: string;
  message?: string;
  deferred?: boolean;
}

interface UpdateBannerProps {
  updateStatus: DesktopUpdateStatus;
  onRestartAndInstall: () => void;
  onDefer: () => void;
  onDismiss: () => void;
}

export const UpdateBanner: React.FC<UpdateBannerProps> = ({
  updateStatus,
  onRestartAndInstall,
  onDefer,
  onDismiss,
}) => {
  const isDownloading = updateStatus.status === 'downloading';
  const isReady = Boolean(updateStatus.readyToInstall);
  if (!isDownloading && !isReady) return null;

  const pct =
    typeof updateStatus.percent === 'number'
      ? Math.max(0, Math.min(100, updateStatus.percent))
      : null;

  return (
    <div
      data-testid="desktop-update-banner"
      onClick={(e) => e.stopPropagation()}
      className="vcamp-card rounded-xl px-3 py-2.5 text-xs border border-blue-200 bg-white shadow-lg w-[300px] max-w-full space-y-2 z-50"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-vcamp-secondary text-vcamp-primary flex items-center justify-center shrink-0">
            {isDownloading ? (
              <Download className="w-3.5 h-3.5 animate-pulse" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-vcamp-text text-[11px] truncate">
              {isDownloading
                ? `Downloading VCamp v${updateStatus.latestVersion || ''}`
                : `VCamp v${updateStatus.latestVersion || ''} Ready`}
            </div>
            <p className="text-[10px] text-vcamp-muted truncate">
              {isDownloading
                ? pct !== null
                  ? `${pct}% verified background download`
                  : 'Downloading verified installer...'
                : 'Restart cleanly to apply verified update.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Hide update notification"
          className="p-0.5 rounded text-vcamp-muted hover:text-vcamp-text"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {isDownloading && (
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-vcamp-primary transition-all duration-200"
            style={{ width: `${pct !== null ? pct : 35}%` }}
          />
        </div>
      )}

      {isReady && (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onDefer}
            className="px-2.5 py-1 rounded-lg border border-vcamp-border text-[10px] font-semibold text-vcamp-muted hover:text-vcamp-text hover:bg-slate-50"
          >
            Later
          </button>
          <button
            type="button"
            onClick={onRestartAndInstall}
            data-testid="update-banner-restart-btn"
            className="px-2.5 py-1 rounded-lg bg-vcamp-primary hover:bg-vcamp-primaryHover text-white text-[10px] font-semibold flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Restart &amp; Update</span>
          </button>
        </div>
      )}
    </div>
  );
};
