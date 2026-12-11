import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { ArrowRight, DoorClosed, Zap } from "lucide-react";
import type { PortfolioRow } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { USE_MOCK } from "@/api/client";
import { ErrorState, LoadingBlock } from "@/components/ui";
import { useAccess } from "@/features/auth/PropertyProvider";
import { deviceLabel } from "@/features/auth/permissions";
import { formatRupiah } from "@/lib/money";
import { monthName } from "@/lib/date";

function Dots({ filled, total, color }: { filled: number; total: number; color: string }) {
  return (
    <div className="dots" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} style={i < filled ? { background: color } : undefined} />
      ))}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: "late" | "pending" }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12.5px] text-ink-2">{label}</dt>
      <dd
        className={
          "num mt-0.5 truncate text-[16px] font-bold " +
          (tone === "late" ? "text-late-ink" : tone === "pending" ? "text-pending-ink" : "text-ink")
        }
      >
        {value}
      </dd>
    </div>
  );
}

function KostRow({ row, onOpen }: { row: PortfolioRow; onOpen: () => void }) {
  const { property: p, summary: s } = row;
  const digital = p.devices.smart_door || p.devices.smart_power;
  return (
    <article className="card grid gap-5 !p-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-center">
      <div className="min-w-0">
        <h2 className="truncate text-[17px] font-bold">{p.name}</h2>
        <p className="truncate text-[13px] text-ink-2">{p.address}</p>
        <span className="chip-note mt-2 gap-1.5">
          {digital ? (
            <>
              {p.devices.smart_door ? <DoorClosed size={13} aria-hidden /> : null}
              {p.devices.smart_power ? <Zap size={13} aria-hidden /> : null}
            </>
          ) : null}
          {deviceLabel(p.devices)}
        </span>
      </div>

      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="num font-display text-[30px] leading-none">{s.paid_count}</span>
          <span className="text-[13px] text-ink-2">dari {s.occupied} lunas</span>
        </div>
        <div className="mt-2.5">
          <Dots filled={s.paid_count} total={s.occupied} color="var(--color-paid)" />
        </div>
        <p className="mt-2 text-[12.5px] text-ink-2">
          {s.occupied} dari {s.total_rooms} kamar terisi
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        <Stat label="Sisa tagihan" value={s.outstanding ? formatRupiah(s.outstanding) : "Rp0"} />
        <Stat label="Telat" value={s.late_invoices} tone={s.late_invoices ? "late" : undefined} />
        <Stat
          label="Bukti menunggu"
          value={s.pending_payments}
          tone={s.pending_payments ? "pending" : undefined}
        />
      </dl>

      <button type="button" className="btn justify-self-start md:justify-self-end" onClick={onOpen}>
        Buka papan <ArrowRight size={15} aria-hidden />
      </button>
    </article>
  );
}

/** Ringkasan semua kost untuk admin: mana yang perlu didatangi hari ini. */
export function PortfolioPage() {
  const q = useQuery({ queryKey: keys.portfolio(), queryFn: api.getPortfolio, refetchInterval: 30_000 });
  const { select } = useAccess();
  const navigate = useNavigate();

  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  if (q.isPending) return <LoadingBlock lines={8} />;

  const rows = q.data;
  const t = rows.reduce(
    (a, r) => ({
      paid: a.paid + r.summary.paid_count,
      occupied: a.occupied + r.summary.occupied,
      rooms: a.rooms + r.summary.total_rooms,
      outstanding: a.outstanding + r.summary.outstanding,
      income: a.income + r.summary.income,
      expense: a.expense + r.summary.expense,
      late: a.late + r.summary.late_invoices,
      pending: a.pending + r.summary.pending_payments,
      tickets: a.tickets + r.summary.new_tickets,
    }),
    {
      paid: 0,
      occupied: 0,
      rooms: 0,
      outstanding: 0,
      income: 0,
      expense: 0,
      late: 0,
      pending: 0,
      tickets: 0,
    },
  );
  // Urutkan: yang paling butuh perhatian dulu.
  const sorted = [...rows].sort(
    (a, b) =>
      b.summary.late_invoices * 3 +
      b.summary.pending_payments * 2 +
      b.summary.new_tickets -
      (a.summary.late_invoices * 3 + a.summary.pending_payments * 2 + a.summary.new_tickets),
  );
  const open = (id: string) => {
    select(id);
    navigate("/");
  };

  return (
    <div className="flex flex-col gap-7">
      <header>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="text-[13px] font-semibold whitespace-nowrap text-ink-2">
            Semua kost · {monthName(rows[0]?.summary.month ?? "")}
          </span>
          {USE_MOCK ? <span className="chip-note whitespace-nowrap">Contoh, data dummy</span> : null}
        </div>
        <h1 className="font-display mt-2 text-[28px] leading-[1.2] sm:text-[32px]">
          <span className="num-u num">{t.paid}</span> dari <span className="num-u num">{t.occupied}</span>{" "}
          penghuni di {rows.length} kost sudah lunas.
        </h1>
        <p className="mt-1.5 text-[15px] text-ink-2">
          {t.outstanding ? `Sisa tagihan ${formatRupiah(t.outstanding)}. ` : "Tidak ada sisa tagihan. "}
          {t.occupied} dari {t.rooms} kamar terisi.
        </p>
      </header>

      <dl className="card grid grid-cols-2 gap-5 !p-5 sm:grid-cols-4">
        <Stat label="Pemasukan bulan ini" value={formatRupiah(t.income)} />
        <Stat label="Pengeluaran bulan ini" value={formatRupiah(t.expense)} />
        <Stat label="Tagihan telat" value={t.late} tone={t.late ? "late" : undefined} />
        <Stat label="Bukti menunggu dicek" value={t.pending} tone={t.pending ? "pending" : undefined} />
      </dl>

      <section aria-labelledby="judul-kost" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="judul-kost" className="font-display text-[22px]">
            Per kost
          </h2>
          <span className="text-[13px] text-ink-2">Urut dari yang paling perlu perhatian</span>
        </div>
        {sorted.map((r) => (
          <KostRow key={r.property.id} row={r} onOpen={() => open(r.property.id)} />
        ))}
      </section>
    </div>
  );
}
