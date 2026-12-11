import { Link, useSearchParams } from "react-router";
import { FilePlus2, Search, X } from "lucide-react";
import {
  ButtonLink,
  EmptyState,
  ErrorState,
  Input,
  LoadingBlock,
  PageHeader,
  StatusBadge,
  Tabs,
} from "@/components/ui";
import { formatRupiah } from "@/lib/money";
import { formatPeriod, formatShort } from "@/lib/date";
import { invoiceBadge, outstanding } from "@/lib/status";
import { useAccess } from "@/features/auth/PropertyProvider";
import { useInvoices, type InvoiceTab } from "./api";

const TABS: { id: InvoiceTab; label: string }[] = [
  { id: "open", label: "Belum lunas" },
  { id: "late", label: "Terlambat" },
  { id: "paid", label: "Lunas" },
  { id: "void", label: "Dibatalkan" },
  { id: "all", label: "Semua" },
];

/** A3 Tagihan: daftar per tab, cari, filter kamar dari URL. */
export function InvoicesPage() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as InvoiceTab) || "open";
  const room = params.get("kamar") ?? undefined;
  const q = params.get("q") ?? "";
  const list = useInvoices({ tab, room, q });
  const { can } = useAccess();

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Tagihan"
        description="Tagihan bulanan terbit otomatis dari kontrak. Tagihan manual untuk biaya di luar sewa."
        actions={
          can("invoices.manage") ? (
            <ButtonLink to="/tagihan/baru" variant="primary">
              <FilePlus2 size={16} aria-hidden /> Buat tagihan manual
            </ButtonLink>
          ) : null
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs
          label="Status tagihan"
          items={TABS.map((t) => ({ ...t, count: list.data?.counts[t.id] }))}
          value={tab}
          onChange={(id) => set("tab", id)}
        />
        <div className="relative ml-auto w-full max-w-[280px]">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input
            aria-label="Cari nama penghuni atau nomor tagihan"
            placeholder="Cari nama atau nomor"
            className="pl-9"
            value={q}
            onChange={(e) => set("q", e.target.value)}
          />
        </div>
      </div>
      {room ? (
        <p className="mb-3 flex items-center gap-2 text-sm">
          Kamar <span className="plate plate-sm">{room}</span>
          <button type="button" className="chip" onClick={() => set("kamar", null)}>
            <X size={14} aria-hidden /> Hapus filter
          </button>
        </p>
      ) : null}

      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingBlock lines={6} />
      ) : list.data.data.length === 0 ? (
        <EmptyState text="Tidak ada tagihan di sini." />
      ) : (
        <div className="table-wrap card">
          <table className="table">
            <thead>
              <tr>
                <th>Kamar</th>
                <th>Penghuni</th>
                <th>Nomor</th>
                <th>Periode</th>
                <th>Jatuh tempo</th>
                <th className="text-right">Total</th>
                <th className="text-right">Sisa</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.data.data.map((i) => (
                <tr key={i.id}>
                  <td>
                    <span className="plate plate-sm">{i.room_code}</span>
                  </td>
                  <td>{i.tenant_name}</td>
                  <td>
                    <Link to={`/tagihan/${i.id}`} className="font-semibold text-carbon hover:underline">
                      {i.number}
                    </Link>
                  </td>
                  <td>{formatPeriod(i.period)}</td>
                  <td className="num">{formatShort(i.due_date)}</td>
                  <td className="num text-right">{formatRupiah(i.total)}</td>
                  <td className="num text-right">
                    {i.status === "void" ? "–" : formatRupiah(outstanding(i))}
                  </td>
                  <td>
                    <StatusBadge badge={invoiceBadge(i)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
