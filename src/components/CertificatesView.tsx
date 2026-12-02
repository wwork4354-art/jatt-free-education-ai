import { useState } from "react";
import {
  Award,
  Download,
  Eye,
  GraduationCap,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";
import { CertificateRecord, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { downloadCertificatePng } from "../utils/certificateCanvas";
import { getText } from "../utils/localize";
import { sanitizeDisplayName, sanitizeTextInput } from "../utils/security";

export interface DiplomaDraftInput {
  studentName: string;
  fatherName: string;
  courseTitle: string;
  gradeLabel: string;
  scorePercent: number;
  issueDate: string;
}

interface CertificatesViewProps {
  language: Language;
  certificates: CertificateRecord[];
  onCreateDiploma: (draft: DiplomaDraftInput) => CertificateRecord;
  onBrowseCourses: () => void;
}

const DIPLOMA_COURSE_PRESETS = [
  "Beauty Parlor & Makeup Diploma",
  "Mehndi Design (Basic to Bridal)",
  "Silai Kadhai & Dress Designing",
  "Mobile Repairing & Hardware",
  "Computer & MS Office Diploma",
  "School Grade Completion",
];

const GRADE_OPTIONS: Array<{ label: string; score: number }> = [
  { label: "A+ (95%)", score: 95 },
  { label: "A (88%)", score: 88 },
  { label: "B+ (80%)", score: 80 },
  { label: "B (72%)", score: 72 },
  { label: "C (65%)", score: 65 },
];

function OfficialSealSvg({ scoreLabel }: { scoreLabel: string }) {
  return (
    <div className="inline-flex flex-col items-center gap-1">
      <svg
        viewBox="0 0 120 120"
        className="w-24 h-24 shrink-0"
        role="img"
        aria-label="Official Seal Free Educational Complex AI"
      >
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="#ecfdf5"
          stroke="#b45309"
          strokeWidth="4"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeDasharray="4 2"
        />
        <text
          x="60"
          y="36"
          textAnchor="middle"
          fill="#0f2942"
          fontSize="8.5"
          fontWeight="800"
        >
          JATT FREE
        </text>
        <text
          x="60"
          y="46"
          textAnchor="middle"
          fill="#0f2942"
          fontSize="8.5"
          fontWeight="800"
        >
          EDUCATION AI
        </text>
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fill="#059669"
          fontSize="15"
          fontWeight="800"
        >
          {scoreLabel.length > 9 ? scoreLabel.slice(0, 9) : scoreLabel}
        </text>
        <text
          x="60"
          y="85"
          textAnchor="middle"
          fill="#b45309"
          fontSize="7.5"
          fontWeight="700"
        >
          OFFICIAL SEAL
        </text>
      </svg>
    </div>
  );
}

export function CertificatesView({
  language,
  certificates,
  onCreateDiploma,
  onBrowseCourses,
}: CertificatesViewProps) {
  const copy = getUiCopy(language);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(
    certificates[0] ?? null
  );

  // Diploma Generator form state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [studentName, setStudentName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [courseTitle, setCourseTitle] = useState(DIPLOMA_COURSE_PRESETS[0]);
  const [selectedGradeIdx, setSelectedGradeIdx] = useState(0);
  const [issueDate, setIssueDate] = useState(todayIso);
  const [formError, setFormError] = useState<string | null>(null);

  const activeCert =
    selectedCert && certificates.some((c) => c.id === selectedCert.id)
      ? selectedCert
      : certificates[0] ?? null;

  const handleDiplomaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanStudent = sanitizeDisplayName(studentName);
    const cleanFather = sanitizeDisplayName(fatherName);
    const cleanCourse = sanitizeTextInput(courseTitle, 120);

    if (!cleanStudent || !cleanCourse) {
      setFormError(copy.unsafeInputWarning);
      return;
    }

    setFormError(null);
    const chosenGrade = GRADE_OPTIONS[selectedGradeIdx] ?? GRADE_OPTIONS[0];
    const formattedDate = issueDate
      ? new Date(`${issueDate}T12:00:00`).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

    const created = onCreateDiploma({
      studentName: cleanStudent,
      fatherName: cleanFather,
      courseTitle: cleanCourse,
      gradeLabel: chosenGrade.label,
      scorePercent: chosenGrade.score,
      issueDate: formattedDate,
    });

    setSelectedCert(created);
    setStudentName("");
    setFatherName("");
    window.setTimeout(() => {
      document
        .getElementById("diploma-preview-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleDownloadAndPrint = (cert: CertificateRecord) => {
    downloadCertificatePng(cert, language);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="no-print space-y-3 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
            {copy.certificatesTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {copy.certificatesSubtitle}
          </p>
        </div>

        {/* Anti-Scam & Zero-Auth Safety Banner */}
        <div
          role="note"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-start gap-2.5 text-emerald-950"
        >
          <ShieldCheck
            className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-0.5 text-xs sm:text-sm">
            <p className="font-bold text-[#0f2942]">{copy.antiScamBanner}</p>
            <p className="text-emerald-900">{copy.zeroAuthBadge}</p>
          </div>
        </div>
      </header>

      {/* Official Diploma & Course Certificate Generator */}
      <section
        aria-labelledby="diploma-generator-heading"
        className="no-print rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#0f2942] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2
              id="diploma-generator-heading"
              className="text-lg sm:text-xl font-bold text-[#0f2942]"
            >
              {copy.diplomaGeneratorTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {copy.diplomaGeneratorSubtitle}
            </p>
          </div>
        </div>

        {/* Quick Diploma Course Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {DIPLOMA_COURSE_PRESETS.map((preset) => {
            const active = courseTitle === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setCourseTitle(preset)}
                className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                  active
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "bg-slate-50 border-slate-200 text-[#0f2942] hover:border-emerald-600"
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleDiplomaSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="diploma-student-name"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.studentNameLabel} *
              </label>
              <input
                id="diploma-student-name"
                type="text"
                required
                maxLength={80}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder={copy.fullNamePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="diploma-father-name"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.fatherNameLabel}
              </label>
              <input
                id="diploma-father-name"
                type="text"
                maxLength={80}
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder={copy.fatherNamePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label
                htmlFor="diploma-course-title"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.diplomaCourseLabel} *
              </label>
              <input
                id="diploma-course-title"
                type="text"
                required
                maxLength={120}
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder={copy.diplomaCoursePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="diploma-grade"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.gradeScoreLabel}
              </label>
              <select
                id="diploma-grade"
                value={selectedGradeIdx}
                onChange={(e) => setSelectedGradeIdx(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                {GRADE_OPTIONS.map((g, idx) => (
                  <option key={g.label} value={idx}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="diploma-issue-date"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.issueDateLabel}
              </label>
              <input
                id="diploma-issue-date"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="text-xs sm:text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.generateDiplomaBtn}</span>
          </button>
        </form>
      </section>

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
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
          >
            {copy.browseCategories}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {activeCert && (
            <section
              id="diploma-preview-section"
              aria-label="Certificate Preview"
              className="print-only-certificate rounded-2xl bg-white border-4 border-[#0f2942] p-5 sm:p-8 space-y-6"
            >
              <div className="border-2 border-emerald-600 rounded-xl p-5 sm:p-8 text-center space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-bold tracking-wider text-emerald-700">
                    {copy.brandName}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
                    {activeCert.certificateType === "diploma"
                      ? copy.diplomaFormalHeading
                      : copy.certificateFormalHeading}
                  </h2>
                </div>

                <div className="space-y-2 py-2">
                  <p className="text-sm text-slate-600">
                    {copy.certificateAwardedTo}
                  </p>
                  <p className="text-2xl sm:text-4xl font-bold text-[#0f2942] underline decoration-emerald-600 decoration-2 underline-offset-8">
                    {sanitizeDisplayName(activeCert.studentName) || "Student"}
                  </p>
                  {activeCert.fatherName && (
                    <p className="text-sm sm:text-base font-semibold text-slate-700 pt-1">
                      {copy.fatherNameDisplayPrefix}:{" "}
                      {sanitizeDisplayName(activeCert.fatherName)}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 max-w-xl mx-auto">
                  <p className="text-sm text-slate-600">
                    {copy.certificateForCompleting}
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[#0f2942]">
                    {getText(activeCert.courseTitle, language)}
                    {getText(activeCert.lessonTitle, language) &&
                    getText(activeCert.lessonTitle, language) !==
                      getText(activeCert.courseTitle, language)
                      ? ` — ${getText(activeCert.lessonTitle, language)}`
                      : ""}
                  </p>
                  <p className="text-sm font-semibold text-emerald-700 tabular-nums">
                    {getText(activeCert.categoryTitle, language)} ·{" "}
                    {copy.gradeScoreLabel}:{" "}
                    {activeCert.gradeLabel || `${activeCert.scorePercent}%`}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-600">
                  <span className="tabular-nums">
                    {copy.certificateIssuedOn}: {activeCert.issuedAt}
                  </span>

                  <OfficialSealSvg
                    scoreLabel={
                      activeCert.gradeLabel || `${activeCert.scorePercent}%`
                    }
                  />

                  <span className="tabular-nums">
                    {copy.certificateIdLabel}: {activeCert.verificationCode}
                  </span>
                </div>
              </div>

              <div className="no-print flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handleDownloadAndPrint(activeCert)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.downloadPrintDiplomaBtn}</span>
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
                      {cert.issuedAt} ·{" "}
                      {cert.gradeLabel || `${cert.scorePercent}%`}
                    </p>
                    <h3 className="text-lg font-bold text-[#0f2942]">
                      {sanitizeDisplayName(cert.studentName) || "Student"}
                    </h3>
                    {cert.fatherName && (
                      <p className="text-xs font-medium text-slate-500">
                        {copy.fatherNameDisplayPrefix}:{" "}
                        {sanitizeDisplayName(cert.fatherName)}
                      </p>
                    )}
                    <p className="text-sm font-medium text-slate-700">
                      {getText(cert.courseTitle, language)}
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
