import { useState, type FormEvent } from "react";
import { Button, Dialog, DialogActions, Field, Input, useToast } from "@/components/ui";
import { ApiError, errorMessage } from "@/api/errors";
import { addDays, formatShort } from "@/lib/date";
import { useSetPowerHold } from "../api";

interface HoldDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leaseId: string;
  roomCode: string;
  today: string;
  current: { until_date: string; reason: string } | null;
}

/** Tunda pemutusan listrik otomatis sampai tanggal tertentu (power_holds). */
export function HoldDialog({ open, onOpenChange, leaseId, roomCode, today, current }: HoldDialogProps) {
  const toast = useToast();
  const hold = useSetPowerHold();
  const [until, setUntil] = useState(current?.until_date ?? addDays(today, 3));
  const [reason, setReason] = useState(current?.reason ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!until) next.until_date = "Pilih tanggal.";
    else if (until < today) next.until_date = "Pilih hari ini atau setelahnya.";
    if (!reason.trim()) next.reason = "Tulis alasannya, misalnya janji bayar.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      await hold.mutateAsync({ leaseId, hold: { until_date: until, reason } });
      toast.success(`Pemutusan kamar ${roomCode} ditunda sampai ${formatShort(until)}`);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  async function clear() {
    try {
      await hold.mutateAsync({ leaseId, hold: null });
      toast.success("Penundaan pemutusan dihapus");
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Tunda pemutusan kamar ${roomCode}`}
      description="Listrik tidak diputus otomatis sampai tanggal ini. Bila sedang diputus, listrik langsung dinyalakan."
    >
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <Field label="Sampai tanggal" error={errors.until_date}>
          {(p) => <Input {...p} type="date" min={today} value={until} onChange={(e) => setUntil(e.target.value)} />}
        </Field>
        <Field label="Alasan" error={errors.reason}>
          {(p) => (
            <Input
              {...p}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: janji bayar setelah gajian"
            />
          )}
        </Field>
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant="primary" loading={hold.isPending}>
            Simpan penundaan
          </Button>
          {current ? (
            <Button variant="text" onClick={clear}>
              Hapus penundaan
            </Button>
          ) : null}
        </DialogActions>
      </form>
    </Dialog>
  );
}
