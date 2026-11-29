import { useEffect, useState } from "react";
import { Award, Download, Eye, Loader2, LogOut, Printer, X } from "lucide-react";
import type { User } from "firebase/auth";
import { CertificateRecord, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { downloadCertificatePng } from "../utils/certificateCanvas";
import { getText } from "../utils/localize";

interface CertificatesViewProps {
  language: Language;
  certificates: CertificateRecord[];
  onBrowseCourses: () => void;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  onSignInGoogle: () => void;
  onSignOut: () => void;
}

function GoogleBadgeIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function CertificatesView({
  language,
  certificates,
  onBrowseCourses,
  user,
  authLoading,
  authError,
  onSignInGoogle,
  onSignOut,
}: CertificatesViewProps) {
  const copy = getUiCopy(language);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(
    certificates[0] ?? null
  );
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  const activeCert =
    selectedCert && certificates.some((c) => c.id === selectedCert.id)
      ? selectedCert
      : certificates[0] ?? null;

  const userInitial = (
    user?.displayName?.[0] ||
    user?.email?.[0] ||
    "S"
  ).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
            {copy.certificatesTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {copy.certificatesSubtitle}
          </p>
        </div>

        {/* Small optional Google Sign-In inside Certificates tab */}
        <div className="shrink-0">
          {user ? (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5">
              {user.photoURL && !avatarFailed ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Student"}
                  width={26}
                  height={26}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-6 h-6 rounded-full object-cover shrink-0 border border-emerald-300"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#0f2942] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {userInitial}
                </span>
              )}
              <span className="text-xs font-semibold text-[#0f2942] max-w-[130px] truncate">
                {user.displayName || copy.signedInAsLabel}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title={copy.signOutBtn}
                className="inline-flex items-center gap-1 min-h-[30px] px-2 rounded-lg bg-white border border-slate-200 hover:border-rose-400 text-[11px] font-semibold text-slate-700 hover:text-rose-700"
              >
                <LogOut className="w-3 h-3" aria-hidden="true" />
                <span>{copy.signOutBtn}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:items-end gap-1">
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignInGoogle}
                className="inline-flex items-center justify-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-emerald-600 text-[#0f2942] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleBadgeIcon />
                )}
                <span>{copy.signInWithGoogleBtn}</span>
              </button>
              <span className="text-[11px] text-slate-500">
                {copy.certOptionalGoogleHint}
              </span>
            </div>
          )}
        </div>
      </header>

      {authError && (
        <div
          role="alert"
          className="no-print rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-900"
        >
          {authError}
        </div>
      )}

      {certificates.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 text-[#0f2942] flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-bold text-[#0f2942]">
              {copy.certificatesEmptyTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {copy.certificatesEmptyBody}
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseCourses}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
          >
            {copy.browseCategories}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {activeCert && (
            <section
              aria-label="Certificate Preview"
              className="print-only-certificate rounded-2xl bg-white border-4 border-[#0f2942] p-5 sm:p-8 space-y-6"
            >
              <div className="border-2 border-emerald-600 rounded-xl p-5 sm:p-8 text-center space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-bold tracking-wider text-emerald-700">
                    {copy.brandName}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
                    {copy.certificateFormalHeading}
                  </h2>
                </div>

                <div className="space-y-2 py-2">
                  <p className="text-sm text-slate-600">
                    {copy.certificateAwardedTo}
                  </p>
                  <p className="text-2xl sm:text-4xl font-bold text-[#0f2942] underline decoration-emerald-600 decoration-2 underline-offset-8">
                    {activeCert.studentName}
                  </p>
                </div>

                <div className="space-y-1.5 max-w-xl mx-auto">
                  <p className="text-sm text-slate-600">
                    {copy.certificateForCompleting}
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[#0f2942]">
                    {getText(activeCert.courseTitle, language)} —{" "}
                    {getText(activeCert.lessonTitle, language)}
                  </p>
                  <p className="text-sm font-semibold text-emerald-700 tabular-nums">
                    {getText(activeCert.categoryTitle, language)} ·{" "}
                    {copy.certificateScoreText}: {activeCert.scorePercent}%
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-600">
                  <span className="tabular-nums">
                    {copy.certificateIssuedOn}: {activeCert.issuedAt}
                  </span>
                  <span className="tabular-nums">
                    {copy.certificateIdLabel}: {activeCert.verificationCode}
                  </span>
                </div>
              </div>

              <div className="no-print flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => downloadCertificatePng(activeCert, language)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.downloadPngBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.printCertBtn}</span>
                </button>
                {selectedCert && certificates.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedCert(null)}
                    className="sm:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.closePreviewBtn}</span>
                  </button>
                )}
              </div>
            </section>
          )}

          <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-4">
            {certificates.map((cert) => {
              const isSelected = activeCert?.id === cert.id;
              return (
                <article
                  key={cert.id}
                  className={`rounded-2xl bg-white border p-5 flex flex-col justify-between gap-4 transition-colors ${
                    isSelected
                      ? "border-emerald-600 ring-1 ring-emerald-600"
                      : "border-slate-200"
                  }`}
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                      {cert.issuedAt} · {cert.scorePercent}%
                    </p>
                    <h3 className="text-lg font-bold text-[#0f2942]">
                      {cert.studentName}
                    </h3>
                    <p className="text-sm font-medium text-slate-700">
                      {getText(cert.courseTitle, language)} —{" "}
                      {getText(cert.lessonTitle, language)}
                    </p>
                    <p className="text-xs font-mono text-slate-500">
                      {cert.verificationCode}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0f2942] font-semibold text-xs sm:text-sm transition-colors"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.previewCertBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadCertificatePng(cert, language)}
                      aria-label={copy.downloadPngBtn}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
