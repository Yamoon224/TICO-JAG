"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/** Silhouette (buste) neutre, teintée par `currentColor`. */
function Bust({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} fill="currentColor" aria-hidden>
      <circle cx="50" cy="36" r="21" />
      <path d="M8 120C8 84 26 70 50 70s42 14 42 50z" />
    </svg>
  );
}

/**
 * Photo d'un joueur.
 * - photo valide : affichée telle quelle ;
 * - photo absente ou introuvable : portrait stylisé (silhouette aux couleurs du club),
 *   sans image générique trompeuse.
 *
 * `variant="card"` : zone de hauteur fixe dans PlayerCard (photo détourée, centrée).
 * `variant="fill"` : remplit son parent (carrousel sur fond sombre).
 */
export function PlayerPhoto({
  src,
  name,
  variant = "card",
}: {
  src?: string | null;
  name: string;
  variant?: "card" | "fill";
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const hasPhoto = !!src && !failed;

  if (variant === "fill") {
    return hasPhoto ? (
      <Image src={src!} alt={name} fill onError={() => setFailed(true)} className="object-cover object-top group-hover:scale-105 transition-transform duration-500" />
    ) : (
      <div
        className="absolute inset-0 flex items-end justify-center overflow-hidden"
        style={{ background: "linear-gradient(160deg,#1b1b4f 0%,color-mix(in srgb,var(--club,#a50044) 55%,#1b1b4f) 100%)" }}
        role="img"
        aria-label={name}
      >
        <Bust className="w-[78%] h-auto translate-y-[8%] text-white/20" />
      </div>
    );
  }

  return hasPhoto ? (
    <Image
      src={src!}
      alt={name}
      width={120}
      height={140}
      loading="eager"
      onError={() => setFailed(true)}
      className="relative z-10 h-32 sm:h-36 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
    />
  ) : (
    <div className="relative z-10 flex items-end justify-center h-32 sm:h-36 w-full" role="img" aria-label={name}>
      <Bust className="h-[88%] w-auto text-club/35 group-hover:text-club/50 transition-colors" />
    </div>
  );
}
