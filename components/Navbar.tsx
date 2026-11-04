"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, Menu, Moon, Sun, Ticket, User, X } from "lucide-react";
import { useTheme } from "next-themes";
import { Flag } from "@/components/Flag";
import { useLocale } from "@/lib/locale-context";
import { CLUB_FALLBACK } from "@/lib/club-brand";
import { assetUrl, fetchClubsWithTeams } from "@/lib/api";
import { getClubMenuItems, TEAM_CATEGORIES } from "@/lib/club-nav";

type NavClub = { id: string; nom: string; acronyme: string; logo: string; color: string; colorDark: string };

const NAVY = "#0d0d3b";
const YELLOW = "#fcc22b";

/* ───────────────────────── Sous-menus (desktop) ───────────────────────── */

function NavDropdown({
  label,
  children,
  align = "left",
  style,
  leading,
  width = "w-[21rem]",
}: {
  label: string;
  children: ReactNode;
  align?: "left" | "right";
  style?: CSSProperties;
  leading?: ReactNode;
  width?: string;
}) {
  return (
    <div className="relative group h-full flex items-center" style={style}>
      <button className="flex items-center gap-2 font-display font-bold uppercase text-xl tracking-tight text-foreground h-full">
        {leading}
        {label}
        <ChevronDown size={13} className="opacity-70 group-hover:rotate-180 group-focus-within:rotate-180 transition-transform duration-200" />
      </button>

      <div
        className={`absolute top-full pt-3 ${align === "right" ? "right-0" : "left-0"} ${width} opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 transition-all duration-200 z-50`}
      >
        <div className="relative rounded-2xl border border-border bg-popover text-popover-foreground shadow-[0_20px_50px_-12px_rgba(13,13,59,0.35)]">
          {/* encoche */}
          <span
            aria-hidden
            className={`absolute -top-[7px] ${align === "right" ? "right-10" : "left-10"} w-3.5 h-3.5 rotate-45 rounded-tl-[3px] bg-popover border-l border-t border-border`}
          />
          {/* liseré aux couleurs du club */}
          <span aria-hidden className="absolute inset-x-6 top-0 h-[3px] rounded-b-full bg-club" />
          <div className="relative p-2.5 pt-3.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Ligne de menu : logo du club, titre, sous-titre et flèche animée. */
function MenuItem({
  href,
  title,
  subtitle,
  logo,
  color,
}: {
  href: string;
  title: string;
  subtitle?: string;
  logo?: string;
  color?: string;
}) {
  return (
    <Link
      href={href}
      style={{ "--club": color } as CSSProperties}
      className="group/item flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted"
    >
      {logo && (
        <Image
          src={assetUrl(logo) || logo}
          alt=""
          width={40}
          height={40}
          className="w-10 h-10 rounded-full object-cover bg-muted ring-1 ring-border shrink-0"
        />
      )}
      <span className="min-w-0 flex flex-col leading-tight">
        <span className="font-bold text-[15px] text-foreground group-hover/item:text-club transition-colors truncate">{title}</span>
        {subtitle && <span className="text-xs text-muted-foreground truncate mt-0.5">{subtitle}</span>}
      </span>
      <ArrowRight
        size={16}
        className="ml-auto shrink-0 text-club opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-200"
      />
    </Link>
  );
}

function PlainLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group/link flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-club"
    >
      {children}
      <ArrowRight size={13} className="opacity-0 -translate-x-1 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all" />
    </Link>
  );
}

function ClubDropdown({ club, t, fr }: { club: NavClub; t: ReturnType<typeof useLocale>["t"]; fr: boolean }) {
  const items = getClubMenuItems(club.id, t);
  return (
    <NavDropdown
      label={club.acronyme}
      align="right"
      width="w-[27rem]"
      style={{ "--club": club.color } as CSSProperties}
      leading={<Image src={assetUrl(club.logo) || club.logo} alt="" width={30} height={30} className="rounded-full object-cover" />}
    >
      <Link
        href={`/clubs/${club.id}`}
        className="group/head flex items-center gap-3.5 rounded-xl px-3 py-3 bg-muted/60 hover:bg-muted transition-colors mb-2"
      >
        <Image src={assetUrl(club.logo) || club.logo} alt="" width={44} height={44} className="w-11 h-11 rounded-full object-cover ring-1 ring-border" />
        <span className="min-w-0 leading-tight">
          <span className="block font-display font-black uppercase text-lg truncate">{club.nom}</span>
          <span className="block text-xs text-muted-foreground">{fr ? "Page d'accueil du club" : "Club home"}</span>
        </span>
        <ArrowRight size={16} className="ml-auto text-club opacity-0 -translate-x-2 group-hover/head:opacity-100 group-hover/head:translate-x-0 transition-all" />
      </Link>

      <div className="grid grid-cols-2 gap-2 px-1 pb-1">
        <div>
          <p className="eyebrow px-3 pt-1 pb-1.5">{fr ? "Le club" : "The club"}</p>
          {items.map((i) => (
            <PlainLink key={i.href} href={i.href}>
              {i.label}
            </PlainLink>
          ))}
        </div>
        <div>
          <p className="eyebrow px-3 pt-1 pb-1.5">{t.club.ourTeams}</p>
          {TEAM_CATEGORIES.map((c) => (
            <PlainLink key={c} href={`/clubs/${club.id}/equipe/${c}`}>
              {t.nav[c]}
            </PlainLink>
          ))}
        </div>
      </div>
    </NavDropdown>
  );
}

/* ───────────────────────── Sélecteur de langue ───────────────────────── */

function LangSwitch({ locale, setLocale }: { locale: "fr" | "en"; setLocale: (l: "fr" | "en") => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const options: { code: "fr" | "en"; label: string }[] = [
    { code: "fr", label: "Français" },
    { code: "en", label: "English" },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Langue / Language"
        className="h-10 pl-2 pr-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center gap-2 text-sm font-bold"
      >
        <Flag code={locale} className="w-6 h-6" />
        <span>{locale.toUpperCase()}</span>
        <ChevronDown size={13} className={`opacity-70 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full mt-3 w-48 rounded-2xl border border-border bg-popover text-popover-foreground p-1.5 shadow-[0_20px_50px_-12px_rgba(13,13,59,0.45)] z-[60]"
        >
          {options.map((o) => (
            <button
              key={o.code}
              role="option"
              aria-selected={locale === o.code}
              onClick={() => {
                setLocale(o.code);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-muted ${
                locale === o.code ? "bg-muted" : ""
              }`}
            >
              <Flag code={o.code} className="w-7 h-7" />
              <span>{o.label}</span>
              {locale === o.code && <Check size={15} className="ml-auto text-club" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Navbar ───────────────────────── */

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLocale();
  const [mounted, setMounted] = useState(false);
  const [clubs, setClubs] = useState<NavClub[]>([]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let cancelled = false;
    fetchClubsWithTeams()
      .catch(() => [])
      .then((data) => {
        if (cancelled) return;
        if (data.length === 0) {
          setClubs(
            Object.entries(CLUB_FALLBACK).map(([id, b]) => ({
              id,
              nom: b.nom,
              acronyme: b.acronyme,
              logo: b.logo,
              color: b.color,
              colorDark: b.colorDark,
            })),
          );
          return;
        }
        setClubs(
          data.map((club) => ({
            id: club.slug,
            nom: club.name,
            acronyme: club.acronym ?? club.name,
            logo: club.logo || CLUB_FALLBACK[club.slug]?.logo || "/images/jag-logo.png",
            color: club.primary_color || "#CC0000",
            colorDark: club.secondary_color || "#8F0000",
          })),
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fr = locale === "fr";
  const first = clubs[0];
  const stripe = clubs.length >= 2 ? `linear-gradient(90deg, ${clubs[0].color} 50%, ${clubs[1].color} 50%)` : first?.color ?? "#CC0000";
  const roundBtn =
    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold bg-white/10 hover:bg-white/20 transition-colors";

  const clubSection = (
    label: string,
    seg: string,
    subtitle: { fr: string; en: string },
    titleOf: (c: NavClub) => string,
  ) => (
    <NavDropdown label={label}>
      {clubs.map((c) => (
        <MenuItem
          key={c.id}
          href={`/clubs/${c.id}/${seg}`}
          title={titleOf(c)}
          subtitle={fr ? subtitle.fr : subtitle.en}
          logo={c.logo}
          color={c.color}
        />
      ))}
    </NavDropdown>
  );

  return (
    <header className="relative z-50">
      {/* ── Top bar ───────────────────────────────────── */}
      <div style={{ background: NAVY }} className="text-white">
        <div className="max-w-[1500px] mx-auto pl-24 md:pl-48 pr-4 sm:pr-6 h-16 md:h-20 flex items-center justify-between gap-3">
          <Link
            href={first ? `/clubs/${first.id}/billets` : "/"}
            className="hidden sm:flex items-center gap-2.5 rounded-full px-4 py-2.5 text-xs md:text-sm font-bold bg-[#1b2a6b] hover:bg-[#233585] transition-colors"
          >
            <Ticket size={16} />
            <span>{fr ? "Ne manquez pas les prochains matchs !" : "Don't miss the next games!"}</span>
            <span style={{ color: YELLOW }} className="uppercase">
              {fr ? "Billets" : "Buy tickets"}
            </span>
          </Link>
          <span className="hidden min-[460px]:block sm:hidden min-w-0 truncate whitespace-nowrap font-display font-black uppercase text-base tracking-tight">
            Guinée Football Clubs
          </span>

          <div className="flex items-center gap-2 md:gap-3 ml-auto shrink-0">
            <Link href="/admin/login" className="hidden md:flex items-center gap-2 pr-2 text-sm font-bold hover:opacity-80">
              <span className="w-10 h-10 rounded-full bg-[#1b2a6b] flex items-center justify-center">
                <User size={18} />
              </span>
              {fr ? "Connexion" : "Login"}
            </Link>
            {first && (
              <Link
                href={`/clubs/${first.id}/boutique`}
                className="hidden lg:flex items-center rounded-md px-6 py-3 text-sm font-bold text-[#0d0d3b] hover:brightness-95 transition"
                style={{ background: YELLOW }}
              >
                {t.nav.boutique}
              </Link>
            )}
            <LangSwitch locale={locale} setLocale={setLocale} />
            {mounted && (
              <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className={roundBtn} aria-label="Toggle theme">
                {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            )}
            <button
              className={`md:hidden ${roundBtn}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Main nav (white) ──────────────────────────── */}
      <div className="relative bg-card text-foreground">
        <Link
          href="/"
          aria-label="Accueil"
          className="absolute left-4 md:left-12 -top-10 md:-top-[3.25rem] z-10 drop-shadow-lg"
        >
          <Image src="/images/FGF-Logo.png" alt="FGF" width={110} height={110} className="w-[4.5rem] h-[4.5rem] md:w-[6.5rem] md:h-[6.5rem] object-contain" priority />
        </Link>

        <div className="max-w-[1500px] mx-auto pl-24 md:pl-48 pr-4 sm:pr-6 h-14 md:h-20 hidden md:flex items-center justify-between">
          <nav className="flex items-center gap-9 h-full">
            {clubSection(t.nav.billets, "billets", { fr: "Réserver vos places", en: "Book your seats" }, (c) => `${t.nav.billets} ${c.acronyme}`)}
            {clubSection(t.nav.boutique, "boutique", { fr: "Maillots et accessoires", en: "Kits and accessories" }, (c) => `${t.nav.boutique} ${c.acronyme}`)}
            {clubSection(t.nav.actualites, "actualites", { fr: "Les dernières nouvelles", en: "Latest news" }, (c) => `${t.nav.actualites} ${c.acronyme}`)}
          </nav>

          <nav className="flex items-center gap-9 h-full">
            {clubs.map((club) => (
              <ClubDropdown key={club.id} club={club} t={t} fr={fr} />
            ))}
          </nav>
        </div>

        {/* mobile spacer so the overlapping logo has room */}
        <div className="md:hidden h-9" />

        {/* split stripe */}
        <div className="h-2" style={{ background: stripe }} aria-hidden />
      </div>

      {/* ── Mobile menu ───────────────────────────────── */}
      <div
        className={`md:hidden bg-card text-foreground border-b border-border overflow-y-auto transition-[max-height] duration-300 ease-in-out ${
          menuOpen ? "max-h-[80vh]" : "max-h-0"
        }`}
      >
        {clubs.map((club) => {
          const open = expanded === club.id;
          const items = getClubMenuItems(club.id, t);
          return (
            <div key={club.id} className="border-b border-border last:border-b-0" style={{ "--club": club.color } as CSSProperties}>
              <button
                onClick={() => setExpanded(open ? null : club.id)}
                className="w-full flex items-center justify-between px-5 py-4 font-display font-bold uppercase text-lg"
                aria-expanded={open}
              >
                <span className="flex items-center gap-3">
                  <Image src={assetUrl(club.logo) || club.logo} alt="" width={28} height={28} className="rounded-full object-cover" />
                  {club.nom}
                </span>
                <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <div className="bg-muted/50 pb-3">
                  {items.map((i) => (
                    <Link key={i.href} href={i.href} onClick={() => setMenuOpen(false)} className="block px-8 py-2.5 text-sm font-semibold">
                      {i.label}
                    </Link>
                  ))}
                  <p className="eyebrow px-5 pt-3 pb-1">{t.club.ourTeams}</p>
                  {TEAM_CATEGORIES.map((c) => (
                    <Link
                      key={c}
                      href={`/clubs/${club.id}/equipe/${c}`}
                      onClick={() => setMenuOpen(false)}
                      className="block px-8 py-2.5 text-sm text-muted-foreground"
                    >
                      {t.nav[c]}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <Link href="/admin/login" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-5 py-4 text-sm font-bold border-t border-border">
          <User size={16} /> {fr ? "Connexion" : "Login"}
        </Link>
      </div>
    </header>
  );
}
