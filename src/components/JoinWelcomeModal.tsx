import { useRef, useState } from "react";
import { Camera, Check, Sparkles, UserPlus, X } from "lucide-react";
import { Language } from "../types/education";
import { getWorldLanguage } from "../data/languages";
import { sanitizeDisplayName } from "../utils/security";
import {
  generateVisitorId,
  saveVisitorProfile,
  VisitorProfileRecord,
} from "../utils/storage";
import { AVATAR_PRESETS, UserAvatarBadge } from "./UserAvatarBadge";

interface JoinWelcomeModalProps {
  isOpen: boolean;
  language: Language;
  onComplete: (profile: VisitorProfileRecord) => void;
}

function getJoinCopy(lang: Language) {
  if (lang === "ur") {
    return {
      title: "خوش آمدید! اپنا تعارف شامل کریں",
      subtitle: "اپنا نام اور اختیاری تصویر شامل کریں — سیکھنے کا آغاز فوری طور پر کریں۔",
      nameLabel: "آپ کا نام",
      namePlaceholder: "مثلاً احمد علی، فاطمہ...",
      photoLabel: "پروفائل تصویر (اختیاری)",
      uploadBtn: "تصویر منتخب کریں",
      joinBtn: "سیکھنا شروع کریں",
      skipBtn: "مہمان کے طور پر جاری رکھیں",
      sizeHint: "ہلکی تصویر خودکار طور پر کمپریس ہو جاتی ہے",
      errorMsg: "تصویر پڑھنے میں مسئلہ آیا، کوئی آئیکن منتخب کریں یا دوبارہ کوشش کریں۔",
    };
  }
  if (lang === "roman") {
    return {
      title: "Khush Aamdeed! Apna Naam Likhein",
      subtitle:
        "Apna naam aur ikhtiyari tasveer shaamil karein — foran muft seekhna shuru karein.",
      nameLabel: "Aapka Naam",
      namePlaceholder: "Maslan Ahmed Ali, Fatima...",
      photoLabel: "Profile Tasveer (Ikhtiyari)",
      uploadBtn: "Tasveer Lagayein",
      joinBtn: "Seekhna Shuru Karein",
      skipBtn: "Guest ke Tor Par Jari Rakhein",
      sizeHint: "Choti tasveer fast loading ke liye khud compress ho jati hai",
      errorMsg: "Tasveer load nahi ho saki, koi avatar chunein.",
    };
  }
  return {
    title: "Welcome! Join Free Educational Complex AI",
    subtitle:
      "Enter your name and optional profile photo to personalize your study space — instant access with zero password.",
    nameLabel: "Your Name",
    namePlaceholder: "e.g., Ayesha Khan, Ali Raza...",
    photoLabel: "Profile Picture (Optional)",
    uploadBtn: "Upload Photo",
    joinBtn: "Start Learning",
    skipBtn: "Continue as Guest",
    sizeHint: "Photos auto-compress for fast mobile loading",
    errorMsg: "Could not read that image. Please pick an avatar or try another image.",
  };
}

async function compressAvatarFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read error"));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("Empty file"));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Image decode error"));
      img.onload = () => {
        try {
          const maxDim = 96;
          const canvas = document.createElement("canvas");
          canvas.width = maxDim;
          canvas.height = maxDim;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas unsupported"));
            return;
          }
          const side = Math.min(img.width, img.height);
          const sx = Math.max(0, Math.floor((img.width - side) / 2));
          const sy = Math.max(0, Math.floor((img.height - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, maxDim, maxDim);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
          resolve(dataUrl);
        } catch (err) {
          reject(err);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function JoinWelcomeModal({
  isOpen,
  language,
  onComplete,
}: JoinWelcomeModalProps) {
  const copy = getJoinCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("preset:emerald");
  const [submitting, setSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const submitJoin = async (rawName: string, chosenAvatar: string) => {
    if (submitting) return;
    setSubmitting(true);

    const visitorId = generateVisitorId();
    const cleanName = sanitizeDisplayName(rawName) || "Guest Student";
    const nowIso = new Date().toISOString();

    const localProfile: VisitorProfileRecord = {
      visitorId,
      name: cleanName,
      avatar: chosenAvatar || "preset:emerald",
      joinedAt: nowIso,
      completed: true,
    };

    saveVisitorProfile(localProfile);
    onComplete(localProfile);

    // Sync quietly to backend storage without blocking the student
    try {
      await fetch("/api/users/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          name: cleanName,
          avatar: localProfile.avatar,
          language,
        }),
      });
    } catch {
      // Offline / static hosting fallback keeps student unblocked
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!/^image\/(jpeg|png|webp|gif)$/i.test(file.type) || file.size > 5_000_000) {
      setUploadError(copy.errorMsg);
      return;
    }
    try {
      const compressed = await compressAvatarFileToDataUrl(file);
      setAvatar(compressed);
    } catch {
      setUploadError(copy.errorMsg);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-join-heading"
      dir={isRtl ? "rtl" : "ltr"}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0f2942] text-white px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="welcome-join-heading"
                className="text-base sm:text-lg font-bold leading-snug"
              >
                {copy.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void submitJoin("", avatar)}
            aria-label={copy.skipBtn}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitJoin(name, avatar);
          }}
          className="p-5 space-y-4"
        >
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {copy.subtitle}
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="visitor-name-input"
              className="block text-xs font-bold text-[#0f2942]"
            >
              {copy.nameLabel}
            </label>
            <input
              id="visitor-name-input"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={copy.namePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#0f2942]">
              {copy.photoLabel}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <UserAvatarBadge
                avatar={avatar}
                name={name || "S"}
                sizeClass="w-12 h-12"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {AVATAR_PRESETS.map((preset) => {
                  const selected = avatar === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAvatar(preset.id)}
                      aria-label={preset.label}
                      className={`relative rounded-full p-0.5 border-2 transition-colors ${
                        selected ? "border-emerald-600" : "border-transparent"
                      }`}
                    >
                      <UserAvatarBadge
                        avatar={preset.id}
                        name={name || preset.label}
                        sizeClass="w-8 h-8"
                      />
                      {selected && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-[#0f2942]"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>{copy.uploadBtn}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">{copy.sizeHint}</p>
            {uploadError && (
              <p role="alert" className="text-xs font-semibold text-rose-600">
                {uploadError}
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{copy.joinBtn}</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void submitJoin("", avatar)}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              {copy.skipBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
