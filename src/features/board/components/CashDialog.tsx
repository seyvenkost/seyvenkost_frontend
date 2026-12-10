import { useState, type FormEvent } from "react";
import { Button, Dialog, DialogActions, Field, Input, MoneyInput, useToast } from "@/components/ui";
import { ApiError, errorMessage } from "@/api/errors";
import { formatRupiah } from "@/lib/money";
import { useAuth } from "@/features/auth/AuthProvider";
import { useRecordCash } from "../api";

interface CashDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: { id: string; number: string; room_code: string; tenant_name: string; outstanding: number };
}

/** "Catat bayar tunai" — langsung terverifikasi dan membuat kwitansi. */
export function CashDialog({ open, onOpenChange, invoice }: CashDialogProps) {
  const { user } = useAuth();
  const toast = useToast();
  const cash = useRecordCash();
  const [amount, setAmount] = useState(invoice.outstanding);
  const [by, setBy] = useState(user?.name ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!(amount > 0)) next.amount = "Isi nominal yang diterima.";
    else if (amount > invoice.outstanding) next.amount = `Maksimal ${formatRupiah(invoice.outstanding)}.`;
    if (!by.trim()) next.received_by = "Tulis siapa yang menerima uang.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const pay = await cash.mutateAsync({ invoice_id: invoice.id, amount, received_by: by });
      toast.success(`Bayar tunai dicatat. Kwitansi ${pay.receipt_number}.`);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat bayar tunai"
      description={`${invoice.number}, kamar ${invoice.room_code}, ${invoice.tenant_name}. Sisa ${formatRupiah(invoice.outstanding)}.`}
    >
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <Field label="Nominal diterima" error={errors.amount} help="Boleh kurang dari sisa (bayar sebagian).">
          {(p) => <MoneyInput {...p} value={amount} onChange={setAmount} />}
        </Field>
        <Field label="Diterima oleh" error={errors.received_by}>
          {(p) => <Input {...p} value={by} onChange={(e) => setBy(e.target.value)} />}
        </Field>
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant="primary" loading={cash.isPending}>
            Catat bayar tunai
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
