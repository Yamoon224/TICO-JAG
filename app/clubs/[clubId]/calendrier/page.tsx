"use client";

import { use, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Panel } from "@/components/home/sections";
import { ClubPageHero } from "@/components/ClubPageHero";
import { ClubFooter } from "@/components/Footer";
import { PageTabs } from "@/components/PageTabs";
import { MatchCard } from "@/components/MatchCard";
import { useClubBrand, clubVars } from "@/lib/club-brand";
import { fetchClubCalendar, type ClubMatch as ClubMatchApi } from "@/lib/api";
import { useLocale } from "@/lib/locale-context";

type Match = ClubMatchApi;

const CATS = ["Tous", "Cadets", "Juniors", "Seniors"] as const;
type CatFilter = typeof CATS[number];

export default function CalendrierPage({ params }: { params: Promise<{ clubId: string }> }) {
  const { clubId } = use(params);
  const { locale } = useLocale();
  const club = useClubBrand(clubId);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<CatFilter>("Tous");

  useEffect(() => {
    let active = true;

    fetchClubCalendar(clubId)
      .then((items) => {
        if (active) {
          setMatches(items);
        }
      })
      .catch(() => {
        if (active) {
          setMatches([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [clubId]);

  const orderedMatches = [...matches].sort((a, b) => a.date.localeCompare(b.date));

  const filtered = cat === "Tous" ? orderedMatches : orderedMatches.filter((m) => m.categorie === cat);

  return (
    <div className="min-h-screen site-bg" style={clubVars(club)}>
      <Navbar />

      <ClubPageHero clubId={clubId} club={club} label={locale === "fr" ? "Calendrier" : "Schedule"} />

      <div className="-mt-8 relative">
      <Panel className="pb-6">

      <PageTabs
        active={cat}
        onChange={setCat}
        options={CATS.map((c) => ({ value: c, label: c === "Tous" ? (locale === "fr" ? "Tous" : "All") : c }))}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {loading && filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-12">Chargement...</p>
        )}

        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">{locale === "fr" ? "Aucun match à venir." : "No upcoming matches."}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((m) => (
              <MatchCard key={m.id} match={m} club={club} clubId={clubId} locale={locale} />
            ))}
          </div>
        )}
      </div>

      </Panel>
      </div>

      <ClubFooter clubId={clubId} club={club} />
    </div>
  );
}
