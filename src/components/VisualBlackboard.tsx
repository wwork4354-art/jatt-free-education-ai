import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from "lucide-react";
import { BlackboardSlide, Language } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import {
  BilingualSpeechSegment,
  speakBilingualSegments,
  speakText,
  stopSpeaking,
} from "../utils/speech";

interface VisualBlackboardProps {
  language: Language;
  slides: BlackboardSlide[];
  topicTitle: string;
  speechCodeOverride?: string;
  fallbackSpeechCodeOverride?: string;
  onClose?: () => void;
}

function LightweightDiagramSvg({
  nodes,
  isRtl,
}: {
  nodes: string[];
  isRtl: boolean;
}) {
  const safeNodes = nodes.slice(0, 3);
  if (safeNodes.length === 0) return null;

  return (
    <div className="w-full py-2 overflow-x-auto">
      <svg
        viewBox="0 0 600 110"
        className="w-full max-w-[560px] mx-auto h-auto"
        role="img"
        aria-label={safeNodes.join(" -> ")}
      >
        {safeNodes.map((label, idx) => {
          const count = safeNodes.length;
          const boxW = count === 2 ? 220 : 164;
          const gap = count === 2 ? 80 : 32;
          const totalW = count * boxW + (count - 1) * gap;
          const startX = (600 - totalW) / 2;
          const x = startX + idx * (boxW + gap);
          const nextX = x + boxW;

          return (
            <g key={idx}>
              <rect
                x={x}
                y={20}
                width={boxW}
                height={64}
                rx={10}
                fill="#11382d"
                stroke="#34d399"
                strokeWidth={2}
              />
              <text
                x={x + boxW / 2}
                y={56}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="13"
                fontWeight="600"
              >
                {label.length > 20 ? `${label.slice(0, 18)}…` : label}
              </text>
              {idx < count - 1 && (
                <g>
                  <line
                    x1={isRtl ? nextX + gap - 4 : nextX + 4}
                    y1={52}
                    x2={isRtl ? nextX + 4 : nextX + gap - 4}
                    y2={52}
                    stroke="#fcd34d"
                    strokeWidth={2.5}
                  />
                  <polygon
                    points={
                      isRtl
                        ? `${nextX + 4},52 ${nextX + 12},46 ${nextX + 12},58`
                        : `${nextX + gap - 4},52 ${nextX + gap - 12},46 ${
                            nextX + gap - 12
                          },58`
                    }
                    fill="#fcd34d"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function VisualBlackboard({
  language,
  slides,
  topicTitle,
  speechCodeOverride,
  fallbackSpeechCodeOverride,
  onClose,
}: VisualBlackboardProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);
  const isBilingual = language !== "en";
  const speechCode = speechCodeOverride ?? langMeta.speechCode;
  const fallbackSpeechCode =
    fallbackSpeechCodeOverride ?? langMeta.fallbackSpeechCode;

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedExerciseOpt, setSelectedExerciseOpt] = useState<number | null>(
    null
  );
  const timerRef = useRef<number | null>(null);

  const safeSlides = slides.length > 0 ? slides : [];
  const currentSlide = safeSlides[stepIdx] ?? safeSlides[0];
  const slidesSignature = safeSlides
    .map((s) => `${s.stepNumber}:${s.title}:${s.narration.slice(0, 24)}`)
    .join("|");

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const clearAutoTimer = () => {
    if (timerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
    setSelectedExerciseOpt(null);
    clearAutoTimer();
    stopSpeaking();
  }, [slidesSignature]);

  useEffect(() => {
    setSelectedExerciseOpt(null);
  }, [stepIdx]);

  useEffect(() => {
    return () => {
      clearAutoTimer();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    clearAutoTimer();
    stopSpeaking();

    if (!isPlaying || !currentSlide || typeof window === "undefined") return;

    const advanceOrStop = () => {
      if (stepIdx < safeSlides.length - 1) {
        setStepIdx((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    };

    if (voiceEnabled) {
      let spoken = false;
      if (isBilingual && currentSlide.englishLine) {
        const segments: BilingualSpeechSegment[] = [
          {
            text: currentSlide.englishLine,
            speechCode: "en-US",
          },
          {
            text: currentSlide.narration,
            speechCode,
            fallbackSpeechCode,
          },
        ];
        spoken = speakBilingualSegments(
          segments,
          () => {
            if (typeof window !== "undefined") {
              timerRef.current = window.setTimeout(advanceOrStop, 650);
            }
          },
          0.95
        );
      } else {
        spoken = speakText(
          currentSlide.narration,
          speechCode,
          () => {
            if (typeof window !== "undefined") {
              timerRef.current = window.setTimeout(advanceOrStop, 650);
            }
          },
          0.95,
          fallbackSpeechCode
        );
      }
      if (!spoken) {
        timerRef.current = window.setTimeout(advanceOrStop, 4500);
      }
    } else {
      timerRef.current = window.setTimeout(advanceOrStop, 4200);
    }

    return () => {
      clearAutoTimer();
      stopSpeaking();
    };
  }, [
    isPlaying,
    stepIdx,
    voiceEnabled,
    currentSlide,
    safeSlides.length,
    isBilingual,
    speechCode,
    fallbackSpeechCode,
  ]);

  if (!currentSlide) return null;

  const handlePlayPause = () => {
    if (isPlaying) {
      clearAutoTimer();
      stopSpeaking();
      setIsPlaying(false);
    } else {
      if (stepIdx >= safeSlides.length - 1) {
        setStepIdx(0);
      }
      setIsPlaying(true);
    }
  };

  const handleSelectStep = (idx: number) => {
    clearAutoTimer();
    stopSpeaking();
    setStepIdx(idx);
  };

  const handleReplay = () => {
    clearAutoTimer();
    stopSpeaking();
    setStepIdx(0);
    setIsPlaying(true);
  };

  const handleToggleVoice = () => {
    if (voiceEnabled) {
      stopSpeaking();
    }
    setVoiceEnabled((prev) => !prev);
  };

  const exercise = currentSlide.practicePrompt;
  const isExerciseCorrect =
    exercise && selectedExerciseOpt !== null
      ? selectedExerciseOpt === exercise.correctIndex
      : false;

  return (
    <section
      aria-label={copy.practicalBoardTitle}
      className="rounded-2xl bg-[#0d261f] text-slate-100 border-4 border-[#1b4337] overflow-hidden"
    >
      {/* Chalkboard Top Header */}
      <div className="px-4 py-3 bg-[#091c17] border-b border-[#1b4337] flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-emerald-300">
            {copy.practicalBoardTitle} · {copy.stepLabel}{" "}
            <span className="tabular-nums">
              {stepIdx + 1}/{safeSlides.length}
            </span>
          </p>
          <h3 className="text-sm sm:text-base font-bold text-white truncate">
            {topicTitle}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleVoice}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg bg-[#13362c] hover:bg-[#1a493b] text-xs font-semibold text-emerald-200 transition-colors"
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.voiceOnLabel}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.voiceOffLabel}</span>
              </>
            )}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={() => {
                clearAutoTimer();
                stopSpeaking();
                setIsPlaying(false);
                onClose();
              }}
              aria-label={copy.closeBoardBtn}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#13362c] hover:bg-[#1a493b] text-slate-200"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Step Progress Dots/Bars */}
      <div
        role="tablist"
        aria-label="Blackboard steps"
        className="px-4 pt-3 flex items-center gap-1.5"
      >
        {safeSlides.map((s, idx) => {
          const active = idx === stepIdx;
          const done = idx < stepIdx;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${copy.stepLabel} ${idx + 1}: ${s.title}`}
              onClick={() => handleSelectStep(idx)}
              className={`h-2.5 flex-1 rounded-full transition-colors ${
                active
                  ? "bg-amber-300"
                  : done
                    ? "bg-emerald-500"
                    : "bg-[#1b4337] hover:bg-[#275e4e]"
              }`}
            />
          );
        })}
      </div>

      {/* Main Chalkboard Canvas */}
      <div
        key={stepIdx}
        className="p-4 sm:p-6 min-h-[240px] flex flex-col justify-between gap-4 transition-opacity duration-200"
      >
        <div className="space-y-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
              0{stepIdx + 1}.
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-amber-200 leading-snug">
              {currentSlide.title}
            </h4>
          </div>

          {isBilingual && currentSlide.englishLine && (
            <div
              dir="ltr"
              className="rounded-xl bg-[#091c17] border border-emerald-400/35 px-3.5 py-2.5 space-y-1 text-left"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {copy.bilingualOriginalEnglishLabel}
              </span>
              <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
                {currentSlide.englishLine}
              </p>
            </div>
          )}

          {currentSlide.visualType === "diagram" &&
            currentSlide.diagramNodes &&
            currentSlide.diagramNodes.length > 0 && (
              <LightweightDiagramSvg
                nodes={currentSlide.diagramNodes}
                isRtl={isRtl}
              />
            )}

          {currentSlide.visualType === "code" ? (
            <pre
              dir="ltr"
              className="rounded-xl bg-[#071612] border border-[#1f4d3f] p-3.5 text-xs sm:text-sm font-mono text-emerald-200 overflow-x-auto leading-relaxed"
            >
              {currentSlide.boardLines.join("\n")}
            </pre>
          ) : currentSlide.visualType === "formula" ? (
            <div className="rounded-xl bg-[#0a201a] border border-amber-300/40 p-4 space-y-2 text-center">
              {currentSlide.boardLines.map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "font-mono text-base sm:text-lg font-bold text-amber-200"
                      : "text-sm sm:text-base text-slate-100"
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          ) : (
            <ul className="space-y-2.5">
              {currentSlide.boardLines.map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm sm:text-base text-slate-50 leading-relaxed"
                >
                  <span className="text-emerald-300 font-mono font-bold mt-0.5">
                    •
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}

          {exercise && exercise.options.length > 0 && (
            <div className="rounded-xl bg-[#0a221c] border border-amber-300/40 p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.boardQuickCheckLabel}</span>
                </span>
                <span className="text-[11px] text-emerald-200">
                  {copy.boardTryExerciseHint}
                </span>
              </div>

              <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                {exercise.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {exercise.options.map((opt, oIdx) => {
                  const isSelected = selectedExerciseOpt === oIdx;
                  const isRight = oIdx === exercise.correctIndex;
                  const answered = selectedExerciseOpt !== null;

                  let btnClass =
                    "bg-[#11332a] border-[#225849] text-slate-100 hover:border-amber-300";
                  if (answered) {
                    if (isRight) {
                      btnClass =
                        "bg-emerald-700 border-emerald-400 text-white font-semibold";
                    } else if (isSelected && !isRight) {
                      btnClass = "bg-rose-800 border-rose-400 text-white";
                    } else {
                      btnClass =
                        "bg-[#0d2720] border-[#1b4337] text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => {
                        clearAutoTimer();
                        setIsPlaying(false);
                        setSelectedExerciseOpt(oIdx);
                      }}
                      className={`min-h-[42px] px-3 py-2 rounded-lg border text-start text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${btnClass}`}
                    >
                      <span>{opt}</span>
                      {answered && isRight && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-200 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {answered && isSelected && !isRight && (
                        <XCircle
                          className="w-4 h-4 text-rose-200 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedExerciseOpt !== null && (
                <div
                  className={`rounded-lg px-3 py-2 text-xs sm:text-sm leading-relaxed ${
                    isExerciseCorrect
                      ? "bg-emerald-900/70 border border-emerald-400/50 text-emerald-100"
                      : "bg-amber-950/80 border border-amber-400/40 text-amber-100"
                  }`}
                >
                  <p className="font-bold">
                    {isExerciseCorrect
                      ? copy.boardCorrectMsg
                      : copy.boardTryAgainMsg}
                  </p>
                  {exercise.explanation && (
                    <p className="mt-0.5 opacity-95">{exercise.explanation}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Spoken Teacher Subtitles Bar */}
        <div className="rounded-xl bg-[#091c17] border border-[#1b4337] px-3.5 py-2.5 text-xs sm:text-sm text-emerald-100 leading-relaxed">
          {currentSlide.narration}
        </div>
      </div>

      {/* Transport Controls */}
      <div className="px-4 py-3 bg-[#091c17] border-t border-[#1b4337] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePlayPause}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>{copy.pauseBoardBtn}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{copy.playBoardBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-[#13362c] hover:bg-[#1a493b] text-slate-100 font-semibold text-xs sm:text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.replayBoardBtn}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => handleSelectStep(Math.max(0, stepIdx - 1))}
            className="inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#13362c] hover:bg-[#1a493b] disabled:opacity-40 text-slate-100 font-semibold text-xs sm:text-sm transition-colors"
          >
            <PrevIcon className="w-4 h-4" aria-hidden="true" />
            <span>{copy.prevStepBtn}</span>
          </button>

          <button
            type="button"
            disabled={stepIdx >= safeSlides.length - 1}
            onClick={() =>
              handleSelectStep(Math.min(safeSlides.length - 1, stepIdx + 1))
            }
            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-[#0f2942] font-bold text-xs sm:text-sm transition-colors"
          >
            <span>{copy.nextStepBtn}</span>
            <NextIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
