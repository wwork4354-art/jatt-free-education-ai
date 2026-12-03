import { useState } from "react";
import {
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  Languages,
  Lightbulb,
  Loader2,
  Sparkles,
} from "lucide-react";
import { CategoryId, Language, TextbookChapter } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import {
  resolveStepVisualAsset,
  StepVisualResult,
} from "../utils/topicImages";
import { SafeTopicImage } from "./SafeTopicImage";

interface LessonTextbookSectionProps {
  language: Language;
  chapter: TextbookChapter;
  subjectTag?: string;
  categoryId?: CategoryId;
  stepImagesById?: Record<string, StepVisualResult | null>;
  isGenerating: boolean;
  isSavedOffline: boolean;
  onToggleSaveOffline: () => void;
}

const FONT_SIZE_CLASSES = [
  "text-sm leading-relaxed",
  "text-base leading-relaxed",
  "text-lg leading-relaxed",
  "text-xl leading-relaxed",
] as const;

export function LessonTextbookSection({
  language,
  chapter,
  subjectTag = "",
  categoryId = "school",
  stepImagesById,
  isGenerating,
  isSavedOffline,
  onToggleSaveOffline,
}: LessonTextbookSectionProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);
  const isBilingual = language !== "en";
  const [fontScaleIdx, setFontScaleIdx] = useState(1);
  const [revealedAnswers, setRevealedAnswers] = useState<
    Record<number, boolean>
  >({});

  const bodyFontClass = FONT_SIZE_CLASSES[fontScaleIdx] ?? FONT_SIZE_CLASSES[1];

  const toggleAnswer = (idx: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      aria-labelledby="textbook-chapter-heading"
      className="rounded-2xl bg-[#fffdf8] border border-amber-200/80 shadow-xs p-5 sm:p-7 space-y-6"
    >
      {/* Top Toolbar: Chapter Header + Mode Badge + Font Size Controls + Save Chapter Offline */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-amber-200/70">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 text-emerald-800">
              <BookOpenCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wide">
                {copy.textbookChapterHeading}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[11px] font-bold">
              <Languages className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>
                {isBilingual
                  ? copy.bilingualModeBadge
                  : copy.englishOnlyModeBadge}
              </span>
            </span>
          </div>
          <h2
            id="textbook-chapter-heading"
            className="text-xl sm:text-2xl font-bold text-[#0f2942] leading-snug"
          >
            {chapter.chapterTitle}
          </h2>
          {chapter.authorOrSource && (
            <p className="text-xs sm:text-sm font-semibold text-amber-900/90">
              {chapter.authorOrSource}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isGenerating && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{copy.textbookGeneratingMsg}</span>
            </span>
          )}

          {/* Font Size Controls */}
          <div
            role="group"
            aria-label={copy.fontSizeLabel}
            className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5"
          >
            <button
              type="button"
              disabled={fontScaleIdx <= 0}
              onClick={() => setFontScaleIdx((i) => Math.max(0, i - 1))}
              className="min-h-[36px] px-2.5 rounded-lg text-xs font-bold text-[#0f2942] hover:bg-slate-100 disabled:opacity-40"
            >
              A-
            </button>
            <span className="px-1.5 text-[11px] font-medium text-slate-500">
              {copy.fontSizeLabel}
            </span>
            <button
              type="button"
              disabled={fontScaleIdx >= FONT_SIZE_CLASSES.length - 1}
              onClick={() =>
                setFontScaleIdx((i) =>
                  Math.min(FONT_SIZE_CLASSES.length - 1, i + 1)
                )
              }
              className="min-h-[36px] px-2.5 rounded-lg text-xs font-bold text-[#0f2942] hover:bg-slate-100 disabled:opacity-40"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleSaveOffline}
            className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              isSavedOffline
                ? "bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {isSavedOffline ? (
              <>
                <BookmarkCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.savedChapterOfflineBtn}</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.saveChapterOfflineBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Learning Objectives Box */}
      {chapter.learningObjectives.length > 0 && (
        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-2">
          <p className="text-xs font-bold text-emerald-900">
            {copy.textbookObjectivesLabel}
          </p>
          <ul className="space-y-1.5">
            {chapter.learningObjectives.map((obj, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-2.5 text-emerald-950 ${bodyFontClass}`}
              >
                <span className="font-bold text-emerald-700 shrink-0 tabular-nums">
                  {idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Detailed Concept Explanation Sections (Teacher-Style Bilingual vs Pure English) */}
      <div className="space-y-6">
        {chapter.sections.map((section, idx) => {
          const sectionVisual = resolveStepVisualAsset(
            `${section.heading} ${section.body}`,
            chapter.chapterTitle,
            subjectTag,
            categoryId,
            idx
          );
          return (
            <article key={idx} className="space-y-3">
              <h3 className="text-lg sm:text-xl font-bold text-[#0f2942] border-s-4 border-emerald-600 ps-3">
                {section.heading}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-4 items-start">
                <div className="space-y-3 min-w-0">
                  {isBilingual && section.englishText && (
                    <div
                      dir="ltr"
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 space-y-1 text-left"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {copy.bilingualOriginalEnglishLabel}
                      </p>
                      <p
                        className={`text-slate-900 whitespace-pre-line font-medium ${bodyFontClass}`}
                      >
                        {section.englishText}
                      </p>
                    </div>
                  )}

                  <div className="space-y-1">
                    {isBilingual && section.englishText && (
                      <p className="text-[11px] font-bold text-emerald-700">
                        {copy.bilingualTeacherExplainLabel}
                      </p>
                    )}
                    <p
                      className={`text-slate-800 whitespace-pre-line ${bodyFontClass}`}
                    >
                      {section.body}
                    </p>
                  </div>

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-1.5 pt-1 ps-2">
                      {section.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className={`flex items-start gap-2.5 text-slate-800 ${bodyFontClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 rounded-full bg-emerald-600 shrink-0 mt-2.5"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-amber-200/80 bg-white shadow-xs">
                  <SafeTopicImage
                    src={
                      stepImagesById?.[`section-${idx}`]?.url ||
                      stepImagesById?.[`step-${idx}`]?.url ||
                      sectionVisual.src
                    }
                    fallbackSrc={sectionVisual.fallbackSrc}
                    alt={`${section.heading} — ${chapter.chapterTitle}`}
                    fallbackLabel={section.heading}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Key Textbook Paragraphs — English & Selected Language Translation */}
      {isBilingual &&
        chapter.translationPassages &&
        chapter.translationPassages.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-amber-200/70">
            <div className="inline-flex items-center gap-2 text-[#0f2942]">
              <FileText className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold">
                {copy.textbookTranslationPassagesLabel}
              </h3>
            </div>
            <div className="space-y-3">
              {chapter.translationPassages.map((passage, pIdx) => (
                <div
                  key={pIdx}
                  className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5"
                >
                  <div dir="ltr" className="text-left space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {copy.bilingualOriginalEnglishLabel}
                    </span>
                    <p
                      className={`text-slate-900 font-medium ${bodyFontClass}`}
                    >
                      {passage.english}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-700">
                      {copy.bilingualTeacherExplainLabel}
                    </span>
                    <p className={`text-slate-800 ${bodyFontClass}`}>
                      {passage.translation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Real-Life Examples / Solved Steps */}
      {chapter.realLifeExamplesBody && (() => {
        const exampleVisual = resolveStepVisualAsset(
          `${chapter.realLifeExamplesTitle} ${chapter.realLifeExamplesBody}`,
          chapter.chapterTitle,
          subjectTag,
          categoryId,
          1
        );
        return (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-4 items-start">
            <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-slate-200 bg-white">
              <SafeTopicImage
                src={stepImagesById?.practical?.url || exampleVisual.src}
                fallbackSrc={exampleVisual.fallbackSrc}
                alt={`${chapter.realLifeExamplesTitle} — ${chapter.chapterTitle}`}
                fallbackLabel={chapter.realLifeExamplesTitle}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-2 text-[#0f2942]">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-bold">
                  {copy.textbookExamplesLabel}: {chapter.realLifeExamplesTitle}
                </h3>
              </div>
              <p
                className={`text-slate-800 whitespace-pre-line font-medium ${bodyFontClass}`}
              >
                {chapter.realLifeExamplesBody}
              </p>
            </div>
          </div>
        );
      })()}

      {/* Board-Pattern Short Questions & Answers */}
      {chapter.shortQuestions && chapter.shortQuestions.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-amber-200/70">
          <div className="inline-flex items-center gap-2 text-[#0f2942]">
            <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <h3 className="text-base font-bold">
              {copy.textbookShortQuestionsLabel}
            </h3>
          </div>
          <div className="space-y-3">
            {chapter.shortQuestions.map((sq, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white border border-slate-200 p-4 space-y-2"
              >
                {isBilingual && sq.questionEnglish && (
                  <p
                    dir="ltr"
                    className={`font-bold text-[#0f2942] text-left ${bodyFontClass}`}
                  >
                    <span className="tabular-nums me-1.5">Q{idx + 1}.</span>
                    {sq.questionEnglish}
                  </p>
                )}
                {(!isBilingual ||
                  !sq.questionEnglish ||
                  sq.question !== sq.questionEnglish) && (
                  <p className={`font-semibold text-[#0f2942] ${bodyFontClass}`}>
                    {!sq.questionEnglish && (
                      <span className="tabular-nums me-1.5">Q{idx + 1}.</span>
                    )}
                    {sq.question}
                  </p>
                )}

                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/80 p-3 space-y-1.5">
                  {isBilingual && sq.answerEnglish && (
                    <p
                      dir="ltr"
                      className="text-xs sm:text-sm text-slate-800 font-medium text-left leading-relaxed"
                    >
                      {sq.answerEnglish}
                    </p>
                  )}
                  <p className={`text-emerald-950 ${bodyFontClass}`}>
                    {sq.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Important Synonyms & Vocabulary */}
      {chapter.synonymsAndVocab && chapter.synonymsAndVocab.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-amber-200/70">
          <h3 className="text-base font-bold text-[#0f2942]">
            {copy.textbookSynonymsLabel}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chapter.synonymsAndVocab.map((sv, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-1"
              >
                <span
                  dir="ltr"
                  className="text-sm font-bold text-[#0f2942] text-left"
                >
                  {sv.word}
                </span>
                {sv.englishMeaning && (
                  <span
                    dir="ltr"
                    className="text-xs text-slate-600 text-left"
                  >
                    {sv.englishMeaning}
                  </span>
                )}
                {isBilingual && sv.targetTranslation && (
                  <span className="text-xs sm:text-sm font-semibold text-emerald-800">
                    {sv.targetTranslation}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Formulas & Important Definitions */}
      {chapter.keyFormulasAndDefinitions.length > 0 && (
        <div className="rounded-xl bg-[#0f2942] text-white p-4 sm:p-5 space-y-3">
          <div className="inline-flex items-center gap-2 text-amber-200">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h3 className="text-sm sm:text-base font-bold">
              {copy.textbookFormulasLabel}
            </h3>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {chapter.keyFormulasAndDefinitions.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-white/10 border border-white/15 p-3 space-y-1"
              >
                <dt className="text-xs sm:text-sm font-bold text-emerald-300">
                  {item.term}
                </dt>
                <dd className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Moral & Central Theme */}
      {chapter.moralOrTheme && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 sm:p-5 space-y-1.5">
          <div className="inline-flex items-center gap-2 text-emerald-900">
            <Award className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <h3 className="text-xs sm:text-sm font-bold">
              {copy.textbookMoralThemeLabel}
            </h3>
          </div>
          <p className={`text-emerald-950 ${bodyFontClass}`}>
            {chapter.moralOrTheme}
          </p>
        </div>
      )}

      {/* Quick Revision Summary */}
      {chapter.revisionSummary && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 sm:p-5 space-y-1.5">
          <h3 className="text-xs sm:text-sm font-bold text-amber-950">
            {copy.textbookSummaryLabel}
          </h3>
          <p className={`text-amber-950 ${bodyFontClass}`}>
            {chapter.revisionSummary}
          </p>
        </div>
      )}

      {/* Practice Questions with Show/Hide Answer Hints */}
      {chapter.practiceQuestions.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-amber-200/70">
          <div className="inline-flex items-center gap-2 text-[#0f2942]">
            <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <h3 className="text-base font-bold">{copy.textbookPracticeLabel}</h3>
          </div>
          <div className="space-y-3">
            {chapter.practiceQuestions.map((pq, idx) => {
              const isShown = Boolean(revealedAnswers[idx]);
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5"
                >
                  <p className={`font-semibold text-[#0f2942] ${bodyFontClass}`}>
                    <span className="tabular-nums me-1.5">{idx + 1}.</span>
                    {pq.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleAnswer(idx)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-xs font-semibold text-[#0f2942]"
                  >
                    {isShown ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.textbookHideAnswerBtn}</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.textbookShowAnswerBtn}</span>
                      </>
                    )}
                  </button>
                  {isShown && (
                    <p className="text-xs sm:text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-3 leading-relaxed">
                      {pq.answerHint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
