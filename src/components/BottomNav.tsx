import { Award, BookmarkCheck, Home, MessageSquareText } from "lucide-react";
import { Language, NavTab } from "../types/education";
import { getUiCopy } from "../data/translations";

interface BottomNavProps {
  language: Language;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  offlineCount: number;
  certCount: number;
}

export function BottomNav({
  language,
  activeTab,
  onTabChange,
  offlineCount,
  certCount,
}: BottomNavProps) {
  const copy = getUiCopy(language);

  const tabs: Array<{
    id: NavTab;
    label: string;
    Icon: typeof Home;
    count?: number;
  }> = [
    { id: "home", label: copy.navHome, Icon: Home },
    {
      id: "offline",
      label: copy.navOffline,
      Icon: BookmarkCheck,
      count: offlineCount,
    },
    { id: "tutor", label: copy.navTutor, Icon: MessageSquareText },
    {
      id: "certificates",
      label: copy.navCertificates,
      Icon: Award,
      count: certCount,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white border-t border-slate-200"
    >
      <div className="grid grid-cols-4 h-full">
        {tabs.map(({ id, label, Icon, count }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                isActive
                  ? "text-emerald-700 font-semibold"
                  : "text-slate-600 hover:text-[#0f2942] font-medium"
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
                {typeof count === "number" && count > 0 && (
                  <span className="ms-1 text-[10px] font-mono tabular-nums text-emerald-700 font-bold">
                    {count}
                  </span>
                )}
              </span>
              <span className="text-[11px] leading-tight mt-0.5 truncate max-w-full whitespace-nowrap">
                {label}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-0.5 bg-emerald-600 rounded-b"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
