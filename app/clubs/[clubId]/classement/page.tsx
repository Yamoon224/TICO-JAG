"use client";

import { use, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { ClubPageHero } from "@/components/ClubPageHero";
import { ClubFooter } from "@/components/Footer";
import { useClubBrand, clubVars } from "@/lib/club-brand";
import { fetchClubStandings, type StandingEntry, type StandingGroup } from "@/lib/api";
import { useLocale } from "@/lib/locale-context";

const gdOf = (e: StandingEntry) => {
    if (typeof e.gd === "number") return e.gd;
    if (typeof e.butsPour === "number" && typeof e.butsContre === "number") return e.butsPour - e.butsContre;
    return null;
};

function Logo({ e }: { e: StandingEntry }) {
    return (
        <div className="size-8 sm:size-12 shrink-0 bg-white flex items-center justify-center overflow-hidden">
            {e.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.logo} alt={e.equipe} className="size-full object-contain p-0.5" />
            ) : (
                <span className="text-[10px] sm:text-xs font-black text-[#0d0d3b]">{e.equipe.slice(0, 2).toUpperCase()}</span>
            )}
        </div>
    );
}

export default function ClassementPage({ params }: { params: Promise<{ clubId: string }> }) {
    const { clubId } = use(params);
    const { locale } = useLocale();
    const club = useClubBrand(clubId);
    const [groupes, setGroupes] = useState<StandingGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeIdx, setActiveIdx] = useState(0);
    const groupe = groupes[activeIdx];

    useEffect(() => {
        let active = true;
        fetchClubStandings(clubId)
            .then((items) => {
                if (active) {
                    setGroupes(items);
                    setActiveIdx(0);
                }
            })
            .catch(() => active && setGroupes([]))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [clubId]);

    const tabLabel = (g: StandingGroup) => g.journee || g.categorie;
    const total = groupe?.entrees.length ?? 0;

    return (
        <div className="min-h-screen site-bg" style={clubVars(club)}>
            <Navbar />
            <ClubPageHero clubId={clubId} club={club} label={locale === "fr" ? "Classement" : "Standings"} />

            <div className="-mt-8 relative px-3 sm:px-6 pb-10">
                {groupes.length > 1 && (
                    <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-full bg-muted p-1.5 flex gap-1 mb-5">
                        {groupes.map((g, i) => (
                            <button
                                key={`${g.competition}-${g.saison}-${tabLabel(g)}-${i}`}
                                onClick={() => setActiveIdx(i)}
                                className={`rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                                    activeIdx === i ? "bg-[#0d0d3b] text-white shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-card"
                                }`}
                            >
                                {tabLabel(g)}
                            </button>
                        ))}
                    </div>
                )}

                {loading && !groupe && <p className="text-center text-muted-foreground py-12">Chargement...</p>}
                {!loading && !groupe && (
                    <p className="text-center text-muted-foreground py-12">
                        {locale === "fr" ? "Aucun classement disponible pour le moment." : "No standings available yet."}
                    </p>
                )}

                {groupe && (
                    <div className="mx-auto max-w-2xl rounded-sm p-3 sm:p-6 text-white" style={{ background: "linear-gradient(160deg,#0b3b3f,#0d2b3d 60%,#0a2236)" }}>
                        <h2 className="font-display font-black uppercase leading-none text-3xl sm:text-6xl mb-1">
                            {locale === "fr" ? "Classement" : "Standings"}{" "}
                            {groupe.journee && <span className="text-[#f5c518]">{groupe.journee}</span>}
                        </h2>
                        <p className="text-xs sm:text-sm uppercase tracking-wide text-white/70 mb-4">
                            {groupe.competition}
                            {groupe.categorie ? ` — ${groupe.categorie}` : ""} · {groupe.saison}
                        </p>

                        {/* En-tête */}
                        <div className="flex items-center bg-[#1a78b4] font-display font-bold uppercase text-xs sm:text-lg h-8 sm:h-10 px-1">
                            <span className="w-8 sm:w-14 text-center">#</span>
                            <span className="flex-1 pl-2">{locale === "fr" ? "Académies" : "Teams"}</span>
                            <span className="w-10 sm:w-16 text-center">MJ</span>
                            <span className="w-10 sm:w-16 text-center">GD</span>
                            <span className="w-11 sm:w-[4.5rem] text-center">PTS</span>
                        </div>

                        <div className="mt-1.5 flex flex-col gap-1">
                            {groupe.entrees.map((e) => {
                                const relegated = total >= 6 && e.position > total - 2;
                                const podium = e.position <= 3;
                                const gd = gdOf(e);
                                return (
                                    <div
                                        key={`${e.position}-${e.equipe}`}
                                        className={`flex items-center h-10 sm:h-[3.25rem] ${
                                            relegated ? "bg-gradient-to-r from-[#d94a5c] to-[#8a4a8f]" : "bg-gradient-to-r from-[#124f94] to-[#1b66b8]"
                                        }`}
                                    >
                                        <span
                                            className={`w-8 sm:w-14 self-stretch flex items-center justify-center font-display font-black text-base sm:text-3xl ${
                                                relegated ? "bg-[#8b1a1a]" : podium ? "bg-[#1f8a5e]/70" : "bg-[#3a8d8a]/60"
                                            }`}
                                        >
                                            {e.position}
                                        </span>
                                        <div className="ml-1"><Logo e={e} /></div>
                                        <span className="flex-1 min-w-0 px-2 font-display font-extrabold uppercase text-[11px] sm:text-lg leading-tight truncate">
                                            {e.equipe}
                                        </span>
                                        <span className="w-10 sm:w-16 text-center font-display text-base sm:text-3xl tabular-nums">{e.joues ?? "-"}</span>
                                        <span className="w-10 sm:w-16 text-center font-display text-base sm:text-3xl tabular-nums">{gd ?? "-"}</span>
                                        <span className="w-11 sm:w-[4.5rem] text-center font-display font-black text-base sm:text-3xl tabular-nums">{e.points}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            <ClubFooter clubId={clubId} club={club} />
        </div>
    );
}
