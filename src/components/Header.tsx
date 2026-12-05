import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Globe,
  Search,
  ShieldCheck,
  User,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Language, NavTab } from "../types/education";
import { getUiCopy } from "../data/translations";
import { getCreatorCopy } from "../data/creatorTranslations";
import {
  ALL_WORLD_LANGUAGES,
  QUICK_LANGUAGES,
  getWorldLanguage,
} from "../data/languages";
import { DeveloperAvatar } from "./DeveloperAvatar";

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  offlineCount: number;
  certCount: number;
  isOnline: boolean;
  onOpenCreatorProfile: () => void;
  onCreatorSecretTrigger?: () => void;
}

export function Header({
  language,
  onLanguageChange,
  activeTab,
  onTabChange,
  offlineCount,
  certCount,
  isOnline,
  onOpenCreatorProfile,
  onCreatorSecretTrigger,
}: HeaderProps) {
  const copy = getUiCopy(language);
  const creatorCopy = getCreatorCopy(language);
  const currentLangMeta = getWorldLanguage(language);
  const isQuickLang = QUICK_LANGUAGES.some((q) => q.code === language);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [langQuery, setLangQuery] = useState("");
  const [debouncedLangQuery, setDebouncedLangQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const tapTimesRef = useRef<number[]>([]);
  const singleTapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedLangQuery(langQuery.trim().toLowerCase());
    }, 150);
    return () => window.clearTimeout(id);
  }, [langQuery]);

  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [dropdownOpen]);

  const handleCreatorPillTap = () => {
    const now = Date.now();
    const recent = tapTimesRef.current.filter((t) => now - t <= 3000);
    recent.push(now);
    tapTimesRef.current = recent;

    if (singleTapTimerRef.current !== null) {
      window.clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }

    if (recent.length >= 5 && onCreatorSecretTrigger) {
      tapTimesRef.current = [];
      onCreatorSecretTrigger();
      return;
    }

    singleTapTimerRef.current = window.setTimeout(() => {
      singleTapTimerRef.current = null;
      onOpenCreatorProfile();
    }, 260);
  };

  const filteredLanguages = ALL_WORLD_LANGUAGES.filter((lang) => {
    const q = debouncedLangQuery;
    if (!q) return true;
    return (
      lang.name.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });

  const navItems: Array<{ id: NavTab; label: string; count?: number }> = [
    { id: "home", label: copy.navHome },
    { id: "offline", label: copy.navOffline, count: offlineCount },
    { id: "tutor", label: copy.navTutor },
    { id: "certificates", label: copy.navCertificates, count: certCount },
  ];

  return (
    <header className="no-print sticky top-0 z-30 min-h-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onTabChange("home")}
            className="flex items-center gap-1.5 sm:gap-2 text-[#0f2942] font-bold text-xs sm:text-sm md:text-base tracking-tight whitespace-nowrap min-w-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-emerald-600 rounded-lg"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0f2942] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="truncate max-w-[185px] sm:max-w-none">
              {copy.brandName}
            </span>
          </button>

          <span
            title={isOnline ? copy.onlineStatusLabel : copy.offlineReadyLabel}
            className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
              isOnline ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden md:inline">
              {isOnline ? copy.onlineStatusLabel : copy.offlineReadyLabel}
            </span>
          </span>

          <span
            title={copy.zeroAuthBadge}
            className="hidden xl:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{copy.zeroAuthShort}</span>
          </span>
        </div>

        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-5 text-sm font-semibold"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? "text-emerald-700"
                    : "text-slate-600 hover:text-[#0f2942]"
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === "number" && item.count > 0 && (
                  <span className="ms-1.5 text-xs font-mono tabular-nums text-slate-500">
                    ({item.count})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-0.5 bg-emerald-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div
          ref={dropdownRef}
          dir="ltr"
          className="relative flex flex-wrap items-center justify-end gap-1.5 shrink-0 max-w-full"
        >
          <div
            role="group"
            aria-label="Quick language switcher"
            className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200"
          >
            {QUICK_LANGUAGES.map((item) => {
              const selected = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    onLanguageChange(item.code);
                    setDropdownOpen(false);
                  }}
                  aria-pressed={selected}
                  className={`px-1.5 sm:px-2.5 min-h-[34px] text-[11px] sm:text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                    selected
                      ? "bg-[#0f2942] text-white"
                      : "text-slate-700 hover:text-[#0f2942]"
                  }`}
                >
                  {item.nativeName}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-label={copy.allWorldLanguagesBtn}
            className={`inline-flex items-center gap-1 min-h-[36px] px-2 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${
              !isQuickLang
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-white border-slate-300 text-[#0f2942] hover:border-emerald-600"
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline max-w-[82px] truncate">
              {!isQuickLang ? currentLangMeta.name : copy.allWorldLanguagesBtn}
            </span>
            <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleCreatorPillTap}
            aria-label={`${creatorCopy.pillBadge}: ${creatorCopy.pillLabel}`}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[#0f2942] text-[11px] sm:text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 shrink-0 max-w-full"
          >
            <DeveloperAvatar sizeClass="w-5 h-5" px={20} />
            <User
              className="w-3.5 h-3.5 text-emerald-700 shrink-0 hidden sm:inline"
              aria-hidden="true"
            />
            <span className="truncate">{creatorCopy.pillLabel}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#0f2942] text-white text-[10px] font-bold whitespace-nowrap shrink-0">
              {creatorCopy.pillBadge}
            </span>
          </button>

          {dropdownOpen && (
            <div
              role="dialog"
              aria-label="All World Languages"
              className="absolute right-0 top-12 w-72 sm:w-80 rounded-2xl bg-white border border-slate-300 p-3 z-50 space-y-2.5"
            >
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  autoFocus
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  placeholder={copy.searchLanguagePlaceholder}
                  className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-slate-500">
                <span>
                  {filteredLanguages.length} / {ALL_WORLD_LANGUAGES.length}
                </span>
                <span>South Asian &amp; World</span>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {filteredLanguages.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">
                    {copy.noLanguageFound}
                  </p>
                ) : (
                  filteredLanguages.map((lang) => {
                    const selected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          onLanguageChange(lang.code);
                          setDropdownOpen(false);
                          setLangQuery("");
                        }}
                        className={`w-full min-h-[42px] px-2.5 py-2 flex items-center justify-between gap-2 text-left text-sm rounded-lg transition-colors ${
                          selected
                            ? "bg-emerald-50 text-emerald-900 font-semibold"
                            : "text-slate-800 hover:bg-slate-50"
                        }`}
                      >
                        <span className="truncate">
                          {lang.name}{" "}
                          <span className="text-slate-500 font-normal">
                            · {lang.nativeName}
                          </span>
                        </span>
                        {selected && (
                          <Check
                            className="w-4 h-4 text-emerald-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
