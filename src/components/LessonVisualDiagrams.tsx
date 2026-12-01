import { Image as ImageIcon, Layers, Volume2 } from "lucide-react";
import { BlackboardSlide, CategoryId, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { speakText } from "../utils/speech";

interface LessonVisualDiagramsProps {
  language: Language;
  lessonTitle: string;
  subjectTag: string;
  categoryId: CategoryId;
  keyPoints: string[];
  blackboardSlides: BlackboardSlide[];
  speechCode: string;
  fallbackSpeechCode?: string;
}

type SubjectTheme =
  | "physics"
  | "chemistry"
  | "biology"
  | "math"
  | "coding"
  | "vocational"
  | "language";

function detectSubjectTheme(
  title: string,
  subject: string,
  categoryId: CategoryId
): SubjectTheme {
  const combined = `${title} ${subject}`.toLowerCase();
  if (
    /\b(atom|molecule|chem|acid|base|reaction|periodic|element|compound|bond)\b/.test(
      combined
    )
  ) {
    return "chemistry";
  }
  if (
    /\b(cell|bio|plant|leaf|photosynthesis|heart|dna|organ|human|respiration|enzyme|ecosystem)\b/.test(
      combined
    )
  ) {
    return "biology";
  }
  if (
    /\b(force|motion|newton|gravity|circuit|voltage|wave|energy|optics|physics|speed|acceleration)\b/.test(
      combined
    )
  ) {
    return "physics";
  }
  if (
    /\b(math|algebra|geometry|triangle|fraction|equation|calculus|percentage|ratio|area|trigonometry|number)\b/.test(
      combined
    )
  ) {
    return "math";
  }
  if (
    categoryId === "coding" ||
    /\b(code|python|javascript|html|css|algorithm|loop|function|database|api|software|web|programming)\b/.test(
      combined
    )
  ) {
    return "coding";
  }
  if (
    categoryId === "skills" ||
    /\b(mehndi|stitch|tailor|parlor|cook|baking|repair|solar|electrician|freelanc|vocational|silai)\b/.test(
      combined
    )
  ) {
    return "vocational";
  }
  return "language";
}

function shortLabel(text: string | undefined, max = 24): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1)}…`;
}

export function LessonVisualDiagrams({
  language,
  lessonTitle,
  subjectTag,
  categoryId,
  keyPoints,
  blackboardSlides,
  speechCode,
  fallbackSpeechCode,
}: LessonVisualDiagramsProps) {
  const copy = getUiCopy(language);
  const theme = detectSubjectTheme(lessonTitle, subjectTag, categoryId);

  const nodeLabels = [
    shortLabel(keyPoints[0] || lessonTitle, 26),
    shortLabel(keyPoints[1] || blackboardSlides[0]?.title || "Core Rule", 26),
    shortLabel(keyPoints[2] || blackboardSlides[1]?.title || "Example", 26),
    shortLabel(keyPoints[3] || blackboardSlides[2]?.title || "Practice", 26),
  ];

  const handleHearConcept = (text: string) => {
    speakText(text, speechCode, undefined, 0.95, fallbackSpeechCode);
  };

  return (
    <section
      aria-labelledby="visual-diagrams-heading"
      className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-emerald-700">
            <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2
              id="visual-diagrams-heading"
              className="text-lg sm:text-xl font-bold text-[#0f2942]"
            >
              {copy.visualDiagramsHeading}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {copy.visualDiagramsSub}
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
          {subjectTag}
        </span>
      </div>

      {/* 2-Column Visual Diagram Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Subject-Tailored Labeled Educational SVG Illustration */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0f2942]">
              {shortLabel(lessonTitle, 38)}
            </span>
            <button
              type="button"
              onClick={() =>
                handleHearConcept(
                  `${lessonTitle}. ${keyPoints.slice(0, 2).join(". ")}`
                )
              }
              aria-label={copy.listenAudioBtn}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-emerald-600 text-xs font-semibold text-[#0f2942]"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>{copy.listenAudioBtn}</span>
            </button>
          </div>

          <div
            dir="ltr"
            className="rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center"
          >
            {theme === "chemistry" ? (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} diagram`}
              >
                <rect width="320" height="180" rx="10" fill="#f8fafc" />
                <ellipse
                  cx="160"
                  cy="90"
                  rx="82"
                  ry="32"
                  fill="none"
                  stroke="#0f2942"
                  strokeWidth="2"
                  transform="rotate(-24 160 90)"
                />
                <ellipse
                  cx="160"
                  cy="90"
                  rx="82"
                  ry="32"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2"
                  transform="rotate(24 160 90)"
                />
                <circle cx="160" cy="90" r="20" fill="#0f2942" />
                <text
                  x="160"
                  y="94"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  Nucleus
                </text>
                <circle cx="90" cy="60" r="6" fill="#059669" />
                <circle cx="230" cy="120" r="6" fill="#059669" />
                <circle cx="228" cy="56" r="6" fill="#d97706" />
                <text
                  x="160"
                  y="165"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="10"
                  fontWeight="600"
                >
                  {nodeLabels[0]}
                </text>
              </svg>
            ) : theme === "biology" ? (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} diagram`}
              >
                <rect width="320" height="180" rx="10" fill="#f0fdf4" />
                <ellipse
                  cx="160"
                  cy="86"
                  rx="104"
                  ry="58"
                  fill="#dcfce7"
                  stroke="#15803d"
                  strokeWidth="3"
                />
                <circle
                  cx="148"
                  cy="84"
                  r="24"
                  fill="#0f2942"
                  stroke="#059669"
                  strokeWidth="2"
                />
                <text
                  x="148"
                  y="88"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  Core
                </text>
                <ellipse
                  cx="208"
                  cy="74"
                  rx="18"
                  ry="10"
                  fill="#10b981"
                  opacity="0.85"
                />
                <ellipse
                  cx="104"
                  cy="104"
                  rx="16"
                  ry="9"
                  fill="#f59e0b"
                  opacity="0.85"
                />
                <text
                  x="160"
                  y="166"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="10"
                  fontWeight="600"
                >
                  {nodeLabels[0]}
                </text>
              </svg>
            ) : theme === "physics" ? (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} diagram`}
              >
                <rect width="320" height="180" rx="10" fill="#f8fafc" />
                <line
                  x1="34"
                  y1="126"
                  x2="286"
                  y2="126"
                  stroke="#64748b"
                  strokeWidth="2.5"
                />
                <rect
                  x="118"
                  y="74"
                  width="80"
                  height="50"
                  rx="8"
                  fill="#0f2942"
                />
                <text
                  x="158"
                  y="103"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="11"
                  fontWeight="700"
                >
                  System
                </text>
                <line
                  x1="56"
                  y1="99"
                  x2="110"
                  y2="99"
                  stroke="#059669"
                  strokeWidth="3.5"
                />
                <polygon points="114,99 104,93 104,105" fill="#059669" />
                <text
                  x="76"
                  y="89"
                  textAnchor="middle"
                  fill="#047857"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  Input / Force
                </text>
                <line
                  x1="204"
                  y1="99"
                  x2="262"
                  y2="99"
                  stroke="#d97706"
                  strokeWidth="3.5"
                />
                <polygon points="266,99 256,93 256,105" fill="#d97706" />
                <text
                  x="234"
                  y="89"
                  textAnchor="middle"
                  fill="#b45309"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  Result
                </text>
                <text
                  x="160"
                  y="162"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="10"
                  fontWeight="600"
                >
                  {nodeLabels[0]}
                </text>
              </svg>
            ) : theme === "math" ? (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} diagram`}
              >
                <rect width="320" height="180" rx="10" fill="#f8fafc" />
                <line
                  x1="60"
                  y1="26"
                  x2="60"
                  y2="142"
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                />
                <line
                  x1="44"
                  y1="132"
                  x2="276"
                  y2="132"
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                />
                <polygon
                  points="86,128 232,128 86,44"
                  fill="#d1fae5"
                  stroke="#0f2942"
                  strokeWidth="2.5"
                />
                <rect
                  x="86"
                  y="114"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2"
                />
                <text
                  x="76"
                  y="88"
                  textAnchor="end"
                  fill="#0f2942"
                  fontSize="11"
                  fontWeight="700"
                >
                  a
                </text>
                <text
                  x="158"
                  y="144"
                  textAnchor="middle"
                  fill="#0f2942"
                  fontSize="11"
                  fontWeight="700"
                >
                  b
                </text>
                <text
                  x="170"
                  y="78"
                  textAnchor="start"
                  fill="#047857"
                  fontSize="11"
                  fontWeight="700"
                >
                  c
                </text>
                <text
                  x="160"
                  y="166"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="10"
                  fontWeight="600"
                >
                  {nodeLabels[0]}
                </text>
              </svg>
            ) : (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} flowchart`}
              >
                <rect width="320" height="180" rx="10" fill="#f8fafc" />
                <rect
                  x="20"
                  y="54"
                  width="76"
                  height="46"
                  rx="8"
                  fill="#0f2942"
                />
                <text
                  x="58"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  1. Learn
                </text>
                <line
                  x1="96"
                  y1="77"
                  x2="118"
                  y2="77"
                  stroke="#059669"
                  strokeWidth="2.5"
                />
                <polygon points="122,77 114,72 114,82" fill="#059669" />
                <rect
                  x="122"
                  y="54"
                  width="76"
                  height="46"
                  rx="8"
                  fill="#059669"
                />
                <text
                  x="160"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  2. Apply
                </text>
                <line
                  x1="198"
                  y1="77"
                  x2="220"
                  y2="77"
                  stroke="#059669"
                  strokeWidth="2.5"
                />
                <polygon points="224,77 216,72 216,82" fill="#059669" />
                <rect
                  x="224"
                  y="54"
                  width="76"
                  height="46"
                  rx="8"
                  fill="#d97706"
                />
                <text
                  x="262"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  3. Master
                </text>
                <text
                  x="160"
                  y="148"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="10"
                  fontWeight="600"
                >
                  {nodeLabels[0]}
                </text>
              </svg>
            )}
          </div>
        </div>

        {/* Card 2: Concept Mind-Map SVG */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2942]">
              <Layers className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>Concept Map</span>
            </span>
            <button
              type="button"
              onClick={() => handleHearConcept(keyPoints.slice(0, 4).join(". "))}
              aria-label={copy.listenAudioBtn}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-emerald-600 text-xs font-semibold text-[#0f2942]"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>{copy.listenAudioBtn}</span>
            </button>
          </div>

          <div
            dir="ltr"
            className="rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 320 180"
              className="w-full h-40"
              role="img"
              aria-label={`${lessonTitle} concept map`}
            >
              <rect width="320" height="180" rx="10" fill="#f8fafc" />
              <line
                x1="160"
                y1="90"
                x2="74"
                y2="42"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="90"
                x2="246"
                y2="42"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="90"
                x2="74"
                y2="138"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="90"
                x2="246"
                y2="138"
                stroke="#94a3b8"
                strokeWidth="2"
              />

              <rect
                x="14"
                y="22"
                width="120"
                height="36"
                rx="8"
                fill="#ecfdf5"
                stroke="#059669"
                strokeWidth="1.5"
              />
              <text
                x="74"
                y="43"
                textAnchor="middle"
                fill="#065f46"
                fontSize="8.5"
                fontWeight="700"
              >
                {shortLabel(nodeLabels[0], 20)}
              </text>

              <rect
                x="186"
                y="22"
                width="120"
                height="36"
                rx="8"
                fill="#ecfdf5"
                stroke="#059669"
                strokeWidth="1.5"
              />
              <text
                x="246"
                y="43"
                textAnchor="middle"
                fill="#065f46"
                fontSize="8.5"
                fontWeight="700"
              >
                {shortLabel(nodeLabels[1], 20)}
              </text>

              <rect
                x="14"
                y="122"
                width="120"
                height="36"
                rx="8"
                fill="#eff6ff"
                stroke="#0f2942"
                strokeWidth="1.5"
              />
              <text
                x="74"
                y="143"
                textAnchor="middle"
                fill="#0f2942"
                fontSize="8.5"
                fontWeight="700"
              >
                {shortLabel(nodeLabels[2], 20)}
              </text>

              <rect
                x="186"
                y="122"
                width="120"
                height="36"
                rx="8"
                fill="#fffbeb"
                stroke="#d97706"
                strokeWidth="1.5"
              />
              <text
                x="246"
                y="143"
                textAnchor="middle"
                fill="#92400e"
                fontSize="8.5"
                fontWeight="700"
              >
                {shortLabel(nodeLabels[3], 20)}
              </text>

              <rect
                x="104"
                y="70"
                width="112"
                height="40"
                rx="10"
                fill="#0f2942"
              />
              <text
                x="160"
                y="93"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="9.5"
                fontWeight="700"
              >
                {shortLabel(lessonTitle, 18)}
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Step-by-Step Visual Flow Cards */}
      {blackboardSlides.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {blackboardSlides.slice(0, 3).map((slide, idx) => (
            <button
              key={`${slide.stepNumber}-${idx}`}
              type="button"
              onClick={() =>
                handleHearConcept(
                  `${slide.title}. ${slide.narration || slide.boardLines.join(". ")}`
                )
              }
              className="text-start rounded-xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 p-3.5 space-y-1.5 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#0f2942] text-white tabular-nums">
                  {copy.stepLabel} {slide.stepNumber || idx + 1}
                </span>
                <Volume2
                  className="w-3.5 h-3.5 text-emerald-700 shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#0f2942] leading-snug">
                {slide.title}
              </p>
              {slide.boardLines[0] && (
                <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                  {slide.boardLines[0]}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
