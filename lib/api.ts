export type NewsArticle = {
  id: number;
  titre: string;
  contenu: string;
  image?: string;
  datePublication: string;
  categorie: string;
};

export type ClubMatch = {
  id: number;
  date: string;
  heure?: string;
  journee?: string;
  adversaire: string;
  competition: string;
  lieu: "Domicile" | "Extérieur";
  stade?: string;
  categorie: "Cadets" | "Juniors" | "Seniors";
  status?: "scheduled" | "completed";
  scoreClub?: number | null;
  scoreAdv?: number | null;
};

export type StandingEntry = {
  position: number;
  equipe: string;
  joues?: number;
  victoires?: number;
  nuls?: number;
  defaites?: number;
  butsPour?: number;
  butsContre?: number;
  gd?: number | null;
  points: number;
  isClub?: boolean;
  logo?: string | null;
};

export type StandingGroup = {
  competition: string;
  categorie: string;
  saison: string;
  /** Présent quand le classement est calculé depuis le programme (une entrée par journée). */
  journee?: string;
  entrees: StandingEntry[];
};

export type TeamOfWeekPlayer = {
  id: number;
  nom: string;
  equipe: string;
  logo?: string | null;
  /** 1 = gardien, 2 = défense, 3 = milieu défensif, 4 = milieu offensif, 5 = attaque */
  ligne: number;
  ordre: number;
};

export type TeamOfWeek = {
  competition: string;
  categorie: string;
  saison: string;
  journee: string;
  joueurs: TeamOfWeekPlayer[];
};

export type ProgrammeMatch = {
  id: number;
  heure: string;
  domicile: string;
  logoDomicile?: string | null;
  scoreDomicile?: number | null;
  scoreExterieur?: number | null;
  exterieur: string;
  logoExterieur?: string | null;
  stade?: string | null;
};

export type ProgrammeDay = { date: string; matchs: ProgrammeMatch[] };

export type Programme = {
  competition: string;
  saison: string;
  journee: string;
  stade?: string | null;
  jours: ProgrammeDay[];
};

export type ShopProduct = {
  id: number;
  name: { fr: string; en: string };
  category: "jerseys" | "accessories" | "bags";
  price: string;
  image: string;
  isNew?: boolean;
  isSale?: boolean;
  oldPrice?: string;
  rating: number;
  reviews: number;
};

export type ClubApiTeam = {
  id: number;
  club_id: number;
  name: string;
  category: "Cadets" | "Juniors" | "Seniors";
  coach?: string;
};

export type ClubApiModel = {
  id: number;
  slug: string;
  name: string;
  acronym?: string;
  founded_at?: string;
  city?: string;
  description?: string;
  description_en?: string;
  logo?: string;
  hero?: string;
  primary_color?: string;
  secondary_color?: string;
  social?: { facebook?: string; youtube?: string };
  stats?: { teams_count: number; players_count: number };
  teams?: ClubApiTeam[];
};

export type ClubPlayerApiModel = {
  id: number;
  number: number;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  position: string;
  height: string;
  photo?: string;
};

export type TeamPlayerCardModel = {
  id: number;
  numero: number;
  prenom: string;
  nom: string;
  dateNaissance: string;
  poste: string;
  taille: string;
  photo?: string;
};

export type ClubGalleryPhoto = {
  id: number;
  url: string;
  legende?: string;
  categorie?: string;
};

export type Palmares = {
  id: number;
  club_id: number;
  competition: string;
  annee: number;
  rang: string;
  description?: string;
};

export type BilletInfo = {
  type: string;
  prix: string;
  disponible: number;
  total: number;
};

export type MatchBillets = {
  matchId: number;
  adversaire: string;
  date: string;
  competition: string;
  stade?: string;
  categorie: string;
  billets: BilletInfo[];
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
};

export type AdminAuthResponse = {
  token: string;
  user: AdminUser;
};

export type AdminResourceName =
  | "clubs"
  | "players"
  | "news"
  | "matches"
  | "standings"
  | "team-of-week"
  | "programme"
  | "products"
  | "palmares"
  | "tickets";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://ticojag.jss-gn.com/api/v1";

function toAbsoluteAssetUrl(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Static assets bundled with the Next.js front (public/images/...) stay relative.
  if (value.startsWith("/images/")) {
    return value;
  }

  const origin = new URL(API_BASE_URL).origin;
  const normalized = value.startsWith("/") ? value : `/${value}`;

  return `${origin}${normalized}`;
}

/** Transforme une réponse d'erreur Laravel ({"message": "..."} ou {"errors": {...}}) en texte brut. */
function readableApiError(raw: string): string {
  const text = raw.trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return text;

  try {
    const data = JSON.parse(text.slice(start, end + 1)) as { message?: unknown; errors?: Record<string, unknown> };
    const details = Object.values(data.errors ?? {})
      .flat()
      .filter((v): v is string => typeof v === "string");

    if (details.length > 0) return details.join(" ");
    if (typeof data.message === "string") return data.message;
  } catch {
    // Pas du JSON valide : on garde le texte tel quel.
  }

  return text;
}

async function requestJson<T>(
  path: string,
  options?: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    token?: string;
  }
): Promise<T> {
  const method = options?.method ?? "GET";
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options?.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const isFormData = options?.body instanceof FormData;

  if (options?.body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    cache: "no-store",
    headers,
    body: options?.body === undefined
      ? undefined
      : isFormData
        ? (options.body as FormData)
        : JSON.stringify(options.body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(readableApiError(errorText) || `API error ${response.status} for ${path}`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return (await response.json()) as T;
}

async function getJson<T>(path: string): Promise<T> {
  return requestJson<T>(path, { method: "GET" });
}

function pickArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data: unknown }).data)
  ) {
    return (payload as { data: T[] }).data;
  }

  return [];
}

export async function fetchClubArticles(clubSlug: string): Promise<NewsArticle[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/actualites`);
  return pickArray<NewsArticle>(payload);
}

export async function fetchClubCalendar(clubSlug: string): Promise<ClubMatch[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/calendrier`);
  return pickArray<ClubMatch>(payload);
}

export async function fetchClubResults(clubSlug: string): Promise<ClubMatch[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/resultats`);
  return pickArray<ClubMatch>(payload);
}

export async function fetchClubStandings(clubSlug: string): Promise<StandingGroup[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/classement`);
  const groups = pickArray<StandingGroup>(payload);

  return groups.map((group) => ({
    ...group,
    entrees: pickArray<StandingEntry>(group.entrees),
  }));
}

export async function fetchClubTeamOfWeek(clubSlug: string): Promise<TeamOfWeek[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/equipe-type`);
  const teams = pickArray<TeamOfWeek>(payload);

  return teams.map((team) => ({
    ...team,
    joueurs: pickArray<TeamOfWeekPlayer>(team.joueurs),
  }));
}

export async function fetchClubProgramme(clubSlug: string): Promise<Programme[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/programme`);

  return pickArray<Programme>(payload).map((p) => ({
    ...p,
    jours: pickArray<ProgrammeDay>(p.jours).map((d) => ({ ...d, matchs: pickArray<ProgrammeMatch>(d.matchs) })),
  }));
}

export async function fetchClubProducts(clubSlug: string): Promise<ShopProduct[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/boutique`);
  return pickArray<ShopProduct>(payload);
}

export async function fetchClubBySlug(clubSlug: string): Promise<ClubApiModel | null> {
  const payload = await getJson<{ data?: ClubApiModel } | ClubApiModel>(
    `/clubs/${clubSlug}?include=teams`
  );

  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data?: ClubApiModel }).data ?? null;
  }

  return (payload as ClubApiModel) ?? null;
}

export async function fetchClubsWithTeams(): Promise<ClubApiModel[]> {
  const payload = await getJson<unknown>("/clubs?include=teams&per_page=100");
  return pickArray<ClubApiModel>(payload);
}

export async function fetchClubPlayersByCategory(
  clubSlug: string,
  categorySlug: string
): Promise<TeamPlayerCardModel[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/players/${categorySlug}`);
  const players = pickArray<ClubPlayerApiModel>(payload);

  return players.map((player) => ({
    id: player.id,
    numero: player.number,
    prenom: player.first_name,
    nom: player.last_name,
    dateNaissance: player.date_of_birth,
    poste: player.position,
    taille: player.height,
    photo: toAbsoluteAssetUrl(player.photo),
  }));
}

export async function fetchClubPalmares(clubSlug: string): Promise<Palmares[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/palmares`);
  return pickArray<Palmares>(payload);
}

export async function fetchClubBillets(clubSlug: string): Promise<MatchBillets[]> {
  const payload = await getJson<unknown>(`/clubs/${clubSlug}/billets`);
  return pickArray<MatchBillets>(payload);
}

export async function fetchClubGallery(clubSlug: string): Promise<ClubGalleryPhoto[]> {
  const club = await fetchClubBySlug(clubSlug);

  if (!club?.id) {
    return [];
  }

  const payload = await getJson<unknown>(`/media?mediable_type=club&mediable_id=${club.id}`);

  return pickArray<Record<string, unknown>>(payload)
    .map((item) => ({
      id: Number(item.id),
      url: toAbsoluteAssetUrl(String(item.url ?? "")) || "",
      legende: typeof item.title === "string" ? item.title : undefined,
      categorie: typeof item.type === "string" ? item.type : undefined,
    }))
    .filter((item) => item.url);
}

export async function adminLogin(email: string, password: string): Promise<AdminAuthResponse> {
  return requestJson<AdminAuthResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function adminMe(token: string): Promise<AdminUser> {
  const response = await requestJson<{ user: AdminUser }>("/auth/me", {
    method: "GET",
    token,
  });

  return response.user;
}

export async function adminLogout(token: string): Promise<void> {
  await requestJson("/auth/logout", {
    method: "POST",
    token,
  });
}

export async function adminList<T = unknown>(resource: AdminResourceName, token: string): Promise<T[]> {
  const payload = await requestJson<unknown>(`/${resource}`, {
    method: "GET",
    token,
  });

  return pickArray<T>(payload);
}

export async function adminCreate<T = unknown>(
  resource: AdminResourceName,
  token: string,
  body: Record<string, unknown> | FormData
): Promise<T> {
  const payload = await requestJson<{ data?: T } | T>(`/${resource}`, {
    method: "POST",
    token,
    body,
  });

  return payload && typeof payload === "object" && "data" in payload
    ? ((payload as { data?: T }).data as T)
    : (payload as T);
}

export async function adminUpdate<T = unknown>(
  resource: AdminResourceName,
  id: number,
  token: string,
  body: Record<string, unknown> | FormData
): Promise<T> {
  // Laravel doesn't parse multipart bodies on PUT requests — use POST + method spoofing for file uploads.
  const isFormData = body instanceof FormData;
  if (isFormData) {
    body.append("_method", "PUT");
  }

  const payload = await requestJson<{ data?: T } | T>(`/${resource}/${id}`, {
    method: isFormData ? "POST" : "PUT",
    token,
    body,
  });

  return payload && typeof payload === "object" && "data" in payload
    ? ((payload as { data?: T }).data as T)
    : (payload as T);
}

export async function adminDelete(resource: AdminResourceName, id: number, token: string): Promise<void> {
  await requestJson(`/${resource}/${id}`, {
    method: "DELETE",
    token,
  });
}

/* ───────────────────────── Home aggregates ───────────────────────── */

export type ClubBrief = {
  slug: string;
  name: string;
  acronym?: string;
  logo?: string;
  primary_color?: string;
};

export type HomeNews = NewsArticle & { club?: ClubBrief | null };
export type HomeMatch = ClubMatch & { club?: ClubBrief | null };

export type PortalHome = {
  clubs: ClubApiModel[];
  featured_news: HomeNews[];
  next_match: HomeMatch | null;
  upcoming_matches: HomeMatch[];
  latest_results: HomeMatch[];
};

export type ClubHome = {
  club: ClubApiModel;
  featured_news: NewsArticle[];
  next_match: ClubMatch | null;
  upcoming_matches: ClubMatch[];
  latest_results: ClubMatch[];
  products: ShopProduct[];
  players: ClubPlayerApiModel[];
  palmares: Palmares[];
};

export function assetUrl(value?: string | null): string | undefined {
  return toAbsoluteAssetUrl(value ?? undefined);
}

function unwrap<T>(payload: unknown): T {
  return (payload && typeof payload === "object" && "data" in payload
    ? (payload as { data: T }).data
    : payload) as T;
}

const settled = <T,>(r: PromiseSettledResult<T>, fallback: T): T =>
  r.status === "fulfilled" ? r.value : fallback;

/** Accueil du portail : un seul appel `/home`, avec repli sur les endpoints par club. */
export async function fetchPortalHome(): Promise<PortalHome> {
  try {
    return unwrap<PortalHome>(await getJson<unknown>("/home"));
  } catch {
    const clubs = await fetchClubsWithTeams();
    const parts = await Promise.all(
      clubs.map(async (club) => {
        const brief: ClubBrief = {
          slug: club.slug,
          name: club.name,
          acronym: club.acronym,
          logo: club.logo,
          primary_color: club.primary_color,
        };
        const [news, cal, res] = await Promise.allSettled([
          fetchClubArticles(club.slug),
          fetchClubCalendar(club.slug),
          fetchClubResults(club.slug),
        ]);
        return {
          news: settled(news, []).map((n) => ({ ...n, club: brief })),
          cal: settled(cal, []).map((m) => ({ ...m, club: brief })),
          res: settled(res, []).map((m) => ({ ...m, club: brief })),
        };
      })
    );
    const upcoming = parts
      .flatMap((p) => p.cal)
      .filter((m) => new Date(m.date) >= new Date(new Date().toDateString()))
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      clubs,
      featured_news: parts
        .flatMap((p) => p.news)
        .sort((a, b) => b.datePublication.localeCompare(a.datePublication))
        .slice(0, 6),
      next_match: upcoming[0] ?? null,
      upcoming_matches: upcoming.slice(0, 6),
      latest_results: parts
        .flatMap((p) => p.res)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6),
    };
  }
}

/** Accueil d'un club : `/clubs/{slug}/home`, avec repli sur les endpoints existants. */
export async function fetchClubHome(slug: string): Promise<ClubHome | null> {
  try {
    return unwrap<ClubHome>(await getJson<unknown>(`/clubs/${slug}/home`));
  } catch {
    const club = await fetchClubBySlug(slug);
    if (!club) return null;
    const [news, cal, res, prods, pal] = await Promise.allSettled([
      fetchClubArticles(slug),
      fetchClubCalendar(slug),
      fetchClubResults(slug),
      fetchClubProducts(slug),
      fetchClubPalmares(slug),
    ]);
    const upcoming = settled(cal, [])
      .filter((m) => new Date(m.date) >= new Date(new Date().toDateString()))
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      club,
      featured_news: settled(news, []).slice(0, 9),
      next_match: upcoming[0] ?? null,
      upcoming_matches: upcoming.slice(0, 5),
      latest_results: settled(res, []).slice(0, 5),
      products: settled(prods, []).slice(0, 6),
      players: [],
      palmares: settled(pal, []).slice(0, 8),
    };
  }
}

/* ───────────────────────── Footer ───────────────────────── */

export type FooterData = {
  trophies: { competition: string; count: number; titles: boolean }[];
  squad: { title: string; club?: string; players: { id: number; name: string; number: number }[] }[];
  social: { club: string; links: { facebook?: string; youtube?: string; instagram?: string; x?: string; tiktok?: string } }[];
  clubs: ClubBrief[];
};

export async function fetchFooter(clubSlug?: string): Promise<FooterData | null> {
  try {
    return unwrap<FooterData>(await getJson<unknown>(clubSlug ? `/clubs/${clubSlug}/footer` : "/footer"));
  } catch {
    return null;
  }
}
