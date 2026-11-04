"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { SafeImage as Image } from "@/components/SafeImage";
import { PlayerPhoto } from "@/components/PlayerPhoto";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronLeft, ChevronRight, ChevronsRight, Clock, Trophy, CircleDot } from "lucide-react";
import {
  assetUrl,
  type ClubBrief,
  type ClubMatch,
  type ClubPlayerApiModel,
  type NewsArticle,
  type Palmares,
  type ShopProduct,
} from "@/lib/api";
import { useLocale } from "@/lib/locale-context";

export const NAVY = "#0d0d3b";
export const NAVY_CARD = "#1b1b4f";
export const YELLOW = "#fcc22b";

const fmtDate = (value: string, locale: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", opts).format(new Date(value));

function monogram(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function relativeTime(value: string, locale: string): string {
  const diffDays = Math.round((new Date(value).getTime() - Date.now()) / 86400000);
  const rtf = new Intl.RelativeTimeFormat(locale === "fr" ? "fr" : "en", { numeric: "auto" });
  if (Math.abs(diffDays) >= 365) return rtf.format(Math.round(diffDays / 365), "year");
  if (Math.abs(diffDays) >= 30) return rtf.format(Math.round(diffDays / 30), "month");
  return rtf.format(diffDays, "day");
}

/* ───────────────────────── Layout primitives ───────────────────────── */

/** Grand panneau blanc aux coins arrondis posé sur le fond bleu nuit. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-card text-card-foreground rounded-[1.75rem] mx-3 sm:mx-6 lg:mx-8 mb-6 overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

export function PanelSection({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`px-4 sm:px-8 lg:px-12 py-10 md:py-14 ${className}`}>{children}</section>;
}

export function CenterTitle({
  title,
  right,
  dark,
}: {
  title: string;
  right?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="relative mb-8 md:mb-10 text-center">
      <h2
        className={`font-display font-black uppercase tracking-tight leading-none text-4xl md:text-5xl ${
          dark ? "text-white" : "text-foreground"
        }`}
      >
        {title}
      </h2>
      {right && <div className="mt-4 md:mt-0 md:absolute md:right-0 md:top-1/2 md:-translate-y-1/2">{right}</div>}
    </div>
  );
}

function ArrowButtons({ onPrev, onNext, dark }: { onPrev: () => void; onNext: () => void; dark?: boolean }) {
  const cls = `w-9 h-9 flex items-center justify-center rounded-full transition-colors ${
    dark ? "text-white hover:bg-white/10" : "text-foreground hover:bg-muted"
  }`;
  return (
    <div className="flex gap-2 justify-center">
      <button onClick={onPrev} aria-label="Précédent" className={cls}>
        <ChevronLeft size={22} />
      </button>
      <button onClick={onNext} aria-label="Suivant" className={cls}>
        <ChevronRight size={22} />
      </button>
    </div>
  );
}

function PillLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-full bg-muted hover:bg-secondary px-5 py-2.5 text-sm font-semibold transition-colors"
    >
      {children}
    </Link>
  );
}

/* ───────────────────────── Hero (à la une + 4 cartes) ───────────────────────── */

export type HeroSlide = {
  id: string | number;
  title: string;
  category?: string;
  date?: string;
  image?: string;
  href: string;
  club?: ClubBrief | null;
};

export function HeroCarousel({
  slides,
  fallbackImage,
  fallbackTitle,
}: {
  slides: HeroSlide[];
  fallbackImage: string;
  fallbackTitle?: string;
}) {
  const { locale } = useLocale();
  const [index, setIndex] = useState(0);
  const list = slides.slice(0, 4);

  useEffect(() => {
    if (list.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % list.length), 6500);
    return () => clearInterval(timer);
  }, [list.length]);

  const active = list[index];

  return (
    <section
      className="relative overflow-hidden text-white"
      style={{
        background: `linear-gradient(180deg, ${NAVY} 0%, #15153f 50%, color-mix(in srgb, var(--club, #a50044) 55%, #15153f) 100%)`,
      }}
    >
      <Image
        key={active?.id ?? "fallback"}
        src={assetUrl(active?.image) || fallbackImage}
        alt=""
        fill
        priority
        className="object-cover opacity-25 animate-in fade-in duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d3b]/70 via-transparent to-[#15153f]/60" />

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 pt-14 md:pt-20 pb-12 md:pb-16">
        <Link href={active?.href ?? "#"} className="block text-center">
          <h1 className="font-display font-black uppercase text-balance leading-[0.92] tracking-tight text-5xl sm:text-7xl lg:text-8xl max-w-5xl mx-auto">
            {active?.title ?? fallbackTitle ?? ""}
          </h1>
          {active && (
            <p className="mt-6 flex items-center justify-center gap-4 text-xs sm:text-sm font-bold uppercase tracking-wide">
              <span className="flex items-center gap-2" style={{ color: YELLOW }}>
                <span className="w-2.5 h-2.5" style={{ background: YELLOW }} />
                {active.club?.acronym ?? active.category}
              </span>
              {active.date && (
                <span className="flex items-center gap-1.5 text-white/60 normal-case font-medium">
                  <Clock size={13} /> {relativeTime(active.date, locale)}
                </span>
              )}
            </p>
          )}
        </Link>

        {list.length > 0 && (
          <div className="mt-12 md:mt-16 flex flex-wrap justify-center gap-4 md:gap-5">
            {list.map((s, i) => (
              <Link
                key={s.id}
                href={s.href}
                onMouseEnter={() => setIndex(i)}
                className={`group flex flex-col w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.95rem)] rounded-2xl overflow-hidden transition-all ${
                  i === index ? "ring-2 ring-[#fcc22b]" : "ring-0"
                }`}
                style={{ background: NAVY_CARD }}
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={assetUrl(s.image) || fallbackImage}
                    alt={s.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex flex-col flex-1 px-5 pt-5 pb-4 text-center">
                  <h3 className="font-bold text-lg leading-snug line-clamp-3 flex-1 min-h-[5rem]">{s.title}</h3>
                  <p className="mt-4 flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-wide">
                    <span className="flex items-center gap-1.5" style={{ color: YELLOW }}>
                      <span className="w-2 h-2" style={{ background: YELLOW }} />
                      {s.category ?? s.club?.acronym}
                    </span>
                    {s.date && (
                      <span className="flex items-center gap-1 text-white/55 normal-case font-medium">
                        <Clock size={11} /> {relativeTime(s.date, locale)}
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── Ticket tiles (carrousel vertical) ───────────────────────── */

export type TileItem = { label: string; href: string; image?: string };

export function TicketTiles({ title, tiles }: { title: string; tiles: TileItem[] }) {
  const [ref, api] = useEmblaCarousel({ align: "start", dragFree: true });
  return (
    <PanelSection>
      <CenterTitle title={title} right={<ArrowButtons onPrev={() => api?.scrollPrev()} onNext={() => api?.scrollNext()} />} />
      <div ref={ref} className="overflow-hidden">
        <div className="flex gap-4">
          {tiles.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              className="group relative flex-[0_0_62%] sm:flex-[0_0_32%] lg:flex-[0_0_19%] aspect-[3/4] rounded-2xl overflow-hidden text-white flex items-end p-4"
              style={{
                background:
                  "linear-gradient(90deg,#0d1f5c 0 34%,var(--club,#a50044) 34% 67%,color-mix(in srgb,var(--club,#a50044) 55%,#000) 67% 100%)",
              }}
            >
              {t.image && (
                <Image
                  src={assetUrl(t.image) || t.image}
                  alt=""
                  fill
                  className="object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="relative font-display font-black uppercase text-3xl leading-[0.95] flex items-end gap-1">
                <span>{t.label}</span>
                <ChevronsRight size={28} className="shrink-0 mb-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </PanelSection>
  );
}

/* ───────────────────────── Calendrier + compte à rebours ───────────────────────── */

export type CalMatch = ClubMatch & { club?: ClubBrief | null };

function matchDateTime(m: ClubMatch): Date {
  return new Date(`${m.date}T${(m.heure ?? "00:00").slice(0, 5)}:00`);
}

function useCountdown(target: Date | null) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!target || now === null) return null;
  const diff = Math.max(0, target.getTime() - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

function Crest({ name, logo, light }: { name: string; logo?: string; light?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 min-w-0 flex-1">
      {logo ? (
        <Image src={assetUrl(logo) || logo} alt={name} width={64} height={64} className="w-16 h-16 rounded-full object-cover bg-white" />
      ) : (
        <span
          className={`w-16 h-16 rounded-full flex items-center justify-center font-black text-lg ${
            light ? "bg-white text-[#0d0d3b]" : "bg-white/10 text-white"
          }`}
        >
          {monogram(name)}
        </span>
      )}
      <span className="text-sm font-bold text-white text-center leading-tight line-clamp-2">{name}</span>
    </div>
  );
}

export function NextMatchSection({
  matches,
  fallbackClub,
  clubSlug,
  promoImage,
}: {
  matches: CalMatch[];
  fallbackClub: { slug: string; name: string; acronym?: string; logo?: string };
  clubSlug: string;
  promoImage: string;
}) {
  const { locale } = useLocale();
  const first = matches[0] ?? null;
  const cd = useCountdown(first ? matchDateTime(first) : null);
  if (!first) return null;

  const labels = locale === "fr" ? ["JOURS", "HEURES", "MIN", "SECS"] : ["DAYS", "HOURS", "MIN", "SECS"];
  const parts = cd ? [cd.d, cd.h, cd.m, cd.s] : [0, 0, 0, 0];

  return (
    <PanelSection>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 mb-8">
        <h2 className="font-display font-black uppercase text-4xl md:text-5xl leading-none">
          {locale === "fr" ? "Calendrier" : "Fixtures"}
        </h2>
        <div className="flex items-end gap-4">
          <span className="font-display italic font-bold uppercase text-sm leading-tight pb-1.5 max-w-[5rem]">
            {locale === "fr" ? "Prochain match" : "Next match"}
          </span>
          <div className="flex items-start gap-2 font-display font-black text-4xl md:text-5xl leading-none tabular-nums">
            {parts.map((v, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="flex flex-col items-center">
                  <span>{String(v).padStart(2, "0")}</span>
                  <span className="text-[11px] font-bold tracking-wide mt-1">{labels[i]}</span>
                </div>
                {i < 3 && <span>:</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="md:ml-auto">
          <PillLink href={`/clubs/${clubSlug}/calendrier`}>
            {locale === "fr" ? "Calendrier complet" : "Full schedule"} <ArrowRight size={14} />
          </PillLink>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {matches.slice(0, 3).map((m, i) => {
          const club = m.club ?? fallbackClub;
          const home = m.lieu === "Domicile";
          const ours = <Crest key="c" name={club.acronym ?? club.name} logo={club.logo} />;
          const theirs = <Crest key="o" name={m.adversaire} light />;
          return (
            <div key={m.id} className="flex flex-col rounded-2xl overflow-hidden border border-border bg-card">
              <div className="relative px-4 pt-7 pb-5" style={{ background: NAVY_CARD }}>
                {i === 0 && (
                  <p className="absolute top-2 inset-x-0 text-center text-[11px] text-white/80">
                    {locale === "fr" ? "Prochain match" : "Next match"}
                  </p>
                )}
                <div className="flex items-center justify-between gap-2">
                  {home ? ours : theirs}
                  <span className="font-display font-black italic text-2xl text-white/80 shrink-0">VS</span>
                  {home ? theirs : ours}
                </div>
              </div>
              <div className="flex flex-col flex-1 p-5 gap-1.5">
                <p className="font-bold text-lg leading-snug capitalize">
                  {fmtDate(m.date, locale, { weekday: "long", day: "numeric", month: "long" })}
                  {m.heure ? `, ${m.heure.slice(0, 5)}` : ""}
                </p>
                <p className="text-sm text-muted-foreground">
                  {m.competition}
                  {m.journee ? `, ${m.journee}` : ""}
                </p>
                <p className="text-sm text-muted-foreground">{m.stade ?? m.lieu}</p>
                <Link
                  href={`/clubs/${club.slug}/calendrier`}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#0b3fa8] underline underline-offset-2"
                >
                  <CircleDot size={14} /> Match Centre
                </Link>
                {home && (
                  <Link
                    href={`/clubs/${club.slug}/billets`}
                    className="mt-auto pt-4"
                  >
                    <span
                      className="block text-center rounded-lg py-3.5 text-sm font-extrabold uppercase tracking-wide text-[#0d0d3b] hover:brightness-95"
                      style={{ background: YELLOW }}
                    >
                      {locale === "fr" ? "Billets" : "Tickets"}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}

        <Link
          href={`/clubs/${clubSlug}/calendrier`}
          className="relative rounded-2xl overflow-hidden min-h-[18rem] text-white p-6 flex flex-col justify-between"
          style={{ background: "var(--club, #a50044)" }}
        >
          <Image src={promoImage} alt="" fill className="object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <h3 className="relative font-display font-black uppercase text-4xl leading-[0.95]">
            {locale === "fr" ? "Prochains matchs" : "Upcoming matches"}
          </h3>
          <span className="relative text-sm font-semibold underline underline-offset-2">
            {locale === "fr" ? "Voir le calendrier >" : "See the schedule >"}
          </span>
        </Link>
      </div>
    </PanelSection>
  );
}

/* ───────────────────────── Stories ───────────────────────── */

export function StoriesRow({
  items,
  title,
  fallbackImage,
}: {
  items: { id: string | number; title: string; image?: string; href: string; date?: string }[];
  title: string;
  fallbackImage: string;
}) {
  const { locale } = useLocale();
  if (items.length === 0) return null;
  return (
    <PanelSection className="border-t border-border">
      <CenterTitle title={title} />
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x">
        {items.map((s) => {
          const isNew = s.date ? Date.now() - new Date(s.date).getTime() < 45 * 86400000 : false;
          return (
            <Link
              key={s.id}
              href={s.href}
              className="group relative shrink-0 w-40 sm:w-44 aspect-[2/3] rounded-2xl overflow-hidden snap-start bg-secondary"
            >
              <Image
                src={assetUrl(s.image) || fallbackImage}
                alt={s.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              {isNew && (
                <span
                  className="absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase text-[#0d0d3b]"
                  style={{ background: YELLOW }}
                >
                  {locale === "fr" ? "Nouveau" : "New"}
                </span>
              )}
              <p className="absolute bottom-0 p-3 text-white text-sm font-bold leading-tight text-center w-full line-clamp-3">
                {s.title}
              </p>
            </Link>
          );
        })}
      </div>
    </PanelSection>
  );
}

/* ───────────────────────── Boutique ───────────────────────── */

export function ShopRow({ products, clubSlug }: { products: ShopProduct[]; clubSlug: string }) {
  const { locale } = useLocale();
  if (products.length === 0) return null;
  const bgs = ["var(--club, #a50044)", NAVY_CARD, "#d99b00"];
  return (
    <PanelSection className="border-t border-border">
      <CenterTitle title={locale === "fr" ? "Boutique officielle" : "Official store"} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
        {products.slice(0, 3).map((p, i) => (
          <Link
            key={p.id}
            href={`/clubs/${clubSlug}/boutique`}
            className="group relative aspect-[4/3] md:aspect-[4/5] lg:aspect-[4/4.2] rounded-2xl overflow-hidden text-white"
            style={{ background: bgs[i % bgs.length] }}
          >
            <Image
              src={assetUrl(p.image) || "/images/shop/jag-jersey.jpg"}
              alt={p.name[locale]}
              fill
              className="object-cover mix-blend-luminosity opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            {p.isNew && (
              <span
                className="absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-black uppercase text-[#0d0d3b]"
                style={{ background: YELLOW }}
              >
                {locale === "fr" ? "Nouveau" : "New"}
              </span>
            )}
            <div className="absolute bottom-0 p-5">
              <p className="font-display font-black uppercase text-2xl leading-tight">{p.name[locale]}</p>
              <p className="mt-1 text-sm font-semibold flex items-center gap-2">
                {p.price}
                {p.oldPrice && <span className="line-through text-white/60 text-xs">{p.oldPrice}</span>}
              </p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link
          href={`/clubs/${clubSlug}/boutique`}
          className="inline-flex rounded-lg px-8 py-3 text-sm font-extrabold uppercase tracking-wide text-[#0d0d3b] hover:brightness-95"
          style={{ background: YELLOW }}
        >
          {locale === "fr" ? "Voir la boutique" : "Visit the store"}
        </Link>
      </div>
    </PanelSection>
  );
}

/* ───────────────────────── Bannière d'adhésion ───────────────────────── */

export function MembershipBanner({
  title,
  text,
  cta,
  href,
  image,
}: {
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string;
}) {
  return (
    <div className="px-4 sm:px-8 lg:px-12 pb-10 md:pb-14">
      <div className="relative rounded-3xl overflow-hidden text-white" style={{ background: NAVY }}>
        <Image src={image} alt="" fill className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d3b] via-[#0d0d3b]/80 to-transparent" />
        <div className="relative px-6 sm:px-12 py-14 md:py-20">
          <h2 className="font-display font-black uppercase text-4xl md:text-6xl leading-[0.95] max-w-2xl mb-4">{title}</h2>
          <p className="text-white/75 max-w-xl mb-8">{text}</p>
          <Link
            href={href}
            className="inline-flex items-center gap-2 rounded-lg px-8 py-3 text-sm font-extrabold uppercase tracking-wide text-[#0d0d3b] hover:brightness-95"
            style={{ background: YELLOW }}
          >
            {cta} <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Joueurs ───────────────────────── */

export function PlayersCarousel({ players, href }: { players: ClubPlayerApiModel[]; href: string }) {
  const { locale } = useLocale();
  const [ref, api] = useEmblaCarousel({ align: "start", dragFree: true });
  if (players.length === 0) return null;
  return (
    <div className="px-4 sm:px-8 lg:px-12 pb-10 md:pb-14">
      <div className="rounded-3xl text-white px-4 sm:px-8 py-10 md:py-14" style={{ background: NAVY }}>
        <CenterTitle
          dark
          title={locale === "fr" ? "Joueurs" : "Players"}
          right={<ArrowButtons dark onPrev={() => api?.scrollPrev()} onNext={() => api?.scrollNext()} />}
        />
        <div ref={ref} className="overflow-hidden">
          <div className="flex gap-4">
            {players.map((p) => (
              <Link
                key={p.id}
                href={href}
                className="group relative flex-[0_0_60%] sm:flex-[0_0_32%] lg:flex-[0_0_23%] aspect-[3/4] rounded-2xl overflow-hidden"
                style={{ background: NAVY_CARD }}
              >
                <PlayerPhoto src={assetUrl(p.photo)} name={`${p.first_name} ${p.last_name}`} variant="fill" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                <span className="absolute top-2 right-4 font-display font-black text-6xl text-white/85 leading-none">
                  {p.number}
                </span>
                <div className="absolute bottom-0 p-4">
                  <p className="text-xs uppercase tracking-widest text-white/60">{p.position}</p>
                  <p className="font-display font-black uppercase text-xl leading-tight">
                    {p.first_name} <span style={{ color: YELLOW }}>{p.last_name}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Résultats ───────────────────────── */

export function ResultsStrip({ results, club, clubSlug, title }: { results: ClubMatch[]; club: string; clubSlug: string; title?: string }) {
  const { locale } = useLocale();
  if (results.length === 0) return null;
  return (
    <PanelSection className="border-t border-border">
      <CenterTitle
        title={title ?? (locale === "fr" ? "Derniers résultats" : "Latest results")}
        right={
          <PillLink href={`/clubs/${clubSlug}/resultats`}>
            {locale === "fr" ? "Tous les résultats" : "All results"} <ArrowRight size={14} />
          </PillLink>
        }
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.slice(0, 3).map((m) => {
          const win = (m.scoreClub ?? 0) > (m.scoreAdv ?? 0);
          const draw = m.scoreClub === m.scoreAdv;
          return (
            <div key={m.id} className="rounded-2xl overflow-hidden border border-border">
              <div className="px-5 py-4" style={{ background: NAVY_CARD }}>
                <p className="text-[11px] text-white/60 uppercase tracking-wide mb-3 text-center">
                  {m.competition} · {fmtDate(m.date, locale, { day: "numeric", month: "short" })}
                </p>
                <div className="flex items-center justify-between gap-3 text-white">
                  <span className="font-display font-bold uppercase text-lg truncate">{club}</span>
                  <span className="rounded-lg bg-white text-[#0d0d3b] px-3 py-1 text-2xl font-black tabular-nums shrink-0 font-display">
                    {m.scoreClub ?? "-"} - {m.scoreAdv ?? "-"}
                  </span>
                  <span className="font-display font-bold uppercase text-lg truncate text-right">{m.adversaire}</span>
                </div>
              </div>
              <p
                className={`px-5 py-3 text-[11px] font-black uppercase tracking-widest text-center ${
                  draw ? "text-muted-foreground" : win ? "text-[#167A42]" : "text-destructive"
                }`}
              >
                {draw
                  ? locale === "fr" ? "Match nul" : "Draw"
                  : win
                    ? locale === "fr" ? "Victoire" : "Win"
                    : locale === "fr" ? "Défaite" : "Loss"}
              </p>
            </div>
          );
        })}
      </div>
    </PanelSection>
  );
}

/* ───────────────────────── Palmarès ───────────────────────── */

export function PalmaresStrip({ palmares, href }: { palmares: Palmares[]; href: string }) {
  const { locale } = useLocale();
  if (palmares.length === 0) return null;

  const groups = new Map<string, number>();
  palmares.forEach((p) => groups.set(p.competition, (groups.get(p.competition) ?? 0) + 1));
  const items = [...groups.entries()].slice(0, 4);

  return (
    <PanelSection className="border-t border-border">
      <CenterTitle
        title={locale === "fr" ? "Palmarès" : "Honours"}
        right={
          <PillLink href={href}>
            {locale === "fr" ? "Voir tout" : "See all"} <ArrowRight size={14} />
          </PillLink>
        }
      />
      <div className="flex flex-wrap justify-center gap-4">
        {items.map(([name, count]) => (
          <div key={name} className="rounded-2xl border border-border p-6 text-center w-[calc(50%-0.5rem)] md:w-[calc(25%-0.75rem)]">
            <Trophy className="mx-auto mb-3 text-club" size={28} />
            <p className="font-display font-black text-6xl leading-none tabular-nums">{count}</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{name}</p>
          </div>
        ))}
      </div>
    </PanelSection>
  );
}

export type { NewsArticle, CSSProperties };
