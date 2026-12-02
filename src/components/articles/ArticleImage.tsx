"use client";

import { useState } from "react";

const SAFE_URL = /^https?:\/\//i;

function isSafeSrc(src: string | null | undefined): src is string {
  if (!src) return false;
  if (src.length > 2000) return false;
  if (!SAFE_URL.test(src)) return false;
  try {
    const url = new URL(src);
    return Boolean(url.hostname) && url.protocol !== "javascript:";
  } catch {
    return false;
  }
}

function Placeholder({ className }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center bg-[var(--elevated)] text-[var(--muted)] ${className ?? ""}`}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        className="h-8 w-8 opacity-50"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10" r="1.5" />
        <path d="M21 16.5 16 12l-4.5 4.5L9 14l-6 5" />
      </svg>
    </div>
  );
}

type Props = {
  src: string | null | undefined;
  alt: string;
  /** Reserva o espaço mesmo sem imagem, para o card não "pular". */
  reserve?: boolean;
  spoiler?: boolean;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
};

/** Imagem remota com <img lazy> e fallback visual. Evita next/image (dezenas de domínios de feed). */
export function ArticleImage({
  src,
  alt,
  reserve = false,
  spoiler = false,
  priority = false,
  className,
  imgClassName,
}: Props) {
  const safe = isSafeSrc(src) ? src : null;
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(safe) && !failed;

  if (!showImg && !reserve) return null;

  return (
    <div
      className={`relative overflow-hidden bg-[var(--elevated)] ${className ?? ""}`}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={safe!}
          alt={spoiler ? "" : alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${spoiler ? "scale-105 blur-md" : ""} ${imgClassName ?? ""}`}
          onError={() => setFailed(true)}
        />
      ) : (
        <Placeholder className="h-full w-full" />
      )}
    </div>
  );
}
