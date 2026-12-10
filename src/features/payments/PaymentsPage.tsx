import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import type { Payment } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { errorMessage } from "@/api/errors";
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingBlock,
  PageHeader,
  ReasonDialog,
  StatusBadge,
  Tabs,
  useToast,
} from "@/components/ui";
import { invalidateOperational } from "@/features/board/api";
import { formatRupiah } from "@/lib/money";
import { formatDateTime, formatShort } from "@/lib/date";
import { paymentBadge } from "@/lib/status";
import { cx } from "@/lib/cx";

type View = "pending" | "processed";

/** A4 Pembayaran: antrean verifikasi dua kolom. Pintasan V verifikasi, T tolak, J/K pindah. */
export function PaymentsPage() {
  const [params, setParams] = useSearchParams();
  const view = (params.get("lihat") as View) || "pending";
  const list = useQuery({
    queryKey: view === "pending" ? keys.payments.pending() : keys.payments.processed(),
    queryFn: () => api.listPayments({ status: view }),
  });
  const counts = useQuery({ queryKey: keys.payments.pending(), queryFn: () => api.listPayments({ status: "pending" }) });
  const items = list.data ?? [];
  const selectedId = params.get("id");
  const current = items.find((p) => p.id === selectedId) ?? items[0];

  const select = (id: string | undefined) => {
    const next = new URLSearchParams(params);
    if (id) next.set("id", id);
    else next.delete("id");
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Pembayaran"
        description="Cocokkan bukti transfer dengan mutasi rekening sebelum memverifikasi."
      />
      <div className="mb-4">
        <Tabs
          label="Antrean pembayaran"
          items={[
            { id: "pending", label: "Menunggu dicek", count: counts.data?.length },
            { id: "processed", label: "Sudah diproses" },
          ]}
          value={view}
          onChange={(v) => setParams({ lihat: v }, { replace: true })}
        />
      </div>
      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingBlock lines={6} />
      ) : items.length === 0 ? (
        <EmptyState
          text={view === "pending" ? "Tidak ada bukti transfer yang menunggu. Semua sudah dicek." : "Belum ada pembayaran yang diproses."}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ul className="card flex flex-col p-2" aria-label="Daftar pembayaran">
            {items.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => select(p.id)}
                  aria-current={current?.id === p.id}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-[20px] px-3.5 py-3 text-left",
                    current?.id === p.id ? "bg-carbon-wash" : "hover:bg-surface-2",
                  )}
                >
                  <span className="plate plate-sm">{p.room_code}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{p.tenant_name}</span>
                    <span className="block text-[13px] text-ink-2">{formatDateTime(p.paid_at)}</span>
                  </span>
                  <span className="num text-sm font-semibold">{formatRupiah(p.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
          {current ? (
            <PaymentReview
              key={current.id}
              payment={current}
              onNavigate={(dir) => {
                const idx = items.findIndex((p) => p.id === current.id);
                const next = items[idx + dir];
                if (next) select(next.id);
              }}
              onDone={() => {
                const idx = items.findIndex((p) => p.id === current.id);
                select((items[idx + 1] ?? items[idx - 1])?.id);
              }}
            />
          ) : null}
        </div>
      )}
    </>
  );
}

function PaymentReview({
  payment: p,
  onNavigate,
  onDone,
}: {
  payment: Payment;
  onNavigate: (dir: 1 | -1) => void;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  const [rejecting, setRejecting] = useState(false);
  const verify = useMutation({ mutationFn: api.verifyPayment, onSuccess: () => invalidateOperational(qc) });
  const reject = useMutation({
    mutationFn: (reason: string) => api.rejectPayment(p.id, { reason }),
    onSuccess: () => invalidateOperational(qc),
  });
  const pending = p.status === "pending";
  const diff = p.amount - p.invoice_outstanding;

  async function doVerify() {
    try {
      const res = await verify.mutateAsync(p.id);
      toast.success(`Pembayaran diverifikasi. Kwitansi ${res.receipt_number}.`);
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (rejecting || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === "j") onNavigate(1);
      else if (k === "k") onNavigate(-1);
      else if (pending && k === "v" && !verify.isPending) void doVerify();
      else if (pending && k === "t") setRejecting(true);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className="card grid gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_300px]" aria-label={`Pembayaran ${p.tenant_name}`}>
      <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-[22px] bg-surface-2">
        {p.proof_url ? (
          <img src={p.proof_url} alt={`Bukti transfer ${p.tenant_name}`} className="max-h-[520px] w-auto object-contain" />
        ) : (
          <p className="text-sm text-ink-2">{p.method === "cash" ? "Bayar tunai, tanpa bukti transfer." : "Tidak ada gambar bukti."}</p>
        )}
      </div>
      <div className="flex flex-col gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm">
            <span className="plate plate-sm">{p.room_code}</span> {p.tenant_name}
          </p>
          <p className="num font-display mt-2 text-2xl">{formatRupiah(p.amount)}</p>
          <StatusBadge badge={paymentBadge(p.status, p.method)} />
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-ink-2">Tagihan</dt>
          <dd>
            <Link className="font-semibold text-carbon hover:underline" to={`/tagihan/${p.invoice_id}`}>
              {p.invoice_number}
            </Link>
          </dd>
          <dt className="text-ink-2">Sisa tagihan</dt>
          <dd className="num">{formatRupiah(p.invoice_outstanding)}</dd>
          <dt className="text-ink-2">Jatuh tempo</dt>
          <dd>{formatShort(p.invoice_due_date)}</dd>
          <dt className="text-ink-2">Pengirim</dt>
          <dd>{p.sender_name ? `${p.sender_name}, ${p.sender_bank}` : "–"}</dd>
          <dt className="text-ink-2">Dikirim</dt>
          <dd>{formatDateTime(p.paid_at)}</dd>
          {p.receipt_number ? (
            <>
              <dt className="text-ink-2">Kwitansi</dt>
              <dd>{p.receipt_number}</dd>
            </>
          ) : null}
          {p.reject_reason ? (
            <>
              <dt className="text-ink-2">Alasan tolak</dt>
              <dd>{p.reject_reason}</dd>
            </>
          ) : null}
        </dl>
        {pending ? (
          <>
            <p className="note text-sm">
              {diff === 0
                ? "Nominal sama dengan sisa tagihan. Tagihan akan lunas."
                : diff < 0
                  ? `Kurang ${formatRupiah(-diff)} dari sisa tagihan. Tagihan tercatat dibayar sebagian.`
                  : `Lebih ${formatRupiah(diff)} dari sisa tagihan. Tidak bisa diverifikasi, tolak dan minta kirim ulang.`}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" icon={<Check size={16} />} onClick={doVerify} loading={verify.isPending}>
                Verifikasi <kbd className="kbd">V</kbd>
              </Button>
              <Button variant="danger" icon={<X size={16} />} onClick={() => setRejecting(true)}>
                Tolak <kbd className="kbd">T</kbd>
              </Button>
            </div>
            <p className="text-[13px] text-ink-2">
                <kbd className="kbd">J</kbd> / <kbd className="kbd">K</kbd> pindah ke bukti berikut/sebelumnya
            </p>
          </>
        ) : null}
      </div>
      <ReasonDialog
        open={rejecting}
        onOpenChange={setRejecting}
        title="Tolak bukti transfer"
        description="Penghuni diberi tahu alasannya dan bisa mengirim bukti baru."
        submitLabel="Tolak bukti"
        submitVariant="danger"
        quickReasons={["Dana belum masuk rekening", "Nominal tidak sesuai", "Bukti tidak terbaca", "Bukan rekening kost"]}
        onSubmit={async (reason) => {
          await reject.mutateAsync(reason);
          toast.success("Bukti transfer ditolak");
          onDone();
        }}
      />
    </section>
  );
}
