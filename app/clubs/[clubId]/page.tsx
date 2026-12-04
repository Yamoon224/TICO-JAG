"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ClubFooter } from "@/components/Footer";
import { fetchClubHome, type ClubApiModel, type ClubHome } from "@/lib/api";
import {
  HeroCarousel, NextMatchSection, Panel, PalmaresStrip, PlayersCarousel,
  ResultsStrip, ShopRow, StoriesRow, TicketTiles, MembershipBanner,
} from "@/components/home/sections";
import { useLocale } from "@/lib/locale-context";

const CATEGORIES = ["Cadets", "Juniors", "Seniors"] as const;

export default function ClubPage() {
  const params = useParams<{ clubId: string }>();
  const { t, locale } = useLocale();
  const [home, setHome] = useState<ClubHome | null>(null);
  const club: ClubApiModel | null = home?.club ?? null;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function run() {
      try {
        setLoading(true);
        setError(null);
        const result = await fetchClubHome(params.clubId);

        if (mounted) {
          setHome(result);
        }
      } catch {
        if (mounted) {
          setError("Impossible de joindre l'API. Vérifiez que le serveur Laravel est démarré.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    run();

    return () => {
      mounted = false;
    };
  }, [params.clubId]);

  const teamCount = useMemo(() => {
    const map = new Map<string, number>();
    (club?.teams ?? []).forEach((team) => {
      map.set(team.category, (map.get(team.category) ?? 0) + 1);
    });

    return {
      Cadets: map.get("Cadets") ?? 0,
      Juniors: map.get("Juniors") ?? 0,
      Seniors: map.get("Seniors") ?? 0,
    };
  }, [club]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <p className="text-muted-foreground text-sm">Chargement du club...</p>
        </div>
      </div>
    );
  }

  if (!club || error) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <p className="text-xl font-black text-foreground mb-2">
              {error ? "Serveur inaccessible" : "Club introuvable"}
            </p>
            {error && (
              <>
                <p className="text-xs text-muted-foreground mb-3">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mb-3 rounded-full bg-foreground text-background px-5 py-2 text-sm font-semibold"
                >
                  Réessayer
                </button>
                <br />
              </>
            )}
            <Link href="/" className="text-sm font-semibold hover:underline text-jag">
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const clubVars = { "--club": club.primary_color || "#CC0000" } as CSSProperties;

  return (
    <div className="min-h-screen site-bg" style={clubVars}>
      <Navbar />

      <HeroCarousel
        fallbackImage={club.hero || "/images/jag-hero.png"}
        fallbackTitle={club.name}
        slides={(home?.featured_news ?? []).map((a) => ({
          id: a.id,
          title: a.titre,
          category: a.categorie,
          date: a.datePublication,
          image: a.image,
          href: `/clubs/${club.slug}/actualites`,
        }))}
      />

      <div className="-mt-6 relative">
      <Panel>
      <NextMatchSection
        matches={home?.upcoming_matches?.length ? home.upcoming_matches : home?.next_match ? [home.next_match] : []}
        clubSlug={club.slug}
        promoImage={club.hero || "/images/jag-hero.png"}
        fallbackClub={{ slug: club.slug, name: club.name, acronym: club.acronym, logo: club.logo || "/images/jag-logo.png" }}
      />

      <TicketTiles
        title={locale === "fr" ? `Billets ${club.acronym ?? club.name}` : `${club.acronym ?? club.name} tickets`}
        tiles={[
          { label: t.nav.billets, href: `/clubs/${club.slug}/billets`, image: club.hero },
          ...CATEGORIES.map((c) => ({
            label: t.categories[c],
            href: `/clubs/${club.slug}/equipe/${c.toLowerCase()}`,
            image: club.hero,
          })),
          { label: t.nav.boutique, href: `/clubs/${club.slug}/boutique`, image: home?.products?.[0]?.image ?? club.hero },
          { label: t.nav.classement, href: `/clubs/${club.slug}/classement`, image: club.hero },
          { label: t.nav.equipeType, href: `/clubs/${club.slug}/equipe-type`, image: club.hero },
          { label: t.nav.palmares, href: `/clubs/${club.slug}/palmares`, image: club.hero },
          { label: t.nav.photos, href: `/clubs/${club.slug}/photos`, image: club.hero },
        ]}
      />

      <StoriesRow
        title={locale === "fr" ? "Stories" : "Stories"}
        fallbackImage={club.hero || "/images/jag-hero.png"}
        items={(home?.featured_news ?? []).slice(4).map((a) => ({
          id: a.id,
          title: a.titre,
          image: a.image,
          date: a.datePublication,
          href: `/clubs/${club.slug}/actualites`,
        }))}
      />

      <ShopRow products={home?.products ?? []} clubSlug={club.slug} />

      <MembershipBanner
        image={club.hero || "/images/jag-hero.png"}
        title={locale === "fr" ? `Vivez ${club.acronym ?? club.name} de l'intérieur` : `Live ${club.acronym ?? club.name} from the inside`}
        text={locale === "fr" ? "Billets, boutique officielle, actualités et résultats : tout le club au même endroit." : "Tickets, official shop, news and results: the whole club in one place."}
        cta={t.nav.billets}
        href={`/clubs/${club.slug}/billets`}
      />

      <PlayersCarousel players={home?.players ?? []} href={`/clubs/${club.slug}/equipe/seniors`} />

      <ResultsStrip results={home?.latest_results ?? []} club={club.acronym ?? club.name} clubSlug={club.slug} />

      <PalmaresStrip palmares={home?.palmares ?? []} href={`/clubs/${club.slug}/palmares`} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">

        {/* ── About ────────────────────────────────────────── */}
        <section className="mb-16">
          <p className="eyebrow mb-2">{t.club.about}</p>
          <span className="section-rule mb-4" />
          <p className="text-muted-foreground leading-relaxed text-sm md:text-base max-w-2xl">
            {(locale === "en" ? club.description_en : club.description) || club.description || "Aucune description disponible pour ce club."}
          </p>
        </section>

        {/* ── Teams grid ───────────────────────────────────── */}
        <section>
          <p className="eyebrow mb-2">{t.club.ourTeams}</p>
          <span className="section-rule mb-6" />
          <div className="grid sm:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => {
              const playersCount = teamCount[cat];
              return (
                <Link
                  key={cat}
                  href={`/clubs/${club.slug}/equipe/${cat.toLowerCase()}`}
                  className="group block bg-card border border-border rounded-2xl p-5 hover:border-club/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="w-11 h-11 flex items-center justify-center mb-4 font-display font-black text-base text-white bg-club">
                    {cat[0]}
                  </div>
                  <h3 className="font-display font-black text-foreground text-lg uppercase mb-1">
                    {t.categories[cat]}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4 tabular-nums">
                    {playersCount} {t.club.players}
                  </p>
                  <span className="text-xs font-bold uppercase text-club group-hover:underline">
                    {t.club.viewTeam} &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      </Panel>
      </div>

      <ClubFooter
        clubId={club.slug}
        club={{
          nom: club.name,
          acronyme: club.acronym ?? club.name,
          logo: club.logo || "/images/jag-logo.png",
          hero: club.hero || "/images/jag-hero.png",
          color: club.primary_color || "#CC0000",
          colorDark: club.secondary_color || "#8F0000",
          social: club.social,
        }}
      />
    </div>
  );
}
