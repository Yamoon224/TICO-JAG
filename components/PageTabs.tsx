/** Onglets en pilule, centrés, pour filtrer le contenu d'une sous-page. */
export function PageTabs<T extends string>({
  options,
  active,
  onChange,
}: {
  options: { value: T; label: string }[];
  active: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="px-4 sm:px-8 pt-8">
      <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-full bg-muted p-1.5 flex gap-1">
        {options.map((opt) => {
          const isActive = active === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-[#0d0d3b] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-card"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
