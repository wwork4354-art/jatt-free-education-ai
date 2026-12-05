import {
  Clapperboard,
  ExternalLink,
  Layers,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import { Language } from "../types/education";
import { getWorldLanguage } from "../data/languages";
import { getCreatorCopy } from "../data/creatorTranslations";
import {
  CreatorAppCard,
  getFeaturedPlatforms,
} from "../data/creatorProfile";

interface MoreAppsFooterSectionProps {
  language: Language;
  creatorApps: CreatorAppCard[];
  onOpenCreatorProfile: () => void;
}

export function MoreAppsFooterSection({
  language,
  creatorApps,
  onOpenCreatorProfile,
}: MoreAppsFooterSectionProps) {
  const creatorCopy = getCreatorCopy(language);
  const langMeta = getWorldLanguage(language);
  const platforms = getFeaturedPlatforms(creatorApps, creatorCopy);

  const renderIcon = (id: "cinegen" | "whatsapp" | "other-apps") => {
    if (id === "cinegen") {
      return (
        <span className="w-10 h-10 rounded-xl bg-[#0f2942] text-white flex items-center justify-center shrink-0">
          <Clapperboard className="w-5 h-5" aria-hidden="true" />
        </span>
      );
    }
    if (id === "whatsapp") {
      return (
        <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-[#0f2942] flex items-center justify-center shrink-0">
        <Layers className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  };

  return (
    <section
      aria-labelledby="more-apps-official-group-heading"
      dir={langMeta.isRtl ? "rtl" : "ltr"}
      className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <h2
            id="more-apps-official-group-heading"
            className="text-base sm:text-lg font-bold text-[#0f2942] leading-snug"
          >
            {creatorCopy.moreAppsSectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {creatorCopy.moreAppsSectionSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreatorProfile}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-[#0f2942] whitespace-nowrap shrink-0 self-start sm:self-center transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{creatorCopy.manageLinksBtn}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {platforms.map((item) => {
          const isWhatsapp = item.id === "whatsapp";
          const isCinegen = item.id === "cinegen";

          const btnClasses = isWhatsapp
            ? "bg-emerald-600 hover:bg-emerald-700 text-white"
            : isCinegen
            ? "bg-[#0f2942] hover:bg-slate-800 text-white"
            : "bg-white hover:bg-emerald-50 text-[#0f2942] border border-slate-300 hover:border-emerald-600";

          return (
            <article
              key={item.id}
              className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col justify-between gap-3.5 transition-colors hover:border-slate-300"
            >
              <div className="space-y-2.5">
                <div className="flex items-start gap-3">
                  {renderIcon(item.id)}
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-sm sm:text-base font-bold text-[#0f2942] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-emerald-700 truncate">
                      {item.tag}
                    </p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${btnClasses}`}
                >
                  <span>{item.ctaLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCreatorProfile}
                  className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${btnClasses}`}
                >
                  <span>{item.ctaLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
