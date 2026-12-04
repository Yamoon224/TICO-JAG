import type { AdminResourceName } from "@/lib/api";

export type AdminNavResourceName = "dashboard" | AdminResourceName;

export const ADMIN_NAV_ITEMS: Array<{ resource: AdminNavResourceName; label: string }> = [
  { resource: "dashboard", label: "Dashboard" },
  { resource: "clubs", label: "Clubs" },
  { resource: "players", label: "Joueurs" },
  { resource: "news", label: "Actualites" },
  { resource: "matches", label: "Matchs" },
  { resource: "programme", label: "Programme" },
  { resource: "team-of-week", label: "Equipe type" },
  { resource: "products", label: "Produits" },
  { resource: "palmares", label: "Palmares" },
  { resource: "tickets", label: "Billets" },
];

export const ADMIN_RESOURCE_LABELS: Record<AdminNavResourceName, string> = {
  dashboard: "Vue d'ensemble",
  clubs: "Gestion des clubs",
  players: "Gestion des joueurs",
  news: "Gestion des actualites",
  matches: "Gestion des matchs",
  standings: "Gestion des classements",
  programme: "Programme de la journee",
  "team-of-week": "Gestion de l'equipe type (XI de la journee)",
  products: "Gestion des produits",
  palmares: "Gestion du palmares",
  tickets: "Gestion des billets",
};
