import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Ban, Plus, Wallet } from "lucide-react";
import {
  Button,
  Dialog,
  DialogActions,
  ErrorState,
  Field,
  Input,
  LoadingBlock,
  MoneyInput,
  PageHeader,
  ReasonDialog,
  Receipt,
  SectionTitle,
  StatusBadge,
  useToast,
} from "@/components/ui";
import { ApiError, errorMessage } from "@/api/errors";
import { formatRupiah } from "@/lib/money";
import { formatDateTime } from "@/lib/date";
import { invoiceBadge, isOpenInvoice, outstanding, paymentBadge } from "@/lib/status";
import { useSettings } from "@/features/board/api";
import { CashDialog } from "@/features/board/components/CashDialog";
import { useAccess } from "@/features/auth/PropertyProvider";
import { useAddItem, useInvoiceDetail, useVoidInvoice } from "./api";

export function InvoiceDetailPage() {
  const { id = "" } = useParams();
  const detail = useInvoiceDetail(id);
  const settings = useSettings();
  const toast = useToast();
  const voidInv = useVoidInvoice();
  const [cash, setCash] = useState(false);
  const [add, setAdd] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const { can } = useAccess();

  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;
  if (detail.isPending) return <LoadingBlock lines={8} />;
  const { invoice: inv, payments } = detail.data;
  const open = isOpenInvoice(inv);
  const lastPaid = payments.filter((p) => p.status === "verified").at(-1);

  return (
    <>
      <Link
        to="/tagihan"
        className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-2 hover:text-carbon"
      >
        <ArrowLeft size={16} aria-hidden /> Tagihan
      </Link>
      <PageHeader
        title={inv.number}
        description={
          <span className="flex flex-wrap items-center gap-2">
            Kamar <span className="plate plate-sm">{inv.room_code}</span> · {inv.tenant_name} ·{" "}
            <StatusBadge badge={invoiceBadge(inv)} />
          </span>
        }
        actions={
          open ? (
            <>
              {can("cash.record") ? (
                <Button variant="primary" icon={<Wallet size={16} />} onClick={() => setCash(true)}>
                  Catat bayar tunai
                </Button>
              ) : null}
              {can("invoices.manage") ? (
                <>
                  <Button icon={<Plus size={16} />} onClick={() => setAdd(true)}>
                    Tambah item
                  </Button>
                  <Button variant="text" icon={<Ban size={16} />} onClick={() => setVoiding(true)}>
                    Batalkan tagihan
                  </Button>
                </>
              ) : null}
            </>
          ) : null
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
        <Receipt
          invoice={inv}
          payment={inv.status === "paid" ? lastPaid : undefined}
          property={settings.data ? { name: settings.data.name, address: settings.data.address } : undefined}
        />
        <section className="card p-5">
          <SectionTitle>Pembayaran</SectionTitle>
          {inv.void_reason ? <p className="note mt-2">Dibatalkan: {inv.void_reason}</p> : null}
          {payments.length === 0 ? (
            <p className="mt-2 text-sm text-ink-2">Belum ada pembayaran untuk tagihan ini.</p>
          ) : (
            <ul className="mt-2 flex flex-col">
              {payments.map((p) => (
                <li key={p.id} className="flex items-start gap-3 border-t border-rule py-3 first:border-t-0">
                  <div className="flex-1">
                    <p className="num font-semibold">{formatRupiah(p.amount)}</p>
                    <p className="text-[13px] text-ink-2">
                      {p.method === "cash" ? "Tunai" : `Transfer ${p.sender_bank ?? ""}`} ·{" "}
                      {formatDateTime(p.paid_at)}
                      {p.receipt_number ? ` · ${p.receipt_number}` : ""}
                    </p>
                    {p.reject_reason ? (
                      <p className="text-[13px] text-late-ink">Ditolak: {p.reject_reason}</p>
                    ) : null}
                  </div>
                  <StatusBadge badge={paymentBadge(p.status, p.method)} />
                </li>
              ))}
            </ul>
          )}
          {open ? (
            <p className="mt-3 border-t border-rule pt-3 text-sm">
              Sisa: <strong className="num">{formatRupiah(outstanding(inv))}</strong>
            </p>
          ) : null}
        </section>
      </div>

      <CashDialog
        key={`cash-${cash}`}
        open={cash}
        onOpenChange={setCash}
        invoice={{
          id: inv.id,
          number: inv.number,
          room_code: inv.room_code,
          tenant_name: inv.tenant_name,
          outstanding: outstanding(inv),
        }}
      />
      <AddItemDialog key={`add-${add}`} open={add} onOpenChange={setAdd} invoiceId={inv.id} />
      <ReasonDialog
        open={voiding}
        onOpenChange={setVoiding}
        title={`Batalkan ${inv.number}?`}
        description="Tagihan yang dibatalkan tidak dihitung sebagai piutang. Tidak bisa dibatalkan bila sudah ada pembayaran terverifikasi."
        submitLabel="Batalkan tagihan"
        submitVariant="danger"
        quickReasons={["Salah nominal", "Tagihan ganda", "Penghuni batal masuk"]}
        onSubmit={async (reason) => {
          await voidInv.mutateAsync({ id: inv.id, reason });
          toast.success("Tagihan dibatalkan");
        }}
      />
    </>
  );
}

function AddItemDialog({
  open,
  onOpenChange,
  invoiceId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  invoiceId: string;
}) {
  const toast = useToast();
  const add = useAddItem();
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!label.trim()) next.label = "Tulis nama item.";
    if (!(amount > 0)) next.amount = "Isi nominal.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      await add.mutateAsync({ id: invoiceId, label, amount });
      toast.success("Item ditambahkan");
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Tambah item tagihan">
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <Field label="Nama item" error={errors.label}>
          {(p) => (
            <Input
              {...p}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: Galon air"
            />
          )}
        </Field>
        <Field label="Nominal" error={errors.amount}>
          {(p) => <MoneyInput {...p} value={amount} onChange={setAmount} />}
        </Field>
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant="primary" loading={add.isPending}>
            Tambah item
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
