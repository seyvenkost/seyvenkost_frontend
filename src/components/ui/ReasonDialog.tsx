import { useState, type FormEvent, type ReactNode } from "react";
import { Dialog, DialogActions } from "./Dialog";
import { Field } from "./Field";
import { Input } from "./Input";
import { Button, type ButtonVariant } from "./Button";
import { ApiError, errorMessage } from "@/api/errors";

interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  submitLabel: string;
  submitVariant?: ButtonVariant;
  placeholder?: string;
  quickReasons?: string[];
  initialValue?: string;
  onSubmit: (reason: string) => Promise<unknown>;
}

/**
 * Dialog dengan alasan wajib: putus/nyalakan listrik, tolak bukti, batalkan tagihan.
 * Komponen ini di-mount ulang tiap kali dibuka (pemanggil memberi `key`) agar isian bersih.
 */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  submitVariant = "primary",
  placeholder,
  quickReasons,
  initialValue = "",
  onSubmit,
}: ReasonDialogProps) {
  const [reason, setReason] = useState(initialValue);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Tulis alasannya. Alasan dicatat di log.");
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await onSubmit(reason.trim());
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof ApiError ? (err.fields.reason ?? err.message) : errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description={description}>
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        {quickReasons?.length ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan cepat">
            {quickReasons.map((r) => (
              <button key={r} type="button" className="chip" aria-pressed={reason === r} onClick={() => setReason(r)}>
                {r}
              </button>
            ))}
          </div>
        ) : null}
        <Field label="Alasan" error={error}>
          {(p) => (
            <Input {...p} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={placeholder} />
          )}
        </Field>
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant={submitVariant} loading={busy}>
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
