import * as RD from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  width?: number;
}

export function Dialog({ open, onOpenChange, title, description, children, width = 520 }: DialogProps) {
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-50 bg-[rgba(15,30,51,0.22)] backdrop-blur-[2px]" />
        <RD.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[var(--radius-sheet)] border border-white/80 bg-paper p-6 shadow-[0_24px_60px_rgba(15,30,51,0.16),0_0_0_1px_rgba(15,30,51,0.05)]"
          style={{ maxWidth: width }}
        >
          <div className="mb-1.5 flex items-start justify-between gap-4">
            <RD.Title className="font-display text-[22px]">{title}</RD.Title>
            <RD.Close className="btn btn-text text-ink-2" aria-label="Tutup">
              <X size={20} aria-hidden />
            </RD.Close>
          </div>
          {description ? (
            <RD.Description className="mb-4 text-ink-2">{description}</RD.Description>
          ) : (
            <RD.Description className="sr-only">{title}</RD.Description>
          )}
          {children}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

/** Baris tombol di bawah form dialog: aksi utama + Batal. */
export function DialogActions({ children, onCancel }: { children: ReactNode; onCancel: () => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {children}
      <button type="button" className="btn" onClick={onCancel}>
        Batal
      </button>
    </div>
  );
}
