"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Quote } from "lucide-react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import { SiteFooter } from "@/components/Footer";
import { CLUB_FALLBACK } from "@/lib/club-brand";
import { useLocale } from "@/lib/locale-context";
import { fetchPortalHome, assetUrl, type ClubApiModel, type PortalHome } from "@/lib/api";
import { HeroCarousel, NextMatchSection, Panel, PanelSection, CenterTitle, ResultsStrip, StoriesRow, TicketTiles } from "@/components/home/sections";

const FALLBACK_LOGO: Record<string, string> = {
    jag: "/images/jag-logo.png",
    atletico: "/images/atletico-logo.png",
};
const FALLBACK_HERO: Record<string, string> = {
    jag: "/images/jag-hero.png",
    atletico: "/images/atletico-hero.png",
};

type HomeClub = {
    id: string;
    nom: string;
    acronyme: string;
    ville: string;
    logo: string;
    hero: string;
    couleurPrimaire: string;
    description: string;
    stats: { label: { fr: string; en: string }; value: string | number }[];
};

function toHomeClub(club: ClubApiModel, locale: "fr" | "en"): HomeClub {
    const foundedYear = club.founded_at ? new Date(club.founded_at).getFullYear() : undefined;

    return {
        id: club.slug,
        nom: club.name,
        acronyme: club.acronym ?? club.name,
        ville: club.city ?? "",
        logo: club.logo || FALLBACK_LOGO[club.slug] || "/images/jag-logo.png",
        hero: club.hero || FALLBACK_HERO[club.slug] || "/images/jag-hero.png",
        couleurPrimaire: club.primary_color || "#CC0000",
        description: (locale === "en" ? club.description_en : club.description) || club.description || "",
        stats: [
            { label: { fr: "Fondation", en: "Founded" }, value: foundedYear ?? "—" },
            { label: { fr: "Joueurs", en: "Players" }, value: club.stats ? `${club.stats.players_count}+` : "—" },
            { label: { fr: "Équipes", en: "Squads" }, value: club.stats?.teams_count ?? "—" },
            { label: { fr: "Ville", en: "City" }, value: club.city ?? "—" },
        ],
    };
}

const CATEGORIES = ["cadets", "juniors", "seniors"] as const;

export default function HomePage() {
    const { locale, t } = useLocale();
    const [portal, setPortal] = useState<PortalHome | null>(null);
    const [clubs, setClubs] = useState<HomeClub[]>([]);

    useEffect(() => {
        let cancelled = false;
        fetchPortalHome()
            .then((data) => {
                if (cancelled) return;
                setPortal(data);
                setClubs(data.clubs.map((club) => toHomeClub(club, locale)));
            })
            .catch(() => {
                if (cancelled) return;
                setClubs(
                    Object.entries(CLUB_FALLBACK).map(([id, b]) => ({
                        id, nom: b.nom, acronyme: b.acronyme, ville: "Conakry", logo: b.logo, hero: b.hero,
                        couleurPrimaire: b.color, description: "",
                        stats: [],
                    }))
                );
            });
        return () => {
            cancelled = true;
        };
    }, [locale]);

    return (
        <div className="min-h-screen site-bg" style={{ "--club": "#CC0000" } as CSSProperties}>
            <Navbar />

            <HeroCarousel
                fallbackImage="/images/jag-hero.png"
                fallbackTitle={t.home.heroTitle}
                slides={(portal?.featured_news ?? []).map((a) => ({
                    id: a.id,
                    title: a.titre,
                    category: a.categorie,
                    date: a.datePublication,
                    image: a.image,
                    club: a.club,
                    href: `/clubs/${a.club?.slug ?? "jag"}/actualites`,
                }))}
            />

            <div className="-mt-6 relative">
            <Panel>
            {portal?.upcoming_matches?.length ? (
                <NextMatchSection
                    matches={portal.upcoming_matches}
                    clubSlug={portal.upcoming_matches[0].club?.slug ?? "jag"}
                    promoImage={clubs[0]?.hero ?? "/images/jag-hero.png"}
                    fallbackClub={{ slug: clubs[0]?.id ?? "jag", name: clubs[0]?.nom ?? "", acronym: clubs[0]?.acronyme, logo: clubs[0]?.logo }}
                />
            ) : null}

            <TicketTiles
                title={locale === "fr" ? "Billets & boutique" : "Tickets & store"}
                tiles={clubs.flatMap((c) => [
                    { label: `${t.nav.billets} ${c.acronyme}`, href: `/clubs/${c.id}/billets`, image: c.hero },
                    { label: `${t.nav.boutique} ${c.acronyme}`, href: `/clubs/${c.id}/boutique`, image: c.hero },
                    { label: `${t.nav.calendrier} ${c.acronyme}`, href: `/clubs/${c.id}/calendrier`, image: c.hero },
                    { label: `${t.nav.classement} ${c.acronyme}`, href: `/clubs/${c.id}/classement`, image: c.hero },
                ])}
            />

            {/* ── Message du Président ────────────────────────── */}
            <PanelSection className="border-t border-border">
                <div className="max-w-5xl mx-auto">
                    <div
                        className="relative overflow-hidden rounded-[2rem] text-white grid md:grid-cols-[19rem_1fr]"
                        style={{ background: "linear-gradient(135deg,#0d0d3b 0%,#1b1b4f 60%,color-mix(in srgb,var(--club,#CC0000) 45%,#1b1b4f) 100%)" }}
                    >
                        <Quote aria-hidden className="absolute -top-4 right-6 w-40 h-40 text-white/[0.06] rotate-180" strokeWidth={1.5} />

                        {/* Portrait */}
                        <div className="relative h-80 md:h-auto md:min-h-[26rem] overflow-hidden bg-[#10103a]">
                            <Image
                                src="/images/president.png"
                                alt="Moussa TOURE, Président"
                                fill
                                className="object-cover object-bottom scale-[1.35] origin-bottom"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d3b]/70 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#1b1b4f]/60" />
                        </div>

                        {/* Texte */}
                        <div className="relative flex flex-col justify-center gap-6 p-7 sm:p-10 md:p-12">
                            <div className="flex items-center gap-3">
                                <span className="w-10 h-1 rounded-full" style={{ background: "#fcc22b" }} />
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                                    {locale === "fr" ? "Message du Président" : "Message from the President"}
                                </p>
                            </div>

                            <blockquote className="font-display font-black uppercase leading-[0.98] tracking-tight text-3xl sm:text-4xl lg:text-5xl text-balance">
                                &ldquo;{locale === "fr"
                                    ? "La stagnation mène à l’oubli ; c’est à travers l’action et la collaboration que nous façonnerons l’avenir du football guinéen."
                                    : "Stagnation leads to oblivion; it is through action and collaboration that we will shape the future of Guinean football."}&rdquo;
                            </blockquote>

                            <p className="text-sm md:text-base leading-relaxed text-white/70 max-w-xl">
                                {locale === "fr"
                                    ? "C’est avec une immense fierté que je dirige ces deux institutions de football. Mon ambition est de moderniser le football guinéen, en favorisant des collaborations mutuellement bénéfiques. Je reste à l’écoute et disponible à tout moment."
                                    : "I am immensely proud to lead these two football institutions. My ambition is to modernise Guinean football through mutually beneficial partnerships. I remain attentive and available at all times."}
                            </p>

                            <div className="flex items-center gap-4 pt-2 border-t border-white/10">
                                <div className="pt-4">
                                    <p className="font-display font-black uppercase text-2xl leading-none">Moussa TOURE</p>
                                    <p className="mt-1.5 text-xs uppercase tracking-widest" style={{ color: "#fcc22b" }}>
                                        {locale === "fr" ? "Le Président" : "The President"} · Guinée Football Clubs
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </PanelSection>

            {/* ── Club cards ──────────────────────────────────── */}
            <PanelSection className="border-t border-border">
                <CenterTitle title={t.home.ourClubs} />

                <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {clubs.map((club) => (
                        <div
                            key={club.id}
                            className="group bg-card border border-border rounded-3xl overflow-hidden hover:border-club/50 hover:shadow-xl transition-all duration-300"
                            style={{ "--club": club.couleurPrimaire } as CSSProperties}
                        >
                            {/* Hero image */}
                            <div className="relative h-40 sm:h-44 overflow-hidden">
                                <Image
                                    src={club.hero}
                                    alt={club.nom}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                                <div className="scoreboard-tile absolute inset-x-0 bottom-0 h-[3px]" aria-hidden />
                                <div className="absolute bottom-4 left-4 flex items-end gap-3">
                                    <Image
                                        src={club.logo}
                                        alt={club.nom}
                                        width={48}
                                        height={48}
                                        className="rounded-full border-2 border-white object-cover shadow"
                                    />
                                    <div>
                                        <p className="font-display text-white font-black text-xl uppercase leading-tight">{club.acronyme}</p>
                                        <p className="text-white/60 text-xs">{club.ville}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 sm:p-6">
                                <h3 className="font-display font-black text-foreground text-lg uppercase mb-1.5">{club.nom}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">
                                    {club.description}
                                </p>

                                {/* Stats */}
                                <div className="grid grid-cols-4 gap-1.5 mb-5">
                                    {club.stats.map((s) => (
                                        <div key={s.label.fr} className="text-center bg-muted rounded-xl py-2 px-1">
                                            <p className="font-display font-black text-base text-foreground leading-none mb-1 tabular-nums">{s.value}</p>
                                            <p className="text-[11px] text-muted-foreground truncate">{s.label[locale]}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Category links */}
                                <div className="flex flex-wrap gap-1.5 mb-4">
                                    {CATEGORIES.map((cat) => (
                                        <Link
                                            key={cat}
                                            href={`/clubs/${club.id}/equipe/${cat}`}
                                            className="text-xs font-bold uppercase px-3 py-1.5 rounded-full border border-club/40 text-club hover:bg-club hover:text-white hover:border-club transition-colors"
                                        >
                                            {t.categories[cat.charAt(0).toUpperCase() + cat.slice(1) as keyof typeof t.categories]}
                                        </Link>
                                    ))}
                                </div>

                                <Link
                                    href={`/clubs/${club.id}`}
                                    className="flex items-center justify-center w-full py-3 rounded-xl font-display font-bold text-sm uppercase tracking-wide transition-opacity hover:opacity-90 text-white bg-club"
                                >
                                    {t.home.viewClub} &rarr;
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </PanelSection>

            <StoriesRow
                title="Stories"
                fallbackImage="/images/jag-hero.png"
                items={(portal?.featured_news ?? []).slice(4).map((a) => ({
                    id: a.id,
                    title: a.titre,
                    image: a.image,
                    date: a.datePublication,
                    href: `/clubs/${a.club?.slug ?? "jag"}/actualites`,
                }))}
            />

            {clubs.map((c) => {
                const rs = (portal?.latest_results ?? []).filter((m) => m.club?.slug === c.id);
                if (rs.length === 0) return null;
                return (
                    <div key={c.id} style={{ "--club": c.couleurPrimaire } as CSSProperties}>
                        <ResultsStrip title={`${locale === "fr" ? "Derniers résultats" : "Latest results"} · ${c.acronyme}`} results={rs} club={c.acronyme} clubSlug={c.id} />
                    </div>
                );
            })}
            </Panel>
            </div>

            <SiteFooter />
        </div>
    );
}
