import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type ToastTone = "default" | "error";
interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

interface ToastApi {
  /** Pakai kata kerja yang sama dengan tombolnya: "Pembayaran diverifikasi". */
  success: (text: string) => void;
  error: (text: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((text: string, tone: ToastTone) => {
    const id = nextId++;
    setItems((xs) => [...xs, { id, text, tone }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), tone === "error" ? 5000 : 2800);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({ success: (t) => push(t, "default"), error: (t) => push(t, "error") }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2"
        aria-live="polite"
        role="status"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className={
              t.tone === "error"
                ? "max-w-[min(520px,calc(100vw-32px))] rounded-full bg-late-soft px-5 py-2.5 font-semibold text-late-ink shadow-[0_10px_30px_-10px_rgba(0,0,0,0.3)]"
                : "max-w-[min(520px,calc(100vw-32px))] rounded-full bg-ink px-5 py-2.5 font-semibold text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.4)]"
            }
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast harus dipakai di dalam ToastProvider");
  return ctx;
}
