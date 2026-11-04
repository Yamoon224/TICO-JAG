"use client";

import { useAdminSession } from "@/components/admin/admin-context";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, login, loading } = useAdminSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      router.replace("/admin/dashboard");
    }
  }, [user]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");

    try {
      await login(email, password);
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
    } finally {
      setPending(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen site-bg flex items-center justify-center">
        <p className="text-sm text-white/70">Chargement...</p>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0d0d3b]/40 focus:bg-white transition";

  return (
    <div className="min-h-screen grid lg:grid-cols-12">
      {/* ── 7/12 : image des deux clubs ───────────────────── */}
      <aside className="relative hidden lg:flex lg:col-span-7 overflow-hidden text-white bg-[#0d0d3b]">
        <div className="absolute inset-0 grid grid-cols-2">
          <div className="relative">
            <Image src="/images/jag-hero.png" alt="Jaguar Académie Guinée" fill priority className="object-cover" />
            <div className="absolute inset-0 bg-[#CC0000]/25 mix-blend-multiply" />
          </div>
          <div className="relative">
            <Image src="/images/atletico-hero.png" alt="Club Atlético de Colèah" fill priority className="object-cover" />
            <div className="absolute inset-0 bg-[#F5B800]/20 mix-blend-multiply" />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d3b] via-[#0d0d3b]/60 to-[#0d0d3b]/30" />

        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          <div className="flex items-center gap-3">
            <Image src="/images/FGF-Logo.png" alt="FGF" width={56} height={56} className="h-14 w-auto object-contain" />
            <span className="font-display font-black uppercase text-xl tracking-wide">Guinée Football Clubs</span>
          </div>

          <div>
            <div className="flex items-center gap-5 mb-8">
              <Image src="/images/jag-logo.png" alt="JAG" width={88} height={88} className="h-20 w-20 rounded-full object-cover bg-white/10 ring-2 ring-white/40" />
              <Image src="/images/atletico-logo.png" alt="Atlético" width={88} height={88} className="h-20 w-20 rounded-full object-cover bg-white/10 ring-2 ring-white/40" />
            </div>
            <h2 className="font-display font-black uppercase leading-[0.92] tracking-tight text-6xl xl:text-7xl max-w-xl text-balance">
              Jaguar Académie Guinée <span style={{ color: "#fcc22b" }}>&amp;</span> Atlético de Colèah
            </h2>
            <p className="mt-6 max-w-md text-white/75 text-base leading-relaxed">
              Pilotez les actualités, les matchs, la billetterie et la boutique des deux clubs depuis un seul espace.
            </p>
          </div>
        </div>
      </aside>

      {/* ── 5/12 : carte du formulaire ────────────────────── */}
      <main className="lg:col-span-5 flex flex-col items-center justify-center bg-slate-100 p-4 sm:p-8 min-h-screen">
        <div className="lg:hidden flex items-center gap-3 mb-6">
          <Image src="/images/jag-logo.png" alt="JAG" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
          <Image src="/images/atletico-logo.png" alt="Atlético" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
        </div>

        <div className="w-full max-w-md bg-white rounded-[2rem] p-8 sm:p-10 shadow-xl border border-slate-200/70">
          <h1 className="font-display font-black uppercase text-4xl leading-none text-[#0d0d3b]">Espace administrateur</h1>
          <p className="text-sm text-slate-500 mt-3 mb-8">Connectez-vous pour gérer les clubs, matchs, actualités et billetterie.</p>

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5" htmlFor="email">Adresse e-mail</label>
              <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="admin@exemple.com" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5" htmlFor="password">Mot de passe</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${input} pr-11`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3.5 inline-flex items-center text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl py-3.5 text-sm font-extrabold uppercase tracking-wide text-[#0d0d3b] hover:brightness-95 transition disabled:opacity-60"
              style={{ background: "#fcc22b" }}
              disabled={pending}
            >
              {pending ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 text-red-700 text-xs px-4 py-3">
              {error}
            </p>
          )}

          <a href="/" className="mt-8 block text-center text-xs font-semibold text-slate-500 hover:text-slate-800">
            &larr; Retour au site
          </a>
        </div>
      </main>
    </div>
  );
}
