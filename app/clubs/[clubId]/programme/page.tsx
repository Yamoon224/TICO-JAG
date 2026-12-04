"use client";

import { use, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { ClubPageHero } from "@/components/ClubPageHero";
import { ClubFooter } from "@/components/Footer";
import { useClubBrand, clubVars } from "@/lib/club-brand";
import { fetchClubProgramme, type Programme, type ProgrammeMatch } from "@/lib/api";
import { useLocale } from "@/lib/locale-context";

const NAVY = "#0f4c81";

function formatDay(date: string, locale: string) {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    })
        .format(new Date(`${date}T00:00:00Z`))
        .toUpperCase();
}

function Logo({ src, name }: { src?: string | null; name: string }) {
    return (
        <div className="size-10 sm:size-14 shrink-0 flex items-center justify-center overflow-hidden" style={{ backgroundColor: NAVY }}>
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={name} className="size-full object-contain p-0.5" />
            ) : (
                <span className="text-white text-xs font-black">{name.slice(0, 2).toUpperCase()}</span>
            )}
        </div>
    );
}

function NameBox({ children }: { children: string }) {
    return (
        <div
            className="flex-1 min-w-0 h-10 sm:h-14 px-1.5 flex items-center justify-center text-center text-white font-display font-extrabold uppercase leading-tight text-[11px] sm:text-xl"
            style={{ backgroundColor: NAVY }}
        >
            {children}
        </div>
    );
}

function MatchRow({ m }: { m: ProgrammeMatch }) {
    return (
        <div className="flex items-stretch gap-0.5 sm:gap-1">
            <Logo src={m.logoDomicile} name={m.domicile} />
            <NameBox>{m.domicile}</NameBox>
            <div
                className="w-16 sm:w-24 shrink-0 h-10 sm:h-14 flex items-center justify-center text-white font-display font-extrabold tabular-nums text-base sm:text-3xl"
                style={{ backgroundColor: NAVY }}
            >
                {typeof m.scoreDomicile === "number" && typeof m.scoreExterieur === "number"
                    ? `${m.scoreDomicile} - ${m.scoreExterieur}`
                    : m.heure}
            </div>
            <NameBox>{m.exterieur}</NameBox>
            <Logo src={m.logoExterieur} name={m.exterieur} />
        </div>
    );
}

export default function ProgrammePage({ params }: { params: Promise<{ clubId: string }> }) {
    const { clubId } = use(params);
    const { locale } = useLocale();
    const club = useClubBrand(clubId);
    const [items, setItems] = useState<Programme[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeIdx, setActiveIdx] = useState(0);
    const prog = items[activeIdx];

    useEffect(() => {
        let active = true;
        fetchClubProgramme(clubId)
            .then((data) => {
                if (active) {
                    setItems(data);
                    setActiveIdx(0);
                }
            })
            .catch(() => active && setItems([]))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [clubId]);

    return (
        <div className="min-h-screen site-bg" style={clubVars(club)}>
            <Navbar />
            <ClubPageHero clubId={clubId} club={club} label={locale === "fr" ? "Programme" : "Fixtures"} />

            <div className="-mt-8 relative px-3 sm:px-6 pb-10">
                {items.length > 1 && (
                    <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-full bg-muted p-1.5 flex gap-1 mb-5">
                        {items.map((p, i) => (
                            <button
                                key={`${p.competition}-${p.saison}-${p.journee}`}
                                onClick={() => setActiveIdx(i)}
                                className={`rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                                    activeIdx === i ? "bg-[#0d0d3b] text-white shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-card"
                                }`}
                            >
                                {p.journee}
                            </button>
                        ))}
                    </div>
                )}

                {loading && !prog && <p className="text-center text-muted-foreground py-12">Chargement...</p>}
                {!loading && !prog && (
                    <p className="text-center text-muted-foreground py-12">
                        {locale === "fr" ? "Aucun programme publié pour le moment." : "No fixtures published yet."}
                    </p>
                )}

                {prog && (
                    <div
                        className="mx-auto max-w-xl p-3 sm:p-5 rounded-sm"
                        style={{ backgroundColor: "#1a78b4" }}
                    >
                        <div className="bg-white px-3 sm:px-8 py-6 sm:py-8">
                            <h2 className="font-display font-black uppercase leading-none" style={{ color: NAVY }}>
                                <span className="text-4xl sm:text-6xl">{locale === "fr" ? "Programme" : "Fixtures"}</span>{" "}
                                <span className="text-3xl sm:text-5xl">{prog.journee}</span>
                            </h2>
                            <p className="mt-1 text-sm sm:text-xl font-bold uppercase" style={{ color: NAVY }}>
                                {locale === "fr" ? "de la semaine" : "of the week"} · {prog.competition}
                            </p>

                            <div className="mt-6 flex flex-col gap-5">
                                {prog.jours.map((jour) => (
                                    <section key={jour.date}>
                                        <h3 className="text-center font-display font-extrabold uppercase text-sm sm:text-lg mb-2.5" style={{ color: NAVY }}>
                                            {formatDay(jour.date, locale)}
                                        </h3>
                                        <div className="flex flex-col gap-2">
                                            {jour.matchs.map((m) => (
                                                <MatchRow key={m.id} m={m} />
                                            ))}
                                        </div>
                                    </section>
                                ))}
                            </div>

                            {prog.stade && (
                                <p className="mt-6 text-center text-xs sm:text-sm uppercase tracking-wide text-neutral-700">{prog.stade}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ClubFooter clubId={clubId} club={club} />
        </div>
    );
}
