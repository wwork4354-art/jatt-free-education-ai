import { BookOpen, GraduationCap, Sparkles, User } from "lucide-react";

export const AVATAR_PRESETS: Array<{
  id: string;
  bgClass: string;
  label: string;
}> = [
  { id: "preset:emerald", bgClass: "bg-emerald-600 text-white", label: "Scholar" },
  { id: "preset:navy", bgClass: "bg-[#0f2942] text-white", label: "Student" },
  { id: "preset:amber", bgClass: "bg-amber-600 text-white", label: "Creator" },
  { id: "preset:teal", bgClass: "bg-teal-700 text-white", label: "Learner" },
  { id: "preset:indigo", bgClass: "bg-indigo-700 text-white", label: "Reader" },
];

const SAFE_IMAGE_DATA_RE =
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]{16,120000}$/;

export function isSafeAvatarDataUrl(val: string): boolean {
  return SAFE_IMAGE_DATA_RE.test(val.trim());
}

interface UserAvatarBadgeProps {
  avatar: string;
  name: string;
  sizeClass?: string;
}

export function UserAvatarBadge({
  avatar,
  name,
  sizeClass = "w-10 h-10",
}: UserAvatarBadgeProps) {
  const cleanAvatar = (avatar || "").trim();

  if (isSafeAvatarDataUrl(cleanAvatar)) {
    return (
      <img
        src={cleanAvatar}
        alt={name || "Student"}
        loading="lazy"
        decoding="async"
        className={`${sizeClass} rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0`}
      />
    );
  }

  const preset =
    AVATAR_PRESETS.find((p) => p.id === cleanAvatar) ?? AVATAR_PRESETS[0];

  const initial = (name || "S").trim().charAt(0).toUpperCase() || "S";

  return (
    <span
      className={`${sizeClass} rounded-full ${preset.bgClass} inline-flex items-center justify-center font-bold text-sm shrink-0`}
      aria-hidden="true"
    >
      {cleanAvatar === "preset:indigo" ? (
        <BookOpen className="w-4 h-4" />
      ) : cleanAvatar === "preset:amber" ? (
        <Sparkles className="w-4 h-4" />
      ) : cleanAvatar === "preset:navy" ? (
        <GraduationCap className="w-4 h-4" />
      ) : initial ? (
        <span>{initial}</span>
      ) : (
        <User className="w-4 h-4" />
      )}
    </span>
  );
}
