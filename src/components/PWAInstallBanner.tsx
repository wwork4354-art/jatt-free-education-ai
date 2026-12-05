import { useState } from "react";
import {
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  X,
} from "lucide-react";
import { Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { usePWAInstall } from "../hooks/usePwaAndDevice";

interface PWAInstallBannerProps {
  language: Language;
}

export function PWAInstallBanner({ language }: PWAInstallBannerProps) {
  const copy = getUiCopy(language);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [dismissed, setDismissed] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <aside
        aria-label={copy.pwaBannerTitle}
        className="no-print bg-emerald-50 border-b border-emerald-200"
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/icon.svg"
              alt="Free Educational Complex AI"
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              className="w-9 h-9 rounded-xl shrink-0 border border-[#0f2942]/10"
            />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#0f2942] leading-tight truncate">
                {copy.pwaBannerTitle}
              </p>
              <p className="text-[11px] sm:text-xs text-emerald-900/90 leading-snug truncate">
                {copy.pwaBannerSub}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <Download className="w-4 h-4 shrink-0 text-emerald-300" aria-hidden="true" />
              <span className="text-start leading-snug">
                {copy.pwaBigInstallBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label={copy.pwaDismissLabel}
              title={copy.pwaDismissLabel}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-emerald-100 transition-colors shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-heading"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 text-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/icon.svg"
                  alt="Free Educational Complex AI"
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="w-10 h-10 rounded-xl shrink-0"
                />
                <div>
                  <h3
                    id="pwa-guide-heading"
                    className="text-base sm:text-lg font-bold text-[#0f2942]"
                  >
                    {copy.pwaChromeGuideTitle}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Free Educational Complex AI · Standalone Offline App
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label={copy.closePreviewBtn}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#0f2942] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <div className="flex items-center gap-2 text-sm text-slate-800 leading-snug pt-0.5">
                  <span className="inline-flex items-center gap-1 shrink-0 text-emerald-700">
                    <MoreVertical className="w-4 h-4" aria-hidden="true" />
                    <Share className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{isIOS ? copy.pwaIosStep1 : copy.pwaChromeStep1}</span>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div className="flex items-center gap-2 text-sm text-emerald-950 font-medium leading-snug pt-0.5">
                  <PlusSquare
                    className="w-4 h-4 text-emerald-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{isIOS ? copy.pwaIosStep2 : copy.pwaChromeStep2}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
            >
              {copy.closePreviewBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
