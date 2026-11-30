import { useState } from "react";
import { BookmarkCheck, BookOpen, Search, Trash2 } from "lucide-react";
import { Language, OfflineSavedLesson } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getOfflineStorageKb } from "../utils/storage";
import { getLessonNotes, getText } from "../utils/localize";
import { sanitizeTextInput } from "../utils/security";

interface OfflineNotesViewProps {
  language: Language;
  savedNotes: OfflineSavedLesson[];
  onOpenOfflineLesson: (item: OfflineSavedLesson) => void;
  onRemoveOfflineLesson: (lessonId: string) => void;
  onBrowseCourses: () => void;
}

export function OfflineNotesView({
  language,
  savedNotes,
  onOpenOfflineLesson,
  onRemoveOfflineLesson,
  onBrowseCourses,
}: OfflineNotesViewProps) {
  const copy = getUiCopy(language);
  const [query, setQuery] = useState("");

  const filtered = savedNotes.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      getText(item.lesson.title, language).toLowerCase().includes(q) ||
      getText(item.courseTitle, language).toLowerCase().includes(q) ||
      getText(item.lesson.summary, language).toLowerCase().includes(q)
    );
  });

  const storageKb = getOfflineStorageKb();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="space-y-2 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
            {copy.offlineLibraryTitle}
          </h1>
          {savedNotes.length > 0 && (
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {savedNotes.length}{" "}
              {savedNotes.length === 1
                ? copy.savedCountSingle
                : copy.savedCountPlural}{" "}
              · {copy.storageUsedLabel}: {storageKb} KB
            </span>
          )}
        </div>
        <p className="text-sm sm:text-base text-slate-600">
          {copy.offlineLibrarySubtitle}
        </p>
      </header>

      {savedNotes.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 text-[#0f2942] flex items-center justify-center mx-auto">
            <BookmarkCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-bold text-[#0f2942]">
              {copy.offlineEmptyTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {copy.offlineEmptyBody}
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
        <>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              maxLength={100}
              value={query}
              onChange={(e) => setQuery(sanitizeTextInput(e.target.value, 100))}
              placeholder={copy.searchOfflinePlaceholder}
              aria-label={copy.searchOfflinePlaceholder}
              className="w-full min-h-[48px] ps-11 pe-4 py-2.5 rounded-xl bg-white border border-slate-300 text-base text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const notes = getLessonNotes(item.lesson.notes, language);
              return (
                <article
                  key={item.lessonId}
                  className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-emerald-700">
                      {getText(item.courseTitle, language)}
                    </p>
                    <h2 className="text-lg font-bold text-[#0f2942] leading-snug">
                      {getText(item.lesson.title, language)}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {getText(item.lesson.summary, language)}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums pt-1">
                      {copy.savedOnLabel}: {item.savedAt} ·{" "}
                      {notes.keyPoints.length} {copy.keyTakeaways}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onOpenOfflineLesson(item)}
                      className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.readOfflineBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveOfflineLesson(item.lessonId)}
                      aria-label={copy.removeOfflineBtn}
                      title={copy.removeOfflineBtn}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-300 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
