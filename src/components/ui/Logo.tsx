/** Tanda SiKost: denah 2x2 kamar, satu kamar berwarna. */
export function Mark({ size = 28, inverted = false }: { size?: number; inverted?: boolean }) {
  const base = inverted ? "#fff" : "var(--color-ink)";
  const room = inverted ? "var(--color-ink)" : "#fff";
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden className="flex-none">
      <rect x="1" y="1" width="24" height="24" rx="7" fill={base} />
      <rect x="5" y="5" width="7.5" height="7.5" rx="1.5" fill="var(--color-carbon)" />
      <rect x="13.5" y="5" width="7.5" height="7.5" rx="1.5" fill={room} fillOpacity="0.92" />
      <rect x="5" y="13.5" width="7.5" height="7.5" rx="1.5" fill={room} fillOpacity="0.92" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill={room} fillOpacity="0.92" />
    </svg>
  );
}

/** Tanda + tulisan SiKost. */
export function Logo({ size = 28, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark size={size} inverted={inverted} />
      <span
        className={`text-[19px] font-bold tracking-[-0.035em] ${inverted ? "text-white" : "text-ink"}`}
        style={{ fontSize: Math.round(size * 0.68) }}
      >
        SiKost
      </span>
    </span>
  );
}
