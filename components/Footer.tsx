"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { assetUrl, fetchFooter, type FooterData } from "@/lib/api";
import { useLocale } from "@/lib/locale-context";
import { getClubMenuItems } from "@/lib/club-nav";
import { CLUB_FALLBACK, type ClubBrand } from "@/lib/club-brand";

const YEAR = new Date().getFullYear();
const YELLOW = "#fcc22b";

const SOCIAL_ICONS = {
  facebook: Facebook,
  youtube: Youtube,
  instagram: Instagram,
  x: Twitter,
} as const;

/* ───────────────────────── Shared footer body ───────────────────────── */

type Col = { title: string; links: { label: string; href: string }[] };

function FooterBody({
  slug,
  color,
  brandName,
  brandShort,
  logo,
}: {
  slug?: string;
  color: string;
  brandName: string;
  brandShort: string;
  logo: string;
}) {
  const { locale, t } = useLocale();
  const [data, setData] = useState<FooterData | null>(null);

  useEffect(() => {
    let active = true;
    fetchFooter(slug).then((d) => active && setData(d));
    return () => {
      active = false;
    };
  }, [slug]);

  const fr = locale === "fr";
  const clubs =
    data?.clubs?.length
      ? data.clubs
      : Object.entries(CLUB_FALLBACK).map(([s, b]) => ({ slug: s, name: b.nom, acronym: b.acronyme, logo: b.logo }));
  const scope = slug ? clubs.filter((c) => c.slug === slug) : clubs;

  const PLURAL: Record<string, string> = fr
    ? { Gardien: "Gardiens", "Défenseur": "Défenseurs", Milieu: "Milieux", Attaquant: "Attaquants" }
    : { Gardien: "Goalkeepers", "Défenseur": "Defenders", Milieu: "Midfielders", Attaquant: "Forwards" };

  const squadCols: Col[] = (data?.squad ?? []).map((col) => ({
    title: PLURAL[col.title] ?? col.title,
    links: col.players.map((p) => ({
      label: p.name,
      href: `/clubs/${col.club ?? slug}/equipe/seniors`,
    })),
  }));

  const productLinks: Col = {
    title: fr ? "Produits & billets" : "Products & tickets",
    links: scope.flatMap((c) => [
      { label: `${t.nav.billets} ${c.acronym ?? c.name}`, href: `/clubs/${c.slug}/billets` },
      { label: `${t.nav.boutique} ${c.acronym ?? c.name}`, href: `/clubs/${c.slug}/boutique` },
    ]),
  };

  const clubLinks: Col = slug
    ? { title: "Club", links: getClubMenuItems(slug, t).filter((i) => !i.href.endsWith(slug)) }
    : { title: fr ? "Nos clubs" : "Our clubs", links: clubs.map((c) => ({ label: c.name, href: `/clubs/${c.slug}` })) };

  const columns = [...squadCols, productLinks, clubLinks];

  const socials = (data?.social ?? []).flatMap((s) =>
    (Object.entries(s.links) as [keyof typeof SOCIAL_ICONS, string | undefined][])
      .filter(([k, v]) => v && k in SOCIAL_ICONS)
      .map(([k, v]) => ({ key: `${s.club}-${k}`, href: v as string, Icon: SOCIAL_ICONS[k], label: `${s.club} — ${k}` })),
  );

  return (
    <footer className="site-bg text-white" style={{ "--club": color } as CSSProperties}>
      <div className="max-w-[1900px] mx-auto px-4 sm:px-6 pt-10 md:pt-14">
        {/* Institutions & clubs */}
        <div className="mt-4 text-center">
          <p className="font-display text-[1.65rem] font-bold leading-none">{fr ? "Institutions et clubs" : "Institutions & clubs"}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-24 gap-y-10">
            <Image src="/images/FGF-Logo.png" alt="FGF" width={100} height={100} className="h-24 w-auto object-contain" />
            {clubs.map((c) => (
              <Link key={c.slug} href={`/clubs/${c.slug}`} className="flex items-center gap-3 opacity-90 hover:opacity-100 transition-opacity">
                <Image
                  src={assetUrl(c.logo) || "/images/jag-logo.png"}
                  alt={c.name}
                  width={100}
                  height={100}
                  className="w-24 h-24 rounded-full object-cover bg-white/5"
                />
                <span className="font-display font-black uppercase text-4xl leading-[0.95] text-left max-w-[13rem]">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Social */}
        {socials.length > 0 && (
          <div className="mt-20 text-center">
            <p className="font-display text-[1.65rem] font-bold leading-none">{fr ? "Suivez-nous sur les réseaux sociaux" : "Follow us on social media"}</p>
            <div className="mt-8 flex items-center justify-center gap-12 sm:gap-16">
              {socials.map(({ key, href, Icon, label }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors"
                >
                  <Icon size={34} />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Columns */}
        <nav
          className="mt-24 grid gap-x-8 gap-y-14 grid-cols-2 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr"
          aria-label="Footer"
        >
          {columns.map((col) => (
            <div key={col.title} className="min-w-0">
              <p className="font-display text-2xl font-bold leading-none mb-10">{col.title}</p>
              <ul className="flex flex-col gap-4 text-[17px] leading-6 text-white/70">
                {col.links.map((l, i) => (
                  <li key={`${l.href}-${i}`}>
                    <Link href={l.href} className="hover:text-white transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Brand row */}
        <div className="mt-24 flex items-center justify-between gap-4">
          <Link href={slug ? `/clubs/${slug}` : "/"} className="flex items-center gap-3">
            <Image src={assetUrl(logo) || logo} alt={brandName} width={56} height={56} className="w-14 h-14 rounded-full object-cover" />
            <span className="font-display font-black uppercase text-4xl leading-none tracking-tight">{brandName}</span>
          </Link>
          <span className="font-display font-black uppercase text-4xl leading-none tracking-tight hidden sm:block" style={{ color: YELLOW }}>
            {brandShort}
          </span>
        </div>
      </div>

      <div className="max-w-[1900px] mx-auto px-4 sm:px-6 py-8 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[17px] text-white/65">
        <p>
          <span className="font-bold text-white/80">&copy; {YEAR} {brandName}</span> — {t.footer.rights}
        </p>
        <p>{t.footer.city}</p>
      </div>
    </footer>
  );
}

/** Site-wide footer for the homepage: both clubs under the FGF umbrella. */
export function SiteFooter() {
  return (
    <FooterBody
      color="#CC0000"
      brandName="Guinée Football Clubs"
      brandShort="JAG · Atlético"
      logo="/images/FGF-Logo.png"
    />
  );
}

/** Per-club footer: trophies, squad by position, products and club links. */
export function ClubFooter({ club, clubId }: { club: ClubBrand; clubId: string }) {
  return (
    <FooterBody
      slug={clubId}
      color={club.color}
      brandName={club.nom}
      brandShort={club.acronyme}
      logo={club.logo}
    />
  );
}
