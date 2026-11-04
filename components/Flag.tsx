/** Drapeaux ronds en SVG (les emojis de drapeaux ne s'affichent pas sous Windows). */
export function Flag({ code, className = "w-6 h-6" }: { code: "fr" | "en"; className?: string }) {
  const base = `${className} rounded-full overflow-hidden shrink-0 ring-1 ring-black/10`;

  if (code === "fr") {
    return (
      <svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice" className={base} role="img" aria-label="Français">
        <rect width="1" height="2" fill="#0055A4" />
        <rect x="1" width="1" height="2" fill="#FFFFFF" />
        <rect x="2" width="1" height="2" fill="#EF4135" />
      </svg>
    );
  }

  // USA : 13 bandes + canton bleu étoilé (aligné à gauche pour rester visible dans le cercle)
  return (
    <svg viewBox="0 0 19 10" preserveAspectRatio="xMinYMid slice" className={base} role="img" aria-label="English">
      <rect width="19" height="10" fill="#FFFFFF" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} y={(i * 2 * 10) / 13} width="19" height={10 / 13} fill="#B22234" />
      ))}
      <rect width="7.6" height={(7 * 10) / 13} fill="#3C3B6E" />
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 5 }).map((_, c) => (
          <circle key={`${r}-${c}`} cx={0.9 + c * 1.45} cy={0.85 + r * 1.2} r="0.32" fill="#FFFFFF" />
        )),
      )}
    </svg>
  );
}
