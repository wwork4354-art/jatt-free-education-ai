import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";

interface SafeTopicImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeTopicImage({
  src,
  fallbackSrc,
  alt,
  className = "w-full h-full object-cover",
  fallbackLabel,
}: SafeTopicImageProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const primaryFailed = Boolean(failedUrls[src]);
  const activeSrc = primaryFailed ? fallbackSrc : src;
  const bothFailed = Boolean(failedUrls[activeSrc]);

  if (bothFailed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0f2942] via-[#133859] to-emerald-800 flex flex-col items-center justify-center p-3 text-center gap-1.5">
        <ImageIcon className="w-6 h-6 text-emerald-300 shrink-0" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-[11px] font-semibold text-white leading-snug line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() =>
        setFailedUrls((prev) =>
          prev[activeSrc] ? prev : { ...prev, [activeSrc]: true }
        )
      }
      className={className}
    />
  );
}
