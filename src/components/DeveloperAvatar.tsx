import { useState } from "react";
import { User } from "lucide-react";

interface DeveloperAvatarProps {
  sizeClass?: string;
  px?: number;
  className?: string;
}

export function DeveloperAvatar({
  sizeClass = "w-8 h-8",
  px = 32,
  className = "",
}: DeveloperAvatarProps) {
  const [fallbackLevel, setFallbackLevel] = useState<0 | 1 | 2>(0);

  if (fallbackLevel === 2) {
    return (
      <span
        className={`${sizeClass} rounded-full bg-[#0f2942] text-white inline-flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
      >
        <User className="w-4 h-4" />
      </span>
    );
  }

  const src =
    fallbackLevel === 0
      ? "/assets/jatt-developer-avatar.webp"
      : "/assets/aistudio/Urban_Skills_Course_Promo_Poster_5d87f7c3.png";

  return (
    <img
      src={src}
      alt="Salman Arshad Jatt"
      width={px}
      height={px}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() =>
        setFallbackLevel((prev) => (prev === 0 ? 1 : 2))
      }
      className={`${sizeClass} rounded-full object-cover object-top border border-slate-200 bg-slate-100 shrink-0 ${className}`}
    />
  );
}
