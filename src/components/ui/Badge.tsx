import type { BadgeTone, StatusBadge as StatusBadgeData } from "@/lib/status";

const COLORS: Record<BadgeTone, { dot: string; text: string }> = {
  paid: { dot: "var(--color-paid)", text: "var(--color-paid-ink)" },
  due: { dot: "var(--color-due)", text: "var(--color-due-ink)" },
  late: { dot: "var(--color-late)", text: "var(--color-late-ink)" },
  pending: { dot: "var(--color-pending)", text: "var(--color-pending-ink)" },
  muted: { dot: "var(--color-ink-3)", text: "var(--color-ink-2)" },
};

/** Badge status: titik 8px + teks, tanpa latar penuh (docs/09 §6). */
export function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  const c = COLORS[tone];
  return (
    <span className="inline-flex items-center gap-[7px] font-semibold whitespace-nowrap" style={{ color: c.text }}>
      <i className="inline-block size-2 rounded-full" style={{ background: c.dot }} aria-hidden />
      {children}
    </span>
  );
}

export function StatusBadge({ badge }: { badge: StatusBadgeData }) {
  return <Badge tone={badge.tone}>{badge.text}</Badge>;
}
