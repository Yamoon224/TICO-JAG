"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ClubBrand } from "@/lib/club-brand";
import { clubVars } from "@/lib/club-brand";

/** En-tête des sous-pages d'un club : fond bleu nuit teinté aux couleurs du club, titre géant centré. */
export function ClubPageHero({
  clubId,
  club,
  label,
  dim = true,
}: {
  clubId: string;
  club: ClubBrand;
  label: string;
  /** Atténue l'image de fond (par défaut). Mettre false pour une galerie photo. */
  dim?: boolean;
}) {
  return (
    <div
      className="relative overflow-hidden text-white"
      style={{
        ...clubVars(club),
        background:
          "linear-gradient(180deg,#0d0d3b 0%,#15153f 55%,color-mix(in srgb,var(--club) 50%,#15153f) 100%)",
      }}
    >
      <Image src={club.hero} alt="" fill priority className={`object-cover ${dim ? "opacity-20" : "opacity-40"}`} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d3b]/60 via-transparent to-[#15153f]/50" />

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 md:pt-14 pb-20 md:pb-24 text-center">
        <Link
          href={`/clubs/${clubId}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors px-4 py-2 text-xs font-bold uppercase tracking-wide"
        >
          <ChevronLeft size={14} />
          <Image src={club.logo} alt="" width={20} height={20} className="rounded-full object-cover" />
          {club.nom}
        </Link>

        <h1 className="mt-8 font-display font-black uppercase text-balance leading-[0.92] tracking-tight text-5xl sm:text-7xl lg:text-8xl">
          {label}
        </h1>
        <p className="mt-5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest" style={{ color: "#fcc22b" }}>
          <span className="w-2.5 h-2.5" style={{ background: "#fcc22b" }} />
          {club.acronyme}
        </p>
      </div>
    </div>
  );
}
