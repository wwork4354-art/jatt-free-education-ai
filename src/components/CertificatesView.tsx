import { useState } from "react";
import { Award, Download, Eye, Printer, X } from "lucide-react";
import { CertificateRecord, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { downloadCertificatePng } from "../utils/certificateCanvas";
import { getText } from "../utils/localize";

interface CertificatesViewProps {
  language: Language;
  certificates: CertificateRecord[];
  onBrowseCourses: () => void;
}

export function CertificatesView({
  language,
  certificates,
  onBrowseCourses,
}: CertificatesViewProps) {
  const copy = getUiCopy(language);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(
    certificates[0] ?? null
  );

  const activeCert =
    selectedCert && certificates.some((c) => c.id === selectedCert.id)
      ? selectedCert
      : certificates[0] ?? null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="no-print space-y-1 border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
          {copy.certificatesTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {copy.certificatesSubtitle}
        </p>
      </header>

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
