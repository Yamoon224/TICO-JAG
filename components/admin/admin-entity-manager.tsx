"use client";

import { useAdminSession } from "@/components/admin/admin-context";
import { adminCreate, adminDelete, adminList, adminUpdate, type AdminResourceName } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ADMIN_RESOURCE_LABELS } from "@/components/admin/admin-config";
import { adminBtn, adminCard, adminInput, adminModal } from "@/components/admin/admin-ui";
import { Inbox, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type ResourceRecord = Record<string, unknown>;
const inputClass = adminInput;

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

function asBoolean(value: unknown): boolean {
  return value === true;
}

function parseNumeric(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

function withOptional<T extends Record<string, unknown>>(payload: T): T {
  const next = { ...payload } as Record<string, unknown>;
  Object.keys(next).forEach((key) => {
    if (next[key] === "") {
      next[key] = null;
    }
  });
  return next as T;
}

export function AdminEntityManager({ resource }: { resource: AdminResourceName }) {
  const { token, clubsWithTeams, refreshReferenceData } = useAdminSession();

  const [records, setRecords] = useState<ResourceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [manualId, setManualId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ResourceRecord | null>(null);

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<"id" | "summary">("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [clubForm, setClubForm] = useState({
    slug: "",
    name: "",
    acronym: "",
    founded_at: "",
    city: "",
    description: "",
    logo: "",
    hero: "",
    primary_color: "#CC0000",
    secondary_color: "#111111",
    facebook: "",
    youtube: "",
    instagram: "",
  });

  const [playerForm, setPlayerForm] = useState({
    team_id: "",
    number: "",
    first_name: "",
    last_name: "",
    date_of_birth: "",
    position: "",
    height: "",
    photo: "",
  });
  const [playerPhotoFile, setPlayerPhotoFile] = useState<File | null>(null);

  const [newsForm, setNewsForm] = useState({
    club_id: "",
    slug: "",
    title: "",
    excerpt: "",
    content: "",
    image: "",
    category: "",
    published_at: "",
    is_published: true,
  });

  const [matchForm, setMatchForm] = useState({
    club_id: "",
    category: "Seniors",
    opponent: "",
    competition: "",
    match_date: "",
    match_time: "",
    day_label: "",
    venue: "home",
    stadium: "",
    status: "scheduled" as "scheduled" | "completed",
    club_score: "",
    opponent_score: "",
  });

  const [standingForm, setStandingForm] = useState({
    club_id: "",
    competition: "",
    category: "Seniors",
    season: "",
    position: "",
    team_name: "",
    played: "",
    wins: "",
    draws: "",
    losses: "",
    goals_for: "",
    goals_against: "",
    points: "",
    is_club: false,
  });

  const [progForm, setProgForm] = useState({
    club_id: "",
    competition: "",
    season: "",
    day_label: "",
    match_date: "",
    match_time: "",
    home_team: "",
    home_logo: "",
    home_score: "",
    away_score: "",
    away_team: "",
    away_logo: "",
    stadium: "",
  });

  const [teamForm, setTeamForm] = useState({
    club_id: "",
    competition: "",
    category: "Seniors",
    season: "",
    day_label: "",
    line: "2",
    sort_order: "1",
    player_name: "",
    team_name: "",
    team_logo: "",
  });

  const [palmaresForm, setPalmaresForm] = useState({
    club_id: "",
    competition: "",
    year: "",
    rank: "",
    description: "",
  });

  const [ticketForm, setTicketForm] = useState({
    club_match_id: "",
    type: "Tribune",
    price: "",
    available: "",
    total: "",
  });

  const [productForm, setProductForm] = useState({
    club_id: "",
    slug: "",
    name_fr: "",
    name_en: "",
    category: "jerseys",
    price: "",
    image: "",
    is_new: false,
    is_sale: false,
    old_price: "",
    rating: "",
    reviews: "",
    is_active: true,
  });

  const clubOptions = useMemo(
    () => clubsWithTeams.map((club) => ({ id: club.id, name: club.name })),
    [clubsWithTeams]
  );

  const teamOptions = useMemo(
    () =>
      clubsWithTeams.flatMap((club) =>
        (club.teams ?? []).map((team) => ({ id: team.id, label: `${club.name} - ${team.category}` }))
      ),
    [clubsWithTeams]
  );

  useEffect(() => {
    if (clubOptions.length > 0) {
      const firstClub = String(clubOptions[0].id);
      setNewsForm((prev) => ({ ...prev, club_id: prev.club_id || firstClub }));
      setMatchForm((prev) => ({ ...prev, club_id: prev.club_id || firstClub }));
      setStandingForm((prev) => ({ ...prev, club_id: prev.club_id || firstClub }));
      setTeamForm((prev) => ({ ...prev, club_id: prev.club_id || firstClub }));
      setProgForm((prev) => ({ ...prev, club_id: prev.club_id || firstClub }));
      setProductForm((prev) => ({ ...prev, club_id: prev.club_id || firstClub }));
    }
    if (teamOptions.length > 0) {
      const firstTeam = String(teamOptions[0].id);
      setPlayerForm((prev) => ({ ...prev, team_id: prev.team_id || firstTeam }));
    }
  }, [clubOptions.length, teamOptions.length]);

  useEffect(() => {
    setEditingId(null);
    setManualId("");
    setSearch("");
    setSortKey("id");
    setSortDir("asc");
    setPage(1);
    void loadRecords();
  }, [resource, token]);

  async function loadRecords() {
    if (!token) return;

    setLoading(true);
    setError("");
    try {
      const list = await adminList(resource, token);
      setRecords(list as ResourceRecord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }

  function extractId(record: ResourceRecord): number | null {
    const id = record.id;
    return typeof id === "number" ? id : null;
  }

  function summary(record: ResourceRecord): string {
    if (resource === "clubs") return `${asString(record.name)} (${asString(record.slug)})`;
    if (resource === "players") return `#${asString(record.number)} ${asString(record.first_name)} ${asString(record.last_name)}`;
    if (resource === "news") return asString(record.title) || asString(record.titre);
    if (resource === "matches") return `${asString(record.competition)} - ${asString(record.opponent) || asString(record.adversaire)}`;
    if (resource === "standings") return `${asString(record.position)} - ${asString(record.team_name) || asString(record.equipe)}`;
    if (resource === "programme") return `${asString(record.day_label)} - ${asString(record.home_team)} vs ${asString(record.away_team)} (${asString(record.match_date)} ${asString(record.match_time)})`;
    if (resource === "team-of-week") return `${asString(record.day_label)} - ${asString(record.player_name)} (${asString(record.team_name)})`;
    if (resource === "palmares") return `${asString(record.annee)} - ${asString(record.competition)} (${asString(record.rang)})`;
    if (resource === "tickets") return `Match #${asString(record.club_match_id)} - ${asString(record.type)}`;

    const names = (record.name as Record<string, unknown> | undefined) ?? {};
    return asString(record.name_fr) || asString(names.fr);
  }

  function currentPayload(): Record<string, unknown> {
    if (resource === "clubs") {
      return withOptional({
        slug: clubForm.slug,
        name: clubForm.name,
        acronym: clubForm.acronym,
        founded_at: clubForm.founded_at,
        city: clubForm.city,
        description: clubForm.description,
        logo: clubForm.logo,
        hero: clubForm.hero,
        primary_color: clubForm.primary_color,
        secondary_color: clubForm.secondary_color,
        social: {
          facebook: clubForm.facebook || null,
          youtube: clubForm.youtube || null,
          instagram: clubForm.instagram || null,
        },
      });
    }

    if (resource === "players") {
      return withOptional({
        team_id: parseNumeric(playerForm.team_id),
        number: parseNumeric(playerForm.number),
        first_name: playerForm.first_name,
        last_name: playerForm.last_name,
        date_of_birth: playerForm.date_of_birth,
        position: playerForm.position,
        height: playerForm.height,
        photo: playerForm.photo,
      });
    }

    if (resource === "news") {
      return withOptional({
        club_id: parseNumeric(newsForm.club_id),
        slug: newsForm.slug,
        title: newsForm.title,
        excerpt: newsForm.excerpt,
        content: newsForm.content,
        image: newsForm.image,
        category: newsForm.category,
        published_at: newsForm.published_at,
        is_published: newsForm.is_published,
      });
    }

    if (resource === "matches") {
      return withOptional({
        club_id: parseNumeric(matchForm.club_id),
        category: matchForm.category,
        opponent: matchForm.opponent,
        competition: matchForm.competition,
        match_date: matchForm.match_date,
        match_time: matchForm.match_time,
        day_label: matchForm.day_label,
        venue: matchForm.venue,
        stadium: matchForm.stadium,
        is_home: matchForm.venue === "home",
        status: matchForm.status,
        club_score: parseNumeric(matchForm.club_score),
        opponent_score: parseNumeric(matchForm.opponent_score),
      });
    }

    if (resource === "standings") {
      return withOptional({
        club_id: parseNumeric(standingForm.club_id),
        competition: standingForm.competition,
        category: standingForm.category,
        season: standingForm.season,
        position: parseNumeric(standingForm.position),
        team_name: standingForm.team_name,
        played: parseNumeric(standingForm.played),
        wins: parseNumeric(standingForm.wins),
        draws: parseNumeric(standingForm.draws),
        losses: parseNumeric(standingForm.losses),
        goals_for: parseNumeric(standingForm.goals_for),
        goals_against: parseNumeric(standingForm.goals_against),
        points: parseNumeric(standingForm.points),
        is_club: standingForm.is_club,
      });
    }

    if (resource === "programme") {
      return withOptional({
        club_id: parseNumeric(progForm.club_id),
        competition: progForm.competition,
        season: progForm.season,
        day_label: progForm.day_label,
        match_date: progForm.match_date,
        match_time: progForm.match_time,
        home_team: progForm.home_team,
        home_logo: progForm.home_logo,
        home_score: parseNumeric(progForm.home_score),
        away_score: parseNumeric(progForm.away_score),
        away_team: progForm.away_team,
        away_logo: progForm.away_logo,
        stadium: progForm.stadium,
      });
    }

    if (resource === "team-of-week") {
      return withOptional({
        club_id: parseNumeric(teamForm.club_id),
        competition: teamForm.competition,
        category: teamForm.category,
        season: teamForm.season,
        day_label: teamForm.day_label,
        line: parseNumeric(teamForm.line),
        sort_order: parseNumeric(teamForm.sort_order),
        player_name: teamForm.player_name,
        team_name: teamForm.team_name,
        team_logo: teamForm.team_logo,
      });
    }

    if (resource === "palmares") {
      return withOptional({
        club_id: parseNumeric(palmaresForm.club_id),
        competition: palmaresForm.competition,
        year: parseNumeric(palmaresForm.year),
        rank: palmaresForm.rank,
        description: palmaresForm.description,
      });
    }

    if (resource === "tickets") {
      return withOptional({
        club_match_id: parseNumeric(ticketForm.club_match_id),
        type: ticketForm.type,
        price: ticketForm.price,
        available: parseNumeric(ticketForm.available),
        total: parseNumeric(ticketForm.total),
      });
    }

    return withOptional({
      club_id: parseNumeric(productForm.club_id),
      slug: productForm.slug,
      name_fr: productForm.name_fr,
      name_en: productForm.name_en,
      category: productForm.category,
      price: productForm.price,
      image: productForm.image,
      is_new: productForm.is_new,
      is_sale: productForm.is_sale,
      old_price: productForm.old_price,
      rating: parseNumeric(productForm.rating),
      reviews: parseNumeric(productForm.reviews),
      is_active: productForm.is_active,
    });
  }

  function startEdit(record: ResourceRecord) {
    const id = extractId(record);
    if (id) {
      setEditingId(id);
      setManualId(String(id));
    }

    if (resource === "clubs") {
      const social = (record.social as Record<string, unknown> | undefined) ?? {};
      setClubForm({
        slug: asString(record.slug),
        name: asString(record.name),
        acronym: asString(record.acronym),
        founded_at: asString(record.founded_at),
        city: asString(record.city),
        description: asString(record.description),
        logo: asString(record.logo),
        hero: asString(record.hero),
        primary_color: asString(record.primary_color),
        secondary_color: asString(record.secondary_color),
        facebook: asString(social.facebook),
        youtube: asString(social.youtube),
        instagram: asString(social.instagram),
      });
      return;
    }

    if (resource === "players") {
      setPlayerForm({
        team_id: asString(record.team_id),
        number: asString(record.number),
        first_name: asString(record.first_name),
        last_name: asString(record.last_name),
        date_of_birth: asString(record.date_of_birth),
        position: asString(record.position),
        height: asString(record.height),
        photo: asString(record.photo),
      });
      return;
    }

    if (resource === "news") {
      setNewsForm((prev) => ({
        ...prev,
        slug: asString(record.slug),
        title: asString(record.title) || asString(record.titre),
        excerpt: asString(record.excerpt),
        content: asString(record.content) || asString(record.contenu),
        image: asString(record.image),
        category: asString(record.category) || asString(record.categorie),
        published_at: asString(record.published_at) || asString(record.datePublication),
        is_published: typeof record.is_published === "boolean" ? record.is_published : prev.is_published,
      }));
      return;
    }

    if (resource === "matches") {
      const lieu = asString(record.lieu).toLowerCase();
      setMatchForm((prev) => ({
        ...prev,
        category: asString(record.category) || asString(record.categorie),
        opponent: asString(record.opponent) || asString(record.adversaire),
        competition: asString(record.competition),
        match_date: asString(record.match_date) || asString(record.date),
        match_time: asString(record.match_time) || asString(record.heure),
        day_label: asString(record.day_label) || asString(record.journee),
        venue: lieu.includes("domic") ? "home" : asString(record.venue) || "away",
        stadium: asString(record.stadium) || asString(record.stade),
        status: asString(record.status) === "completed" ? "completed" : "scheduled",
        club_score: asString(record.club_score) || asString(record.scoreClub),
        opponent_score: asString(record.opponent_score) || asString(record.scoreAdv),
      }));
      return;
    }

    if (resource === "standings") {
      setStandingForm((prev) => ({
        ...prev,
        competition: asString(record.competition),
        category: asString(record.category) || prev.category,
        season: asString(record.season),
        position: asString(record.position),
        team_name: asString(record.team_name) || asString(record.equipe),
        played: asString(record.played) || asString(record.joues),
        wins: asString(record.wins) || asString(record.victoires),
        draws: asString(record.draws) || asString(record.nuls),
        losses: asString(record.losses) || asString(record.defaites),
        goals_for: asString(record.goals_for) || asString(record.butsPour),
        goals_against: asString(record.goals_against) || asString(record.butsContre),
        points: asString(record.points),
        is_club: typeof record.is_club === "boolean" ? record.is_club : asBoolean(record.isClub),
      }));
      return;
    }

    if (resource === "programme") {
      setProgForm((prev) => ({
        ...prev,
        club_id: asString(record.club_id) || prev.club_id,
        competition: asString(record.competition),
        season: asString(record.season),
        day_label: asString(record.day_label),
        match_date: asString(record.match_date).slice(0, 10),
        match_time: asString(record.match_time),
        home_team: asString(record.home_team),
        home_logo: asString(record.home_logo),
        home_score: asString(record.home_score),
        away_score: asString(record.away_score),
        away_team: asString(record.away_team),
        away_logo: asString(record.away_logo),
        stadium: asString(record.stadium),
      }));
      return;
    }

    if (resource === "team-of-week") {
      setTeamForm((prev) => ({
        ...prev,
        club_id: asString(record.club_id) || prev.club_id,
        competition: asString(record.competition),
        category: asString(record.category) || prev.category,
        season: asString(record.season),
        day_label: asString(record.day_label),
        line: asString(record.line) || prev.line,
        sort_order: asString(record.sort_order) || prev.sort_order,
        player_name: asString(record.player_name),
        team_name: asString(record.team_name),
        team_logo: asString(record.team_logo),
      }));
      return;
    }

    if (resource === "palmares") {
      setPalmaresForm({
        club_id: asString(record.club_id),
        competition: asString(record.competition),
        year: asString(record.annee) || asString(record.year),
        rank: asString(record.rang) || asString(record.rank),
        description: asString(record.description),
      });
      return;
    }

    if (resource === "tickets") {
      setTicketForm({
        club_match_id: asString(record.club_match_id),
        type: asString(record.type) || "Tribune",
        price: asString(record.price) || asString(record.prix),
        available: asString(record.available) || asString(record.disponible),
        total: asString(record.total),
      });
      return;
    }

    const names = (record.name as Record<string, unknown> | undefined) ?? {};
    setProductForm((prev) => ({
      ...prev,
      slug: asString(record.slug),
      name_fr: asString(record.name_fr) || asString(names.fr),
      name_en: asString(record.name_en) || asString(names.en),
      category: asString(record.category),
      price: asString(record.price),
      image: asString(record.image),
      is_new: typeof record.is_new === "boolean" ? record.is_new : asBoolean(record.isNew),
      is_sale: typeof record.is_sale === "boolean" ? record.is_sale : asBoolean(record.isSale),
      old_price: asString(record.old_price) || asString(record.oldPrice),
      rating: asString(record.rating),
      reviews: asString(record.reviews),
      is_active: typeof record.is_active === "boolean" ? record.is_active : prev.is_active,
    }));
  }

  function resetForms() {
    setEditingId(null);
    setManualId("");
    setClubForm((prev) => ({ ...prev, slug: "", name: "", acronym: "", founded_at: "", city: "", description: "", logo: "", hero: "" }));
    setPlayerForm((prev) => ({ ...prev, number: "", first_name: "", last_name: "", date_of_birth: "", position: "", height: "", photo: "" }));
    setPlayerPhotoFile(null);
    setNewsForm((prev) => ({ ...prev, slug: "", title: "", excerpt: "", content: "", image: "", category: "", published_at: "" }));
    setMatchForm((prev) => ({ ...prev, opponent: "", competition: "", match_date: "", match_time: "", day_label: "", stadium: "", club_score: "", opponent_score: "" }));
    setStandingForm((prev) => ({ ...prev, competition: "", season: "", position: "", team_name: "", played: "", wins: "", draws: "", losses: "", goals_for: "", goals_against: "", points: "" }));
    setTeamForm((prev) => ({ ...prev, player_name: "", team_name: "", team_logo: "" }));
    setProgForm((prev) => ({ ...prev, match_time: "", home_team: "", home_logo: "", home_score: "", away_score: "", away_team: "", away_logo: "" }));
    setProductForm((prev) => ({ ...prev, slug: "", name_fr: "", name_en: "", price: "", image: "", old_price: "", rating: "", reviews: "" }));
    setPalmaresForm((prev) => ({ ...prev, competition: "", year: "", rank: "", description: "" }));
    setTicketForm((prev) => ({ ...prev, club_match_id: "", price: "", available: "", total: "" }));
  }

  function openCreate() {
    resetForms();
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function openEdit(record: ResourceRecord) {
    setError("");
    setMessage("");
    startEdit(record);
    setFormOpen(true);
  }

  function selectedId(): number | null {
    if (editingId !== null) return editingId;
    return parseNumeric(manualId);
  }

  function buildPlayerFormData(): FormData {
    const data = new FormData();
    Object.entries(currentPayload()).forEach(([key, value]) => {
      if (key === "photo") return;
      if (value !== null && value !== undefined) data.append(key, String(value));
    });
    if (playerPhotoFile) {
      data.append("photo", playerPhotoFile);
    } else if (playerForm.photo) {
      data.append("photo", playerForm.photo);
    }
    return data;
  }

  async function handleCreate() {
    if (!token) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const payload = resource === "players" && playerPhotoFile ? buildPlayerFormData() : currentPayload();
      await adminCreate(resource, token, payload);
      setMessage("Creation effectuee.");
      setFormOpen(false);
      await loadRecords();
      await refreshReferenceData();
      resetForms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Creation impossible.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    if (!token) return;
    const id = selectedId();
    if (!id) {
      setError("Selectionne une ligne ou renseigne un ID pour la mise a jour.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const payload = resource === "players" && playerPhotoFile ? buildPlayerFormData() : currentPayload();
      await adminUpdate(resource, id, token, payload);
      setMessage("Mise a jour effectuee.");
      setFormOpen(false);
      await loadRecords();
      await refreshReferenceData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mise a jour impossible.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(idFromRow?: number) {
    if (!token) return;
    const id = idFromRow ?? selectedId();
    if (!id) {
      setError("Selectionne une ligne ou renseigne un ID pour la suppression.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      await adminDelete(resource, id, token);
      setMessage("Suppression effectuee.");
      setDeleteTarget(null);
      await loadRecords();
      await refreshReferenceData();
      if (editingId === id) resetForms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suppression impossible.");
    } finally {
      setLoading(false);
    }
  }

  function renderForm() {
    if (resource === "clubs") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <input className={inputClass} placeholder="Slug" value={clubForm.slug} onChange={(e) => setClubForm({ ...clubForm, slug: e.target.value })} />
          <input className={inputClass} placeholder="Nom" value={clubForm.name} onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })} />
          <input className={inputClass} placeholder="Acronyme" value={clubForm.acronym} onChange={(e) => setClubForm({ ...clubForm, acronym: e.target.value })} />
          <input className={inputClass} type="date" value={clubForm.founded_at} onChange={(e) => setClubForm({ ...clubForm, founded_at: e.target.value })} />
          <input className={inputClass} placeholder="Ville" value={clubForm.city} onChange={(e) => setClubForm({ ...clubForm, city: e.target.value })} />
          <input className={inputClass} placeholder="Couleur primaire" value={clubForm.primary_color} onChange={(e) => setClubForm({ ...clubForm, primary_color: e.target.value })} />
          <input className={inputClass} placeholder="Couleur secondaire" value={clubForm.secondary_color} onChange={(e) => setClubForm({ ...clubForm, secondary_color: e.target.value })} />
          <input className={inputClass} placeholder="Logo URL" value={clubForm.logo} onChange={(e) => setClubForm({ ...clubForm, logo: e.target.value })} />
          <input className={inputClass} placeholder="Hero URL" value={clubForm.hero} onChange={(e) => setClubForm({ ...clubForm, hero: e.target.value })} />
          <input className={inputClass} placeholder="Facebook URL" value={clubForm.facebook} onChange={(e) => setClubForm({ ...clubForm, facebook: e.target.value })} />
          <input className={inputClass} placeholder="YouTube URL" value={clubForm.youtube} onChange={(e) => setClubForm({ ...clubForm, youtube: e.target.value })} />
          <input className={inputClass} placeholder="Instagram URL" value={clubForm.instagram} onChange={(e) => setClubForm({ ...clubForm, instagram: e.target.value })} />
          <textarea className={`${inputClass} h-auto py-2 md:col-span-2`} rows={4} placeholder="Description" value={clubForm.description} onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })} />
        </div>
      );
    }

    if (resource === "players") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={playerForm.team_id} onChange={(e) => setPlayerForm({ ...playerForm, team_id: e.target.value })}>
            <option value="">Selectionner une equipe</option>
            {teamOptions.map((team) => (
              <option key={team.id} value={team.id}>{team.label}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Numero" type="number" value={playerForm.number} onChange={(e) => setPlayerForm({ ...playerForm, number: e.target.value })} />
          <input className={inputClass} placeholder="Prenom" value={playerForm.first_name} onChange={(e) => setPlayerForm({ ...playerForm, first_name: e.target.value })} />
          <input className={inputClass} placeholder="Nom" value={playerForm.last_name} onChange={(e) => setPlayerForm({ ...playerForm, last_name: e.target.value })} />
          <input className={inputClass} type="date" value={playerForm.date_of_birth} onChange={(e) => setPlayerForm({ ...playerForm, date_of_birth: e.target.value })} />
          <input className={inputClass} placeholder="Poste" value={playerForm.position} onChange={(e) => setPlayerForm({ ...playerForm, position: e.target.value })} />
          <input className={inputClass} placeholder="Taille" value={playerForm.height} onChange={(e) => setPlayerForm({ ...playerForm, height: e.target.value })} />
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-600">Photo du joueur</label>
            <input
              className={inputClass}
              type="file"
              accept="image/*"
              onChange={(e) => setPlayerPhotoFile(e.target.files?.[0] ?? null)}
            />
            {playerForm.photo && !playerPhotoFile && (
              <p className="text-xs text-slate-500">Photo actuelle conservée si aucun fichier n&apos;est choisi.</p>
            )}
          </div>
        </div>
      );
    }

    if (resource === "palmares") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={palmaresForm.club_id} onChange={(e) => setPalmaresForm({ ...palmaresForm, club_id: e.target.value })}>
            <option value="">Selectionner un club</option>
            {clubOptions.map((club) => (
              <option key={club.id} value={club.id}>{club.name}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Annee" type="number" value={palmaresForm.year} onChange={(e) => setPalmaresForm({ ...palmaresForm, year: e.target.value })} />
          <input className={`${inputClass} md:col-span-2`} placeholder="Competition" value={palmaresForm.competition} onChange={(e) => setPalmaresForm({ ...palmaresForm, competition: e.target.value })} />
          <input className={inputClass} placeholder="Rang (1er, 2eme, Participant...)" value={palmaresForm.rank} onChange={(e) => setPalmaresForm({ ...palmaresForm, rank: e.target.value })} />
          <textarea className={`${inputClass} h-auto py-2 md:col-span-2`} rows={3} placeholder="Description" value={palmaresForm.description} onChange={(e) => setPalmaresForm({ ...palmaresForm, description: e.target.value })} />
        </div>
      );
    }

    if (resource === "tickets") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <input className={inputClass} placeholder="ID du match" type="number" value={ticketForm.club_match_id} onChange={(e) => setTicketForm({ ...ticketForm, club_match_id: e.target.value })} />
          <select className={inputClass} value={ticketForm.type} onChange={(e) => setTicketForm({ ...ticketForm, type: e.target.value })}>
            <option value="Tribune">Tribune</option>
            <option value="Pelouse">Pelouse</option>
            <option value="VIP">VIP</option>
            <option value="Loge">Loge</option>
          </select>
          <input className={inputClass} placeholder="Prix (ex: 20 000 GNF)" value={ticketForm.price} onChange={(e) => setTicketForm({ ...ticketForm, price: e.target.value })} />
          <input className={inputClass} placeholder="Places disponibles" type="number" value={ticketForm.available} onChange={(e) => setTicketForm({ ...ticketForm, available: e.target.value })} />
          <input className={inputClass} placeholder="Places totales" type="number" value={ticketForm.total} onChange={(e) => setTicketForm({ ...ticketForm, total: e.target.value })} />
        </div>
      );
    }

    if (resource === "news") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={newsForm.club_id} onChange={(e) => setNewsForm({ ...newsForm, club_id: e.target.value })}>
            <option value="">Selectionner un club</option>
            {clubOptions.map((club) => (
              <option key={club.id} value={club.id}>{club.name}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Slug" value={newsForm.slug} onChange={(e) => setNewsForm({ ...newsForm, slug: e.target.value })} />
          <input className={`${inputClass} md:col-span-2`} placeholder="Titre" value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} />
          <input className={`${inputClass} md:col-span-2`} placeholder="Extrait" value={newsForm.excerpt} onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })} />
          <textarea className={`${inputClass} h-auto py-2 md:col-span-2`} rows={5} placeholder="Contenu" value={newsForm.content} onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })} />
          <input className={inputClass} placeholder="Image" value={newsForm.image} onChange={(e) => setNewsForm({ ...newsForm, image: e.target.value })} />
          <input className={inputClass} placeholder="Categorie" value={newsForm.category} onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })} />
          <input className={inputClass} type="date" value={newsForm.published_at} onChange={(e) => setNewsForm({ ...newsForm, published_at: e.target.value })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={newsForm.is_published} onChange={(e) => setNewsForm({ ...newsForm, is_published: e.target.checked })} />
            Publie
          </label>
        </div>
      );
    }

    if (resource === "matches") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={matchForm.club_id} onChange={(e) => setMatchForm({ ...matchForm, club_id: e.target.value })}>
            <option value="">Selectionner un club</option>
            {clubOptions.map((club) => (
              <option key={club.id} value={club.id}>{club.name}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Categorie" value={matchForm.category} onChange={(e) => setMatchForm({ ...matchForm, category: e.target.value })} />
          <input className={inputClass} placeholder="Adversaire" value={matchForm.opponent} onChange={(e) => setMatchForm({ ...matchForm, opponent: e.target.value })} />
          <input className={inputClass} placeholder="Competition" value={matchForm.competition} onChange={(e) => setMatchForm({ ...matchForm, competition: e.target.value })} />
          <input className={inputClass} type="date" value={matchForm.match_date} onChange={(e) => setMatchForm({ ...matchForm, match_date: e.target.value })} />
          <input className={inputClass} placeholder="Heure" value={matchForm.match_time} onChange={(e) => setMatchForm({ ...matchForm, match_time: e.target.value })} />
          <input className={inputClass} placeholder="Journee" value={matchForm.day_label} onChange={(e) => setMatchForm({ ...matchForm, day_label: e.target.value })} />
          <select className={inputClass} value={matchForm.venue} onChange={(e) => setMatchForm({ ...matchForm, venue: e.target.value })}>
            <option value="home">Domicile</option>
            <option value="away">Exterieur</option>
          </select>
          <input className={inputClass} placeholder="Stade" value={matchForm.stadium} onChange={(e) => setMatchForm({ ...matchForm, stadium: e.target.value })} />
          <select className={inputClass} value={matchForm.status} onChange={(e) => setMatchForm({ ...matchForm, status: e.target.value as "scheduled" | "completed" })}>
            <option value="scheduled">Programme</option>
            <option value="completed">Termine</option>
          </select>
          <input className={inputClass} placeholder="Score club" type="number" value={matchForm.club_score} onChange={(e) => setMatchForm({ ...matchForm, club_score: e.target.value })} />
          <input className={inputClass} placeholder="Score adversaire" type="number" value={matchForm.opponent_score} onChange={(e) => setMatchForm({ ...matchForm, opponent_score: e.target.value })} />
        </div>
      );
    }

    if (resource === "programme") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={progForm.club_id} onChange={(e) => setProgForm({ ...progForm, club_id: e.target.value })}>
            <option value="">Selectionner un club</option>
            {clubOptions.map((club) => (
              <option key={club.id} value={club.id}>{club.name}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Competition (ex: Ligua)" value={progForm.competition} onChange={(e) => setProgForm({ ...progForm, competition: e.target.value })} />
          <input className={inputClass} placeholder="Saison (ex: 2026-2027)" value={progForm.season} onChange={(e) => setProgForm({ ...progForm, season: e.target.value })} />
          <input className={inputClass} placeholder="Journee (ex: J6)" value={progForm.day_label} onChange={(e) => setProgForm({ ...progForm, day_label: e.target.value })} />
          <input className={inputClass} type="date" value={progForm.match_date} onChange={(e) => setProgForm({ ...progForm, match_date: e.target.value })} />
          <input className={inputClass} type="time" value={progForm.match_time} onChange={(e) => setProgForm({ ...progForm, match_time: e.target.value })} />
          <input className={inputClass} placeholder="Equipe a gauche (domicile)" value={progForm.home_team} onChange={(e) => setProgForm({ ...progForm, home_team: e.target.value })} />
          <input className={inputClass} placeholder="Logo equipe gauche (URL, optionnel)" value={progForm.home_logo} onChange={(e) => setProgForm({ ...progForm, home_logo: e.target.value })} />
          <input className={inputClass} placeholder="Equipe a droite (exterieur)" value={progForm.away_team} onChange={(e) => setProgForm({ ...progForm, away_team: e.target.value })} />
          <input className={inputClass} placeholder="Logo equipe droite (URL, optionnel)" value={progForm.away_logo} onChange={(e) => setProgForm({ ...progForm, away_logo: e.target.value })} />
          <input className={inputClass} placeholder="Score equipe gauche (apres le match)" type="number" min={0} value={progForm.home_score} onChange={(e) => setProgForm({ ...progForm, home_score: e.target.value })} />
          <input className={inputClass} placeholder="Score equipe droite (apres le match)" type="number" min={0} value={progForm.away_score} onChange={(e) => setProgForm({ ...progForm, away_score: e.target.value })} />
          <input className={inputClass} placeholder="Stade (ex: Stade de Coleah)" value={progForm.stadium} onChange={(e) => setProgForm({ ...progForm, stadium: e.target.value })} />
        </div>
      );
    }

    if (resource === "team-of-week") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={teamForm.club_id} onChange={(e) => setTeamForm({ ...teamForm, club_id: e.target.value })}>
            <option value="">Selectionner un club</option>
            {clubOptions.map((club) => (
              <option key={club.id} value={club.id}>{club.name}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Competition (ex: Ligua)" value={teamForm.competition} onChange={(e) => setTeamForm({ ...teamForm, competition: e.target.value })} />
          <input className={inputClass} placeholder="Categorie" value={teamForm.category} onChange={(e) => setTeamForm({ ...teamForm, category: e.target.value })} />
          <input className={inputClass} placeholder="Saison (ex: 2026-2027)" value={teamForm.season} onChange={(e) => setTeamForm({ ...teamForm, season: e.target.value })} />
          <input className={inputClass} placeholder="Journee (ex: 5eme journee)" value={teamForm.day_label} onChange={(e) => setTeamForm({ ...teamForm, day_label: e.target.value })} />
          <select className={inputClass} value={teamForm.line} onChange={(e) => setTeamForm({ ...teamForm, line: e.target.value })}>
            <option value="1">Gardien</option>
            <option value="2">Defense</option>
            <option value="3">Milieu defensif</option>
            <option value="4">Milieu offensif</option>
            <option value="5">Attaque</option>
          </select>
          <input className={inputClass} placeholder="Ordre dans la ligne (1 = gauche)" type="number" min={1} max={5} value={teamForm.sort_order} onChange={(e) => setTeamForm({ ...teamForm, sort_order: e.target.value })} />
          <input className={inputClass} placeholder="Nom du joueur" value={teamForm.player_name} onChange={(e) => setTeamForm({ ...teamForm, player_name: e.target.value })} />
          <input className={inputClass} placeholder="Equipe / club du joueur" value={teamForm.team_name} onChange={(e) => setTeamForm({ ...teamForm, team_name: e.target.value })} />
          <input className={inputClass} placeholder="URL du logo de l'equipe (optionnel)" value={teamForm.team_logo} onChange={(e) => setTeamForm({ ...teamForm, team_logo: e.target.value })} />
        </div>
      );
    }

    if (resource === "standings") {
      return (
        <div className="grid md:grid-cols-2 gap-3">
          <select className={inputClass} value={standingForm.club_id} onChange={(e) => setStandingForm({ ...standingForm, club_id: e.target.value })}>
            <option value="">Selectionner un club</option>
            {clubOptions.map((club) => (
              <option key={club.id} value={club.id}>{club.name}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Competition" value={standingForm.competition} onChange={(e) => setStandingForm({ ...standingForm, competition: e.target.value })} />
          <input className={inputClass} placeholder="Categorie" value={standingForm.category} onChange={(e) => setStandingForm({ ...standingForm, category: e.target.value })} />
          <input className={inputClass} placeholder="Saison" value={standingForm.season} onChange={(e) => setStandingForm({ ...standingForm, season: e.target.value })} />
          <input className={inputClass} placeholder="Position" type="number" value={standingForm.position} onChange={(e) => setStandingForm({ ...standingForm, position: e.target.value })} />
          <input className={inputClass} placeholder="Equipe" value={standingForm.team_name} onChange={(e) => setStandingForm({ ...standingForm, team_name: e.target.value })} />
          <input className={inputClass} placeholder="Joues" type="number" value={standingForm.played} onChange={(e) => setStandingForm({ ...standingForm, played: e.target.value })} />
          <input className={inputClass} placeholder="Victoires" type="number" value={standingForm.wins} onChange={(e) => setStandingForm({ ...standingForm, wins: e.target.value })} />
          <input className={inputClass} placeholder="Nuls" type="number" value={standingForm.draws} onChange={(e) => setStandingForm({ ...standingForm, draws: e.target.value })} />
          <input className={inputClass} placeholder="Defaites" type="number" value={standingForm.losses} onChange={(e) => setStandingForm({ ...standingForm, losses: e.target.value })} />
          <input className={inputClass} placeholder="Buts pour" type="number" value={standingForm.goals_for} onChange={(e) => setStandingForm({ ...standingForm, goals_for: e.target.value })} />
          <input className={inputClass} placeholder="Buts contre" type="number" value={standingForm.goals_against} onChange={(e) => setStandingForm({ ...standingForm, goals_against: e.target.value })} />
          <input className={inputClass} placeholder="Points" type="number" value={standingForm.points} onChange={(e) => setStandingForm({ ...standingForm, points: e.target.value })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={standingForm.is_club} onChange={(e) => setStandingForm({ ...standingForm, is_club: e.target.checked })} />
            Correspond au club courant
          </label>
        </div>
      );
    }

    return (
      <div className="grid md:grid-cols-2 gap-3">
        <select className={inputClass} value={productForm.club_id} onChange={(e) => setProductForm({ ...productForm, club_id: e.target.value })}>
          <option value="">Selectionner un club</option>
          {clubOptions.map((club) => (
            <option key={club.id} value={club.id}>{club.name}</option>
          ))}
        </select>
        <input className={inputClass} placeholder="Slug" value={productForm.slug} onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })} />
        <input className={inputClass} placeholder="Nom FR" value={productForm.name_fr} onChange={(e) => setProductForm({ ...productForm, name_fr: e.target.value })} />
        <input className={inputClass} placeholder="Nom EN" value={productForm.name_en} onChange={(e) => setProductForm({ ...productForm, name_en: e.target.value })} />
        <input className={inputClass} placeholder="Categorie" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} />
        <input className={inputClass} placeholder="Prix" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} />
        <input className={inputClass} placeholder="Image" value={productForm.image} onChange={(e) => setProductForm({ ...productForm, image: e.target.value })} />
        <input className={inputClass} placeholder="Ancien prix" value={productForm.old_price} onChange={(e) => setProductForm({ ...productForm, old_price: e.target.value })} />
        <input className={inputClass} placeholder="Rating (0-5)" type="number" value={productForm.rating} onChange={(e) => setProductForm({ ...productForm, rating: e.target.value })} />
        <input className={inputClass} placeholder="Nombre d'avis" type="number" value={productForm.reviews} onChange={(e) => setProductForm({ ...productForm, reviews: e.target.value })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={productForm.is_new} onChange={(e) => setProductForm({ ...productForm, is_new: e.target.checked })} />
          Nouveau produit
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={productForm.is_sale} onChange={(e) => setProductForm({ ...productForm, is_sale: e.target.checked })} />
          En promotion
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={productForm.is_active} onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })} />
          Actif
        </label>
      </div>
    );
  }

  const tableRows = useMemo(() => {
    const filtered = records.filter((record) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return summary(record).toLowerCase().includes(q) || asString(record.id).includes(q);
    });

    const sorted = [...filtered].sort((a, b) => {
      const left = sortKey === "id" ? asString(a.id) : summary(a);
      const right = sortKey === "id" ? asString(b.id) : summary(b);
      const cmp = left.localeCompare(right, "fr", { numeric: true, sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [records, search, sortKey, sortDir, resource]);

  const totalPages = Math.max(1, Math.ceil(tableRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = tableRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setPage(1);
  }, [search, sortKey, sortDir, resource]);

  const resourceLabel = ADMIN_RESOURCE_LABELS[resource] ?? "Enregistrements";

  return (
    <div className="space-y-4">
      {(message || (error && !formOpen && deleteTarget === null)) && (
        <div
          role={error ? "alert" : "status"}
          className={`rounded-md border px-4 py-2.5 text-sm ${
            error && !message ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {message || error}
        </div>
      )}

      <section className={adminCard}>
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{resourceLabel}</h2>
            <p className="text-xs text-slate-500">
              {tableRows.length} element{tableRows.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-72">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className={`${adminInput} pl-9`} placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button onClick={() => void loadRecords()} disabled={loading} className={adminBtn.outline}>
              Actualiser
            </button>
            <button onClick={openCreate} className={adminBtn.accent}>
              <Plus size={15} /> Ajouter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-20 px-4 py-3 text-left">
                  <button
                    className="font-semibold uppercase hover:text-slate-900"
                    onClick={() => {
                      setSortKey("id");
                      setSortDir(sortKey === "id" && sortDir === "asc" ? "desc" : "asc");
                    }}
                  >
                    ID {sortKey === "id" ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button
                    className="font-semibold uppercase hover:text-slate-900"
                    onClick={() => {
                      setSortKey("summary");
                      setSortDir(sortKey === "summary" && sortDir === "asc" ? "desc" : "asc");
                    }}
                  >
                    Resume {sortKey === "summary" ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th className="w-28 px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedRows.map((record, index) => {
                const id = extractId(record);
                return (
                  <tr key={id ?? `${resource}-${index}`} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3 tabular-nums text-slate-500">{id ?? "-"}</td>
                    <td className="max-w-[420px] break-words px-4 py-3 font-medium text-slate-900">{summary(record)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => openEdit(record)} className={adminBtn.icon} aria-label="Modifier" title="Modifier">
                          <Pencil size={14} />
                        </button>
                        {id && (
                          <button
                            onClick={() => {
                              setError("");
                              setMessage("");
                              setDeleteTarget(record);
                            }}
                            className={adminBtn.iconDanger}
                            aria-label="Supprimer"
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {pagedRows.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-14 text-center">
                    <Inbox className="mx-auto mb-2 text-slate-300" size={32} />
                    <p className="text-sm font-medium text-slate-600">{loading ? "Chargement..." : "Aucun enregistrement"}</p>
                    {!loading && (
                      <button onClick={openCreate} className={`${adminBtn.outline} mt-3`}>
                        <Plus size={14} /> Ajouter le premier
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p>
            Page {currentPage} sur {totalPages}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1} className={adminBtn.outline}>
              Precedent
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className={adminBtn.outline}>
              Suivant
            </button>
          </div>
        </div>
      </section>

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            resetForms();
            setError("");
          }
        }}
      >
        <DialogContent className={`${adminModal} sm:max-w-2xl max-h-[90vh] flex flex-col`}>
          <DialogHeader className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-left">
            <DialogTitle className="text-base">{editingId !== null ? "Modifier l'enregistrement" : "Nouvel enregistrement"}</DialogTitle>
            <DialogDescription className="text-xs">
              {editingId !== null ? `ID ${editingId} · ${resourceLabel}` : `${resourceLabel} · renseignez les champs puis enregistrez.`}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-5">{renderForm()}</div>

          {error && (
            <p role="alert" className="mx-6 mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <DialogFooter className="border-t border-slate-200 bg-slate-50 px-6 py-3">
            <button onClick={() => setFormOpen(false)} disabled={loading} className={adminBtn.outline}>
              Annuler
            </button>
            <button onClick={() => void (editingId !== null ? handleUpdate() : handleCreate())} disabled={loading} className={adminBtn.primary}>
              {loading ? "Enregistrement..." : editingId !== null ? "Mettre a jour" : "Creer"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className={`${adminModal} sm:max-w-md`}>
          <AlertDialogHeader className="px-6 pt-6 text-left">
            <div className="mb-1 flex size-10 items-center justify-center rounded-md bg-red-50 text-red-600">
              <Trash2 size={18} />
            </div>
            <AlertDialogTitle>Supprimer cet enregistrement ?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-slate-700">{deleteTarget ? summary(deleteTarget) : ""}</span> sera supprime definitivement. Cette action est irreversible.
            </AlertDialogDescription>
            {error && (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-5 border-t border-slate-200 bg-slate-50 px-6 py-3">
            <AlertDialogCancel disabled={loading} className={adminBtn.outline}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={loading}
              onClick={(e) => {
                e.preventDefault();
                const id = deleteTarget ? extractId(deleteTarget) : null;
                if (id) void handleDelete(id);
              }}
              className={adminBtn.danger}
            >
              {loading ? "Suppression..." : "Supprimer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
