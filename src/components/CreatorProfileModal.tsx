import { useEffect, useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Globe,
  HelpCircle,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { Language } from "../types/education";
import { getWorldLanguage } from "../data/languages";
import { getCreatorCopy } from "../data/creatorTranslations";
import {
  CREATOR_INFO,
  CreatorAppCard,
  clearCreatorAppsStorage,
  getDefaultCreatorApps,
  loadCreatorApps,
  sanitizeCreatorExternalUrl,
  saveCreatorApps,
} from "../data/creatorProfile";
import { DeveloperAvatar } from "./DeveloperAvatar";
import { sanitizeTextInput } from "../utils/security";

interface CreatorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onCreatorSecretTrigger?: () => void;
}

export function CreatorProfileModal({
  isOpen,
  onClose,
  language,
  onCreatorSecretTrigger,
}: CreatorProfileModalProps) {
  const creatorCopy = getCreatorCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);

  const [storedApps, setStoredApps] = useState<CreatorAppCard[]>(() =>
    loadCreatorApps(creatorCopy)
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDesc, setDraftDesc] = useState("");
  const [draftUrl, setDraftUrl] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const headingTapTimesRef = useRef<number[]>([]);

  const handleHeadingTap = () => {
    if (!onCreatorSecretTrigger) return;
    const now = Date.now();
    const recent = headingTapTimesRef.current.filter((t) => now - t <= 3000);
    recent.push(now);
    headingTapTimesRef.current = recent;
    if (recent.length >= 5) {
      headingTapTimesRef.current = [];
      onClose();
      onCreatorSecretTrigger();
    }
  };

  const apps = useMemo(() => {
    const defaultsById = new Map(
      getDefaultCreatorApps(creatorCopy).map((d) => [d.id, d])
    );
    return storedApps.map((item) => {
      const def = defaultsById.get(item.id);
      if (def && item.isCustomized !== true && !item.url.trim()) {
        return def;
      }
      return item;
    });
  }, [storedApps, creatorCopy]);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const startEditing = (card: CreatorAppCard) => {
    setEditingId(card.id);
    setDraftTitle(card.title);
    setDraftDesc(card.description);
    setDraftUrl(card.url);
    setUrlError(null);
  };

  const handleSaveCard = (cardId: string) => {
    const cleanTitle = sanitizeTextInput(draftTitle, 120);
    const cleanDesc = sanitizeTextInput(draftDesc, 260);
    if (!cleanTitle) {
      setUrlError(creatorCopy.titleRequiredError);
      return;
    }

    let cleanUrl = "";
    if (draftUrl.trim()) {
      cleanUrl = sanitizeCreatorExternalUrl(draftUrl);
      if (!cleanUrl) {
        setUrlError(creatorCopy.invalidUrlError);
        return;
      }
    }

    const updated = apps.map((item) =>
      item.id === cardId
        ? {
            ...item,
            title: cleanTitle,
            description: cleanDesc,
            url: cleanUrl,
            isCustomized: true,
          }
        : item
    );
    setStoredApps(updated);
    saveCreatorApps(updated);
    setEditingId(null);
    setUrlError(null);
  };

  const handleAddCard = () => {
    const newCard: CreatorAppCard = {
      id: `app-${Date.now()}`,
      title: "New Free App / Website",
      description: creatorCopy.urlPlaceholderHint,
      url: "",
      isCustomized: true,
    };
    const updated = [...apps, newCard];
    setStoredApps(updated);
    saveCreatorApps(updated);
    startEditing(newCard);
  };

  const handleResetDefaults = () => {
    clearCreatorAppsStorage();
    setStoredApps(getDefaultCreatorApps(creatorCopy));
    setEditingId(null);
    setUrlError(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="creator-profile-heading"
      dir={isRtl ? "rtl" : "ltr"}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Banner */}
        <div className="bg-[#0f2942] text-white px-5 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <DeveloperAvatar
              sizeClass="w-14 h-14 sm:w-16 sm:h-16 border-2 border-emerald-400"
              px={64}
            />
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
                <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{creatorCopy.pillBadge}</span>
              </div>
              <h2
                id="creator-profile-heading"
                onClick={handleHeadingTap}
                className="text-lg sm:text-2xl font-bold text-white leading-tight truncate select-none"
              >
                {CREATOR_INFO.name}
              </h2>
              <p
                onClick={handleHeadingTap}
                className="text-xs sm:text-sm text-emerald-200 font-medium leading-snug select-none"
              >
                {creatorCopy.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={creatorCopy.closeLabel}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* Welcome Bio */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm sm:text-base text-slate-700 leading-relaxed">
            {creatorCopy.welcomeBio}
          </div>

          {/* My Websites & Apps Showcase */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[#0f2942]">
                <Sparkles
                  className="w-4 h-4 text-emerald-700 shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-base sm:text-lg font-bold">
                  {creatorCopy.appsHeading}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {apps.length < 8 && (
                  <button
                    type="button"
                    onClick={handleAddCard}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-[#0f2942]"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{creatorCopy.addLink}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  title={creatorCopy.reset}
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600"
                >
                  <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{creatorCopy.reset}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {apps.map((card) => {
                const isEditing = editingId === card.id;
                const safeUrl = sanitizeCreatorExternalUrl(card.url);

                return (
                  <div
                    key={card.id}
                    className="rounded-xl bg-white border border-slate-200 p-4 space-y-3 hover:border-emerald-500/60 transition-colors"
                  >
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {creatorCopy.fieldTitleLabel}
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {creatorCopy.fieldDescLabel}
                          </label>
                          <input
                            type="text"
                            maxLength={240}
                            value={draftDesc}
                            onChange={(e) => setDraftDesc(e.target.value)}
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {creatorCopy.fieldUrlLabel}
                          </label>
                          <input
                            type="url"
                            dir="ltr"
                            maxLength={300}
                            value={draftUrl}
                            onChange={(e) => {
                              setDraftUrl(e.target.value);
                              if (urlError) setUrlError(null);
                            }}
                            placeholder="https://..."
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                          />
                        </div>

                        {urlError && (
                          <p className="text-xs font-semibold text-rose-600">
                            {urlError}
                          </p>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setUrlError(null);
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                          >
                            {creatorCopy.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveCard(card.id)}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white"
                          >
                            <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{creatorCopy.saveLink}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <Globe
                              className="w-4 h-4 text-emerald-700 shrink-0"
                              aria-hidden="true"
                            />
                            <h4 className="text-sm sm:text-base font-bold text-[#0f2942] leading-snug">
                              {card.title}
                            </h4>
                          </div>
                          {card.description && (
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {card.description}
                            </p>
                          )}
                          <p
                            dir="ltr"
                            className={`text-[11px] font-mono text-slate-500 truncate ${
                              isRtl ? "text-right" : "text-left"
                            }`}
                          >
                            {safeUrl ? safeUrl : creatorCopy.urlPlaceholderHint}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditing(card)}
                            aria-label={`${creatorCopy.edit} ${card.title}`}
                            className="inline-flex items-center gap-1 min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0f2942] text-xs font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{creatorCopy.edit}</span>
                          </button>

                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors"
                            >
                              <span>{creatorCopy.visitLink}</span>
                              <ExternalLink
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditing(card)}
                              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors"
                            >
                              <span>{creatorCopy.visitLink}</span>
                              <ExternalLink
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dedicated Help & Feedback Box (Bottom — No Phone Number Displayed) */}
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-emerald-900 font-bold text-sm sm:text-base">
                <HelpCircle
                  className="w-4 h-4 text-emerald-700 shrink-0"
                  aria-hidden="true"
                />
                <span>{creatorCopy.helpHeading}</span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-950/90 leading-relaxed">
                {creatorCopy.helpMessage}
              </p>
            </div>

            <a
              href={CREATOR_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors shrink-0 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{creatorCopy.chatOnWhatsapp}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
