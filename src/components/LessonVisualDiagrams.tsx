import { useEffect, useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Layers,
  Maximize2,
  Volume2,
  X,
} from "lucide-react";
import { BlackboardSlide, CategoryId, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import { speakText } from "../utils/speech";
import {
  buildInstantTopicGallery,
  detectTopicVisualTheme,
  fetchTopicGalleryPhotos,
  resolveStepVisualAsset,
  StepVisualResult,
  TopicGalleryItem,
} from "../utils/topicImages";
import { SafeTopicImage } from "./SafeTopicImage";

interface LessonVisualDiagramsProps {
  language: Language;
  lessonTitle: string;
  subjectTag: string;
  categoryId: CategoryId;
  keyPoints: string[];
  blackboardSlides: BlackboardSlide[];
  speechCode: string;
  fallbackSpeechCode?: string;
  offlineReaderMode?: boolean;
  sectionId?: string;
  stepImagesById?: Record<string, StepVisualResult | null>;
}

function getSvgLabels(language: Language) {
  if (language === "ur") {
    return {
      forehead: "پیشانی (Highlight)",
      eyes: "آئی کریز اور لائنر",
      cheeks: "گال (Blush & Contour)",
      lips: "لب (Lip Shape)",
      tools: "برش · اسپنج · پیلیٹ",
      reception: "استقبالیہ",
      washArea: "واش ایریا",
      makeupStation: "میک اپ اسٹیشن",
      hygieneZone: "جراثیم کش / صفائی",
      mirror: "روشنی اور آئینہ",
      coneAngle: "45° کون زاویہ",
      centerMandala: "مرکزی منڈالا",
      fingers: "انگلیوں کے نقوش",
      wristBorder: "کلائی کا بارڈر",
      shoulderLine: "تیرا (Shoulder)",
      chestLine: "سینہ (Chest)",
      lengthLine: "قمیض کی لمبائی",
      prep: "تیاری",
      cook: "پکانا",
      serve: "پیشکش",
      nucleus: "مرکزہ (Nucleus)",
      core: "خلیہ مرکز",
      system: "سسٹم",
      forceIn: "قوت (Force)",
      resultOut: "نتیجہ",
      inputCode: "ان پٹ (Input)",
      processCode: "عمل (Logic)",
      outputCode: "آؤٹ پٹ",
      learn: "1. سمجھیں",
      apply: "2. مشق",
      master: "3. مہارت",
    };
  }
  if (language === "roman") {
    return {
      forehead: "Mattha (Highlight)",
      eyes: "Eye Crease & Liner",
      cheeks: "Contour & Blush",
      lips: "Lip Lining",
      tools: "Brush · Sponge · Palette",
      reception: "Reception",
      washArea: "Wash Area",
      makeupStation: "Makeup Chair",
      hygieneZone: "Sterilize / Hygiene",
      mirror: "Ring Light & Mirror",
      coneAngle: "45° Cone Angle",
      centerMandala: "Center Tikki",
      fingers: "Finger Tips",
      wristBorder: "Kalai Border",
      shoulderLine: "Teera (Shoulder)",
      chestLine: "Seena (Chest)",
      lengthLine: "Kameez Lambai",
      prep: "1. Tayari",
      cook: "2. Pakana",
      serve: "3. Peshkash",
      nucleus: "Nucleus",
      core: "Cell Core",
      system: "System",
      forceIn: "Force / Input",
      resultOut: "Nateeja",
      inputCode: "Input Data",
      processCode: "Code Logic",
      outputCode: "Output",
      learn: "1. Seekhein",
      apply: "2. Mashq",
      master: "3. Maharat",
    };
  }
  return {
    forehead: "Forehead (Highlight)",
    eyes: "Eye Crease & Liner",
    cheeks: "Contour & Blush",
    lips: "Lips & Setting",
    tools: "Brush · Sponge · Palette",
    reception: "Reception",
    washArea: "Wash Station",
    makeupStation: "Bridal Chair",
    hygieneZone: "Sanitize Tools",
    mirror: "Mirror + Light",
    coneAngle: "45° Cone Angle",
    centerMandala: "Center Mandala",
    fingers: "Finger Filling",
    wristBorder: "Wrist Border",
    shoulderLine: "Shoulder Line",
    chestLine: "Bust / Chest",
    lengthLine: "Full Length",
    prep: "1. Prep",
    cook: "2. Cook",
    serve: "3. Plate",
    nucleus: "Nucleus",
    core: "Core",
    system: "System",
    forceIn: "Input / Force",
    resultOut: "Result",
    inputCode: "Input",
    processCode: "Logic / Loop",
    outputCode: "Output",
    learn: "1. Learn",
    apply: "2. Apply",
    master: "3. Master",
  };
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
  offlineReaderMode = false,
  sectionId = "studio-visuals",
  stepImagesById,
}: LessonVisualDiagramsProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);
  const theme = detectTopicVisualTheme(lessonTitle, subjectTag, categoryId);
  const labels = getSvgLabels(language);

  const instantGallery = useMemo(
    () =>
      buildInstantTopicGallery(
        lessonTitle,
        subjectTag,
        categoryId,
        language,
        keyPoints
      ),
    [lessonTitle, subjectTag, categoryId, language, keyPoints]
  );

  const [livePhotos, setLivePhotos] = useState<
    Array<{ url: string; caption: string }>
  >([]);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [zoomedItem, setZoomedItem] = useState<TopicGalleryItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    setFailedUrls({});
    setZoomedItem(null);

    if (offlineReaderMode) {
      setLivePhotos([]);
      return;
    }

    void fetchTopicGalleryPhotos(
      lessonTitle,
      subjectTag,
      offlineReaderMode
    ).then((photos) => {
      if (!cancelled) {
        setLivePhotos(photos);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [lessonTitle, subjectTag, offlineReaderMode]);

  useEffect(() => {
    if (!zoomedItem || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setZoomedItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomedItem]);

  const galleryItems: TopicGalleryItem[] = useMemo(
    () =>
      instantGallery.map((baseItem, idx) => {
        const live = livePhotos[idx];
        if (!live?.url) return baseItem;
        return {
          ...baseItem,
          src: live.url,
          isLivePhoto: true,
        };
      }),
    [instantGallery, livePhotos]
  );

  const nodeLabels = [
    shortLabel(keyPoints[0] || lessonTitle, 26),
    shortLabel(keyPoints[1] || blackboardSlides[0]?.title || labels.learn, 26),
    shortLabel(keyPoints[2] || blackboardSlides[1]?.title || labels.apply, 26),
    shortLabel(keyPoints[3] || blackboardSlides[2]?.title || labels.master, 26),
  ];

  const handleHearConcept = (text: string) => {
    speakText(text, speechCode, undefined, 0.95, fallbackSpeechCode);
  };

  const handleImageError = (item: TopicGalleryItem, activeSrc: string) => {
    setFailedUrls((prev) => ({ ...prev, [activeSrc]: true }));
    if (zoomedItem && zoomedItem.id === item.id) {
      setZoomedItem((prev) =>
        prev ? { ...prev, src: prev.fallbackSrc, isLivePhoto: false } : null
      );
    }
  };

  return (
    <section
      id={sectionId}
      dir={isRtl ? "rtl" : "ltr"}
      aria-labelledby="visual-diagrams-heading"
      className="scroll-mt-20 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-6"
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
        <span className="text-xs font-semibold text-slate-500">
          {subjectTag}
        </span>
      </div>

      {/* 1. Real High-Resolution Topic Images (3-Card Visual Gallery) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#0f2942]">
            {copy.visualGalleryHeading}
          </h3>
          <p className="text-xs text-slate-500">{copy.visualGallerySub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {galleryItems.map((item) => {
            const primaryFailed = Boolean(failedUrls[item.src]);
            const resolvedSrc = primaryFailed ? item.fallbackSrc : item.src;
            const bothFailed = Boolean(failedUrls[resolvedSrc]);

            return (
              <figure
                key={item.id}
                className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f2942]">
                  {!bothFailed ? (
                    <img
                      src={resolvedSrc}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(item, resolvedSrc)}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0f2942] via-[#133859] to-emerald-800 flex flex-col items-center justify-center p-4 text-center gap-2">
                      <ImageIcon
                        className="w-8 h-8 text-emerald-300"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-bold text-white leading-snug line-clamp-2">
                        {item.caption}
                      </span>
                    </div>
                  )}

                  {/* Measured Contrast Scrim for Overlaid Controls & Caption */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none"
                  />

                  {/* Top-Right Compact Action Controls */}
                  <div className="absolute top-2 end-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleHearConcept(item.speechText)}
                      aria-label={`${copy.listenAudioBtn}: ${item.caption}`}
                      className="min-h-[34px] min-w-[34px] px-2 py-1 rounded-lg bg-slate-950/75 hover:bg-emerald-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copy.listenAudioBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedItem({ ...item, src: resolvedSrc })
                      }
                      aria-label={`${copy.zoomImageBtn}: ${item.caption}`}
                      className="min-h-[34px] min-w-[34px] p-1.5 rounded-lg bg-slate-950/75 hover:bg-[#0f2942] text-white inline-flex items-center justify-center transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Bottom Scrim Caption */}
                  <figcaption className="absolute inset-x-0 bottom-0 p-2.5">
                    <p className="text-xs font-semibold text-white leading-snug line-clamp-2">
                      {item.caption}
                    </p>
                  </figcaption>
                </div>
              </figure>
            );
          })}
        </div>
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
            {theme === "bridal_makeup" ? (
              <svg
                viewBox="0 0 320 185"
                className="w-full h-44"
                role="img"
                aria-label={`${lessonTitle} bridal face chart`}
              >
                <rect width="320" height="185" rx="10" fill="#fffaf7" />
                <ellipse
                  cx="112"
                  cy="88"
                  rx="48"
                  ry="62"
                  fill="#fde8d7"
                  stroke="#0f2942"
                  strokeWidth="2"
                />
                <ellipse
                  cx="112"
                  cy="48"
                  rx="22"
                  ry="8"
                  fill="#fef3c7"
                  stroke="#d97706"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
                <path
                  d="M84 68 Q94 61 104 68"
                  fill="none"
                  stroke="#0f2942"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M120 68 Q130 61 140 68"
                  fill="none"
                  stroke="#0f2942"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="94"
                  cy="76"
                  rx="9"
                  ry="4.5"
                  fill="#ffffff"
                  stroke="#0f2942"
                  strokeWidth="1.5"
                />
                <ellipse
                  cx="130"
                  cy="76"
                  rx="9"
                  ry="4.5"
                  fill="#ffffff"
                  stroke="#0f2942"
                  strokeWidth="1.5"
                />
                <circle cx="94" cy="76" r="2.5" fill="#0f2942" />
                <circle cx="130" cy="76" r="2.5" fill="#0f2942" />
                <ellipse
                  cx="80"
                  cy="100"
                  rx="10"
                  ry="6"
                  fill="#fda4af"
                  opacity="0.7"
                />
                <ellipse
                  cx="144"
                  cy="100"
                  rx="10"
                  ry="6"
                  fill="#fda4af"
                  opacity="0.7"
                />
                <line
                  x1="112"
                  y1="76"
                  x2="112"
                  y2="103"
                  stroke="#d97706"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />
                <path
                  d="M98 122 Q112 115 126 122 Q112 132 98 122 Z"
                  fill="#e11d48"
                />

                <line
                  x1="134"
                  y1="48"
                  x2="178"
                  y2="32"
                  stroke="#059669"
                  strokeWidth="1.5"
                />
                <rect
                  x="178"
                  y="18"
                  width="130"
                  height="24"
                  rx="6"
                  fill="#ecfdf5"
                  stroke="#059669"
                  strokeWidth="1"
                />
                <text
                  x="243"
                  y="33"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.forehead}
                </text>

                <line
                  x1="140"
                  y1="74"
                  x2="178"
                  y2="68"
                  stroke="#0f2942"
                  strokeWidth="1.5"
                />
                <rect
                  x="178"
                  y="53"
                  width="130"
                  height="24"
                  rx="6"
                  fill="#eff6ff"
                  stroke="#0f2942"
                  strokeWidth="1"
                />
                <text
                  x="243"
                  y="68"
                  textAnchor="middle"
                  fill="#0f2942"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.eyes}
                </text>

                <line
                  x1="152"
                  y1="100"
                  x2="178"
                  y2="102"
                  stroke="#e11d48"
                  strokeWidth="1.5"
                />
                <rect
                  x="178"
                  y="88"
                  width="130"
                  height="24"
                  rx="6"
                  fill="#fff1f2"
                  stroke="#e11d48"
                  strokeWidth="1"
                />
                <text
                  x="243"
                  y="103"
                  textAnchor="middle"
                  fill="#9f1239"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.cheeks}
                </text>

                <line
                  x1="126"
                  y1="123"
                  x2="178"
                  y2="135"
                  stroke="#b45309"
                  strokeWidth="1.5"
                />
                <rect
                  x="178"
                  y="123"
                  width="130"
                  height="24"
                  rx="6"
                  fill="#fffbeb"
                  stroke="#d97706"
                  strokeWidth="1"
                />
                <text
                  x="243"
                  y="138"
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.lips}
                </text>

                <rect x="14" y="156" width="294" height="22" rx="6" fill="#0f2942" />
                <text
                  x="161"
                  y="170"
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.tools}
                </text>
              </svg>
            ) : theme === "salon_layout" ? (
              <svg
                viewBox="0 0 320 185"
                className="w-full h-44"
                role="img"
                aria-label={`${lessonTitle} salon layout`}
              >
                <rect width="320" height="185" rx="10" fill="#f8fafc" />
                <rect
                  x="14"
                  y="14"
                  width="292"
                  height="142"
                  rx="8"
                  fill="#ffffff"
                  stroke="#0f2942"
                  strokeWidth="2"
                />
                <rect
                  x="24"
                  y="24"
                  width="128"
                  height="58"
                  rx="6"
                  fill="#ecfdf5"
                  stroke="#059669"
                  strokeWidth="1.5"
                />
                <text
                  x="88"
                  y="47"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.makeupStation}
                </text>
                <text
                  x="88"
                  y="64"
                  textAnchor="middle"
                  fill="#047857"
                  fontSize="8.5"
                  fontWeight="600"
                >
                  {labels.mirror}
                </text>
                <rect
                  x="168"
                  y="24"
                  width="128"
                  height="58"
                  rx="6"
                  fill="#eff6ff"
                  stroke="#0f2942"
                  strokeWidth="1.5"
                />
                <text
                  x="232"
                  y="56"
                  textAnchor="middle"
                  fill="#0f2942"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.washArea}
                </text>
                <rect
                  x="24"
                  y="94"
                  width="128"
                  height="50"
                  rx="6"
                  fill="#fffbeb"
                  stroke="#d97706"
                  strokeWidth="1.5"
                />
                <text
                  x="88"
                  y="122"
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.hygieneZone}
                </text>
                <rect
                  x="168"
                  y="94"
                  width="128"
                  height="50"
                  rx="6"
                  fill="#f1f5f9"
                  stroke="#64748b"
                  strokeWidth="1.5"
                />
                <text
                  x="232"
                  y="122"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.reception}
                </text>
                <text
                  x="160"
                  y="174"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {nodeLabels[0]}
                </text>
              </svg>
            ) : theme === "mehndi" ? (
              <svg
                viewBox="0 0 320 185"
                className="w-full h-44"
                role="img"
                aria-label={`${lessonTitle} mehndi layout`}
              >
                <rect width="320" height="185" rx="10" fill="#fefcf7" />
                <path
                  d="M78 148 L78 86 Q78 60 88 54 L94 26 Q98 20 103 26 L104 58 L111 18 Q115 12 120 18 L121 56 L130 22 Q135 16 140 22 L139 62 L149 36 Q154 31 158 37 L151 78 Q166 72 170 79 Q172 86 154 99 L148 148 Z"
                  fill="#fde8d7"
                  stroke="#92400e"
                  strokeWidth="2"
                />
                <circle
                  cx="116"
                  cy="94"
                  r="17"
                  fill="none"
                  stroke="#9f1239"
                  strokeWidth="2"
                />
                <circle
                  cx="116"
                  cy="94"
                  r="9"
                  fill="#be123c"
                  opacity="0.25"
                  stroke="#9f1239"
                  strokeWidth="1.5"
                />
                <circle cx="116" cy="94" r="3" fill="#9f1239" />
                <rect
                  x="82"
                  y="128"
                  width="62"
                  height="12"
                  rx="3"
                  fill="#be123c"
                  opacity="0.2"
                  stroke="#9f1239"
                  strokeWidth="1.5"
                />

                <rect
                  x="184"
                  y="24"
                  width="122"
                  height="24"
                  rx="6"
                  fill="#fff1f2"
                  stroke="#be123c"
                  strokeWidth="1"
                />
                <text
                  x="245"
                  y="39"
                  textAnchor="middle"
                  fill="#9f1239"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.fingers}
                </text>
                <rect
                  x="184"
                  y="66"
                  width="122"
                  height="24"
                  rx="6"
                  fill="#ecfdf5"
                  stroke="#059669"
                  strokeWidth="1"
                />
                <text
                  x="245"
                  y="81"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.centerMandala}
                </text>
                <rect
                  x="184"
                  y="108"
                  width="122"
                  height="24"
                  rx="6"
                  fill="#fffbeb"
                  stroke="#d97706"
                  strokeWidth="1"
                />
                <text
                  x="245"
                  y="123"
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.wristBorder}
                </text>
                <rect x="184" y="148" width="122" height="24" rx="6" fill="#0f2942" />
                <text
                  x="245"
                  y="163"
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.coneAngle}
                </text>
              </svg>
            ) : theme === "stitching" ? (
              <svg
                viewBox="0 0 320 185"
                className="w-full h-44"
                role="img"
                aria-label={`${lessonTitle} pattern diagram`}
              >
                <rect width="320" height="185" rx="10" fill="#f8fafc" />
                <path
                  d="M72 28 L104 28 Q118 42 132 28 L164 28 L174 62 Q158 72 158 92 L166 154 L70 154 L78 92 Q78 72 62 62 Z"
                  fill="#ecfdf5"
                  stroke="#0f2942"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                />
                <line
                  x1="72"
                  y1="22"
                  x2="164"
                  y2="22"
                  stroke="#059669"
                  strokeWidth="2"
                />
                <line
                  x1="78"
                  y1="84"
                  x2="158"
                  y2="84"
                  stroke="#d97706"
                  strokeWidth="2"
                />
                <line
                  x1="48"
                  y1="28"
                  x2="48"
                  y2="154"
                  stroke="#0f2942"
                  strokeWidth="2"
                />

                <rect
                  x="190"
                  y="24"
                  width="116"
                  height="26"
                  rx="6"
                  fill="#ecfdf5"
                  stroke="#059669"
                />
                <text
                  x="248"
                  y="40"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.shoulderLine}
                </text>
                <rect
                  x="190"
                  y="72"
                  width="116"
                  height="26"
                  rx="6"
                  fill="#fffbeb"
                  stroke="#d97706"
                />
                <text
                  x="248"
                  y="88"
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.chestLine}
                </text>
                <rect
                  x="190"
                  y="120"
                  width="116"
                  height="26"
                  rx="6"
                  fill="#eff6ff"
                  stroke="#0f2942"
                />
                <text
                  x="248"
                  y="136"
                  textAnchor="middle"
                  fill="#0f2942"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.lengthLine}
                </text>
              </svg>
            ) : theme === "cooking" ? (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} kitchen workflow`}
              >
                <rect width="320" height="180" rx="10" fill="#fffaf5" />
                <rect x="18" y="48" width="80" height="50" rx="8" fill="#059669" />
                <text
                  x="58"
                  y="77"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.prep}
                </text>
                <line
                  x1="98"
                  y1="73"
                  x2="118"
                  y2="73"
                  stroke="#d97706"
                  strokeWidth="2.5"
                />
                <polygon points="120,73 112,68 112,78" fill="#d97706" />
                <rect x="120" y="48" width="80" height="50" rx="8" fill="#d97706" />
                <text
                  x="160"
                  y="77"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.cook}
                </text>
                <line
                  x1="200"
                  y1="73"
                  x2="220"
                  y2="73"
                  stroke="#0f2942"
                  strokeWidth="2.5"
                />
                <polygon points="222,73 214,68 214,78" fill="#0f2942" />
                <rect x="222" y="48" width="80" height="50" rx="8" fill="#0f2942" />
                <text
                  x="262"
                  y="77"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.serve}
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
            ) : theme === "chemistry" ? (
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
                <circle cx="160" cy="90" r="22" fill="#0f2942" />
                <text
                  x="160"
                  y="94"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9"
                  fontWeight="700"
                >
                  {labels.nucleus}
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
                  fontSize="9"
                  fontWeight="700"
                >
                  {labels.core}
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
                <rect x="118" y="74" width="80" height="50" rx="8" fill="#0f2942" />
                <text
                  x="158"
                  y="103"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {labels.system}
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
                  {labels.forceIn}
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
                  {labels.resultOut}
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
            ) : theme === "coding" ? (
              <svg
                viewBox="0 0 320 180"
                className="w-full h-40"
                role="img"
                aria-label={`${lessonTitle} code flow`}
              >
                <rect width="320" height="180" rx="10" fill="#0f172a" />
                <rect
                  x="18"
                  y="54"
                  width="76"
                  height="46"
                  rx="8"
                  fill="#1e293b"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />
                <text
                  x="56"
                  y="81"
                  textAnchor="middle"
                  fill="#e0f2fe"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.inputCode}
                </text>
                <line
                  x1="94"
                  y1="77"
                  x2="118"
                  y2="77"
                  stroke="#34d399"
                  strokeWidth="2.5"
                />
                <polygon points="122,77 114,72 114,82" fill="#34d399" />
                <rect
                  x="122"
                  y="54"
                  width="76"
                  height="46"
                  rx="8"
                  fill="#065f46"
                  stroke="#34d399"
                  strokeWidth="1.5"
                />
                <text
                  x="160"
                  y="81"
                  textAnchor="middle"
                  fill="#ecfdf5"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.processCode}
                </text>
                <line
                  x1="198"
                  y1="77"
                  x2="222"
                  y2="77"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                />
                <polygon points="226,77 218,72 218,82" fill="#fbbf24" />
                <rect
                  x="226"
                  y="54"
                  width="76"
                  height="46"
                  rx="8"
                  fill="#1e293b"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                />
                <text
                  x="264"
                  y="81"
                  textAnchor="middle"
                  fill="#fef3c7"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {labels.outputCode}
                </text>
                <text
                  x="160"
                  y="148"
                  textAnchor="middle"
                  fill="#94a3b8"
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
                <rect x="20" y="54" width="76" height="46" rx="8" fill="#0f2942" />
                <text
                  x="58"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.learn}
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
                <rect x="122" y="54" width="76" height="46" rx="8" fill="#059669" />
                <text
                  x="160"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.apply}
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
                <rect x="224" y="54" width="76" height="46" rx="8" fill="#d97706" />
                <text
                  x="262"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {labels.master}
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

        {/* Card 2: Localized Concept Mind-Map SVG */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2942]">
              <Layers className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>{copy.conceptMapLabel}</span>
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
              viewBox="0 0 320 185"
              className="w-full h-44"
              role="img"
              aria-label={`${lessonTitle} concept map`}
            >
              <rect width="320" height="185" rx="10" fill="#f8fafc" />
              <line
                x1="160"
                y1="92"
                x2="74"
                y2="42"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="92"
                x2="246"
                y2="42"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="92"
                x2="74"
                y2="142"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <line
                x1="160"
                y1="92"
                x2="246"
                y2="142"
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
                y="124"
                width="120"
                height="36"
                rx="8"
                fill="#eff6ff"
                stroke="#0f2942"
                strokeWidth="1.5"
              />
              <text
                x="74"
                y="145"
                textAnchor="middle"
                fill="#0f2942"
                fontSize="8.5"
                fontWeight="700"
              >
                {shortLabel(nodeLabels[2], 20)}
              </text>

              <rect
                x="186"
                y="124"
                width="120"
                height="36"
                rx="8"
                fill="#fffbeb"
                stroke="#d97706"
                strokeWidth="1.5"
              />
              <text
                x="246"
                y="145"
                textAnchor="middle"
                fill="#92400e"
                fontSize="8.5"
                fontWeight="700"
              >
                {shortLabel(nodeLabels[3], 20)}
              </text>

              <rect x="104" y="72" width="112" height="40" rx="10" fill="#0f2942" />
              <text
                x="160"
                y="95"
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
          {blackboardSlides.slice(0, 3).map((slide, idx) => {
            const slideVisual = resolveStepVisualAsset(
              `${slide.title} ${slide.boardLines.join(" ")}`,
              lessonTitle,
              subjectTag,
              categoryId,
              idx
            );
            const liveStepUrl =
              stepImagesById?.[`step-${idx}`]?.url ?? livePhotos[idx]?.url;
            return (
              <button
                key={`${slide.stepNumber}-${idx}`}
                type="button"
                onClick={() =>
                  handleHearConcept(
                    `${slide.title}. ${slide.narration || slide.boardLines.join(". ")}`
                  )
                }
                className="text-start rounded-xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 overflow-hidden flex flex-col transition-colors"
              >
                <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden border-b border-emerald-200/80">
                  <SafeTopicImage
                    src={liveStepUrl || slideVisual.src}
                    fallbackSrc={slideVisual.fallbackSrc}
                    alt={`${slide.title} — ${lessonTitle}`}
                    fallbackLabel={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3.5 space-y-1.5 flex-1 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#0f2942] tabular-nums">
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
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Lightweight Zoom Modal for Topic Gallery Images */}
      {zoomedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedItem.caption}
          onClick={() => setZoomedItem(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
              <p className="text-sm font-bold text-[#0f2942] truncate">
                {zoomedItem.caption}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleHearConcept(zoomedItem.speechText)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.listenAudioBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomedItem(null)}
                  aria-label={copy.closePreviewImageBtn}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.closePreviewImageBtn}</span>
                </button>
              </div>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[70vh]">
              <img
                src={
                  failedUrls[zoomedItem.src]
                    ? zoomedItem.fallbackSrc
                    : zoomedItem.src
                }
                alt={zoomedItem.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => handleImageError(zoomedItem, zoomedItem.src)}
                className="w-full max-h-[70vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
