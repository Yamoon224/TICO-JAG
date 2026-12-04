/** Styles partagés du backoffice : angles `rounded-md` partout, focus visible, tailles tactiles confortables. */
export const adminInput =
  "w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition focus:outline-none focus:border-[#0d0d3b] focus:ring-2 focus:ring-[#0d0d3b]/15 disabled:opacity-60";

const btnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-md h-9 px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d3b]/30 disabled:opacity-60 disabled:pointer-events-none";

export const adminBtn = {
  primary: `${btnBase} bg-[#0d0d3b] text-white hover:bg-[#1b1b4f]`,
  accent: `${btnBase} bg-[#fcc22b] text-[#0d0d3b] hover:brightness-95`,
  outline: `${btnBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`,
  danger: `${btnBase} bg-red-600 text-white hover:bg-red-700`,
  ghost: `${btnBase} text-slate-600 hover:bg-slate-100`,
  icon: "inline-flex size-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d3b]/30",
  iconDanger:
    "inline-flex size-8 items-center justify-center rounded-md border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300",
};

export const adminCard = "bg-white border border-slate-200 rounded-md shadow-xs";

/** Surcharges des modales (shadcn Dialog / AlertDialog). */
export const adminModal = "rounded-md border-slate-200 p-0 gap-0 shadow-2xl overflow-hidden";
