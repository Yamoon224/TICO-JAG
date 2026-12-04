"use client";

import { use, useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import { Panel } from "@/components/home/sections";
import { ClubPageHero } from "@/components/ClubPageHero";
import { ClubFooter } from "@/components/Footer";
import { useClubBrand, clubVars } from "@/lib/club-brand";
import { fetchClubTeamOfWeek, type TeamOfWeek, type TeamOfWeekPlayer } from "@/lib/api";
import { useLocale } from "@/lib/locale-context";

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("");
}

function PlayerSlot({ player }: { player: TeamOfWeekPlayer }) {
    return (
        <div className="flex flex-col items-center gap-1.5 w-24 sm:w-36 min-w-0">
            <div className="size-12 sm:size-16 rounded-full bg-white shadow-lg ring-2 ring-white/70 overflow-hidden flex items-center justify-center">
                {player.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={player.logo} alt={player.equipe} className="size-full object-contain p-0.5" />
                ) : (
                    <span className="text-xs sm:text-sm font-black text-[#0d0d3b]">{initials(player.equipe)}</span>
                )}
            </div>
            <span className="text-[10px] sm:text-sm font-extrabold uppercase text-white text-center leading-tight drop-shadow">
                {player.nom}
            </span>
        </div>
    );
}

export default function EquipeTypePage({ params }: { params: Promise<{ clubId: string }> }) {
    const { clubId } = use(params);
    const { locale } = useLocale();
    const club = useClubBrand(clubId);
    const [teams, setTeams] = useState<TeamOfWeek[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeIdx, setActiveIdx] = useState(0);
    const team = teams[activeIdx];

    useEffect(() => {
        let active = true;

        fetchClubTeamOfWeek(clubId)
            .then((items) => {
                if (active) {
                    setTeams(items);
                    setActiveIdx(0);
                }
            })
            .catch(() => {
                if (active) setTeams([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [clubId]);

    // Lignes affichées de l'attaque (haut) vers le gardien (bas)
    const lines = useMemo(() => {
        if (!team) return [] as TeamOfWeekPlayer[][];
        const byLine = new Map<number, TeamOfWeekPlayer[]>();
        for (const p of team.joueurs) {
            byLine.set(p.ligne, [...(byLine.get(p.ligne) ?? []), p]);
        }
        return [...byLine.entries()]
            .sort((a, b) => b[0] - a[0])
            .map(([, players]) => players.sort((a, b) => a.ordre - b.ordre));
    }, [team]);

    const title = locale === "fr" ? "Équipe type" : "Team of the week";

    return (
        <div className="min-h-screen site-bg" style={clubVars(club)}>
            <Navbar />

            <ClubPageHero clubId={clubId} club={club} label={title} />

            <div className="-mt-8 relative">
                <Panel className="pb-6">
                    {teams.length > 1 && (
                        <div className="px-4 sm:px-8 pt-8">
                            <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-full bg-muted p-1.5 flex gap-1">
                                {teams.map((t, i) => (
                                    <button
                                        key={`${t.competition}-${t.categorie}-${t.saison}-${t.journee}`}
                                        onClick={() => setActiveIdx(i)}
                                        className={`rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                                            activeIdx === i ? "bg-[#0d0d3b] text-white shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-card"
                                        }`}
                                    >
                                        {t.journee}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
                        {loading && !team && <p className="text-center text-muted-foreground py-12">Chargement...</p>}

                        {!loading && !team && (
                            <p className="text-center text-muted-foreground py-12">
                                {locale === "fr" ? "Aucune équipe type publiée pour le moment." : "No team of the week published yet."}
                            </p>
                        )}

                        {team && (
                            <>
                                <div className="mb-5 text-center">
                                    <p className="eyebrow mb-1.5">{team.competition} — {team.categorie}</p>
                                    <span className="text-sm text-muted-foreground">
                                        {team.journee} · {locale === "fr" ? `Saison ${team.saison}` : `Season ${team.saison}`}
                                    </span>
                                </div>

                                <div className="rounded-2xl bg-gradient-to-b from-[#0b5fa5] to-[#0a3d73] border-2 border-orange-500/80 px-2 sm:px-6 py-6 sm:py-8 flex flex-col gap-6 sm:gap-9">
                                    {lines.map((players, i) => (
                                        <div key={i} className="flex items-start justify-around gap-1">
                                            {players.map((p) => (
                                                <PlayerSlot key={p.id} player={p} />
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </Panel>
            </div>

            <ClubFooter clubId={clubId} club={club} />
        </div>
    );
}
