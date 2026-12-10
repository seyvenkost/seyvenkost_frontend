import type { ReactNode } from "react";
import { errorMessage } from "@/api/errors";
import { Button } from "./Button";

/** Kosong: satu kalimat + satu aksi (docs/09 §6). */
export function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-[var(--radius-card)] bg-surface-2 px-5 py-6 text-ink-2">
      <p>{text}</p>
      {action}
    </div>
  );
}

/** Error: apa yang terjadi + cara memperbaiki. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-[var(--radius-card)] bg-late-soft px-5 py-5 text-late-ink">
      <p className="font-semibold">{errorMessage(error)}</p>
      {onRetry ? (
        <Button size="sm" onClick={onRetry}>
          Muat ulang
        </Button>
      ) : null}
    </div>
  );
}

export function LoadingBlock({ lines = 3, label = "Memuat data" }: { lines?: number; label?: string }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-2" style={{ width: `${100 - i * 12}%` }} />
      ))}
    </div>
  );
}
