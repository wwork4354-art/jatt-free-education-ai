import {
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Loader2,
  Scissors,
  Sparkles,
} from "lucide-react";
import { Language } from "../types/education";
import {
  GIRLS_VOCATIONAL_SKILLS,
  GirlsVocationalSkillCard,
} from "../data/girlsVocational";
import { getWorldLanguage } from "../data/languages";
import { getUiCopy } from "../data/translations";
import { getText } from "../utils/localize";

interface GirlsVocationalSectionProps {
  language: Language;
  loadingSkillId: string | null;
  onOpenSkill: (skill: GirlsVocationalSkillCard) => Promise<void>;
}

function SkillIcon({
  id,
  accentColor,
}: {
  id: GirlsVocationalSkillCard["id"];
  accentColor: GirlsVocationalSkillCard["accentColor"];
}) {
  const boxStyle =
    accentColor === "emerald"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-slate-100 text-[#0f2942] border-slate-200";

  const icon =
    id === "mehndi" ? (
      <Flower2 className="w-5 h-5" aria-hidden="true" />
    ) : id === "parlor" ? (
      <Sparkles className="w-5 h-5" aria-hidden="true" />
    ) : id === "stitching" ? (
      <Scissors className="w-5 h-5" aria-hidden="true" />
    ) : (
      <ChefHat className="w-5 h-5" aria-hidden="true" />
    );

  return (
    <span
      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${boxStyle}`}
    >
      {icon}
    </span>
  );
}

export function GirlsVocationalSection({
  language,
  loadingSkillId,
  onOpenSkill,
}: GirlsVocationalSectionProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section
      aria-labelledby="girls-vocational-heading"
      className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4"
    >
      <div className="space-y-1 border-b border-slate-100 pb-3">
        <h2
          id="girls-vocational-heading"
          className="text-lg sm:text-xl font-bold text-[#0f2942]"
        >
          {copy.girlsVocationalHeading}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {copy.girlsVocationalSubheading}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {GIRLS_VOCATIONAL_SKILLS.map((skill) => {
          const isLoading = loadingSkillId === skill.id;
          const isBusy = loadingSkillId !== null;
          const lessonCount = skill.fallbackCourse.lessons.length;

          return (
            <button
              key={skill.id}
              type="button"
              disabled={isBusy}
              onClick={() => void onOpenSkill(skill)}
              className="text-start rounded-xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-emerald-600 p-4 min-h-[104px] flex items-start justify-between gap-3 transition-colors disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <div className="flex items-start gap-3 min-w-0">
                <SkillIcon id={skill.id} accentColor={skill.accentColor} />
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-[#0f2942] leading-snug">
                    {getText(skill.title, language)}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {getText(skill.subtitle, language)}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 pt-0.5 tabular-nums">
                    {isLoading
                      ? copy.openingSkillMsg
                      : `${lessonCount} ${copy.lessonsCountLabel} · ${copy.practicalBoardBtn}`}
                  </p>
                </div>
              </div>

              <span className="shrink-0 mt-1 text-slate-400">
                {isLoading ? (
                  <Loader2
                    className="w-4 h-4 animate-spin text-emerald-700"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronIcon className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
