"use client";

import { ADMIN_NAV_ITEMS, ADMIN_RESOURCE_LABELS } from "@/components/admin/admin-config";
import { useAdminSession } from "@/components/admin/admin-context";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";
import { adminBtn } from "@/components/admin/admin-ui";
import {
  Building2, CalendarDays, CalendarRange, LayoutDashboard, LogOut, Menu, Newspaper, RefreshCw, ShoppingBag, Ticket, Trophy, Users, UsersRound,
  type LucideIcon,
} from "lucide-react";

const NAV_ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  clubs: Building2,
  players: Users,
  news: Newspaper,
  matches: CalendarDays,
  programme: CalendarRange,
  "team-of-week": UsersRound,
  products: ShoppingBag,
  palmares: Trophy,
  tickets: Ticket,
};

function AdminSidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="bg-[#0d0d3b] text-slate-200 p-4 lg:p-5 border-r border-white/10 h-full lg:sticky lg:top-0 lg:h-screen overflow-y-auto">
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-3">
          <div className="size-8 rounded-md bg-white/10 flex items-center justify-center">
            <LayoutDashboard size={16} />
          </div>
          <div>
            <p className="font-semibold text-sm">Admin Console</p>
            <p className="text-xs text-slate-400">Guinee Football Club</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-md px-3 py-2">
          <Image
            src="/images/atletico-logo.png"
            alt="Logo Atletico"
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
          <Image
            src="/images/jag-logo.png"
            alt="Logo JAG"
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
        </div>
      </div>

      <nav className="space-y-1" aria-label="Navigation admin">
        {ADMIN_NAV_ITEMS.map((item) => {
          const href = `/admin/${item.resource}`;
          const active = pathname === href;
          return (
            <Link
              key={item.resource}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                active
                  ? "bg-white/10 text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:rounded-sm before:bg-[#fcc22b]"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {(() => {
                const Icon = NAV_ICONS[item.resource] ?? LayoutDashboard;
                return <Icon size={16} className={active ? "text-[#fcc22b]" : ""} />;
              })()}
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout, refreshReferenceData } = useAdminSession();

  const currentResource = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return parts[1] ?? "clubs";
  }, [pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-sm text-slate-500">Chargement de l'espace admin...</p>
      </div>
    );
  }

  if (!user) {
    router.replace("/admin/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid lg:grid-cols-[260px_1fr] min-h-screen">
        <div className="hidden lg:block">
          <AdminSidebar pathname={pathname} />
        </div>

        <div className="min-h-screen min-w-0">
          <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex lg:hidden items-center justify-center size-9 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100"
                    aria-label="Ouvrir le menu admin"
                  >
                    <Menu size={16} />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[280px] p-0 bg-[#0d0d3b] border-white/10">
                  <AdminSidebar pathname={pathname} />
                </SheetContent>
              </Sheet>

              <div>
                <p className="text-xs text-slate-500">Administration</p>
                <h1 className="text-sm sm:text-base font-semibold text-slate-900">
                  {ADMIN_RESOURCE_LABELS[currentResource as keyof typeof ADMIN_RESOURCE_LABELS] ??
                    "Dashboard"}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => void refreshReferenceData()}
                className={adminBtn.outline}
              >
                <RefreshCw size={14} />
                <span className="hidden sm:inline">Synchroniser</span>
              </button>
              <div className="hidden sm:block text-right">
                <p className="text-xs text-slate-900 font-medium">{user.name}</p>
                <p className="text-[11px] text-slate-500">{user.email}</p>
              </div>
              <button
                onClick={async () => {
                  await logout();
                  router.replace("/admin/login");
                }}
                className={adminBtn.primary}
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Deconnexion</span>
              </button>
            </div>
          </header>

          <main className="p-4 sm:p-6 max-w-[1400px]">{children}</main>
        </div>
      </div>
    </div>
  );
}
