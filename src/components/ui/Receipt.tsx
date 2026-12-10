import type { Invoice, Payment } from "@/api/types";
import { formatDate, formatDayShort, formatPeriod, formatShort, jakartaDate, monthName } from "@/lib/date";
import { formatNumber, formatRupiah, terbilang } from "@/lib/money";
import { cx } from "@/lib/cx";

interface ReceiptProps {
  invoice: Invoice;
  /** Bila diisi, tampil sebagai kwitansi pembayaran itu (dengan stempel LUNAS). */
  payment?: Payment;
  variant?: "full" | "mini";
  property?: { name: string; address: string };
}

/**
 * Kwitansi/tagihan bertepi sobekan (docs/09 §6). Tagihan belum lunas memakai bentuk yang sama
 * tanpa stempel, dengan baris jatuh tempo.
 */
export function Receipt({ invoice: i, payment: pay, variant = "full", property }: ReceiptProps) {
  const mini = variant === "mini";
  const paid = i.status === "paid";
  const statusColor = paid
    ? "var(--color-paid-ink)"
    : i.is_overdue
      ? "var(--color-late-ink)"
      : "var(--color-due-ink)";
  const methodText = pay
    ? pay.method === "cash"
      ? "tunai"
      : `transfer ${pay.sender_bank ?? ""}`.trim()
    : "";

  return (
    <div>
      {!mini ? <div className="perforation" aria-hidden /> : null}
      <div className={cx("receipt", mini && "receipt-mini")}>
        <div className="flex items-baseline justify-between gap-3">
          <span className={cx("font-display font-medium", mini ? "text-sm" : "text-lg")}>
            {pay ? "Kwitansi" : `Tagihan ${monthName(i.period.slice(0, 7))}`}
          </span>
          <span className="text-[13px] font-bold text-carbon">{pay ? pay.receipt_number : i.number}</span>
        </div>
        {!mini ? (
          <>
            {property ? (
              <div className="mt-1 text-xs text-ink-2">
                {property.name}, {property.address}
              </div>
            ) : null}
            <div className="mt-3 text-[13px] leading-[19px]">
              <div className="text-ink-2">{pay ? "Telah diterima dari" : "Ditagihkan kepada"}</div>
              <div className="text-[15px] font-bold">
                {i.tenant_name}, kamar {i.room_code}
              </div>
              <div className="mt-1.5 text-ink-2">Untuk pembayaran</div>
              <div className="font-semibold">
                {i.number}, periode {formatPeriod(i.period)}
              </div>
            </div>
          </>
        ) : null}
        <div className="mt-3 border-t border-dashed border-[#D5DAD5] pt-2.5 text-[13px] leading-6">
          {i.items.map((it) => (
            <div key={it.id} className="flex justify-between gap-3">
              <span>{it.label}</span>
              <span className="tabular-nums">{formatNumber(it.amount)}</span>
            </div>
          ))}
          <div className="mt-1.5 flex justify-between border-t border-ink pt-1.5 font-display text-base font-medium">
            <span>Total</span>
            <span>{formatRupiah(pay ? pay.amount : i.total)}</span>
          </div>
          {!pay && i.paid_amount > 0 && !paid ? (
            <div className="flex justify-between">
              <span className="text-ink-2">Sudah dibayar</span>
              <span className="tabular-nums">{formatNumber(i.paid_amount)}</span>
            </div>
          ) : null}
        </div>
        {pay ? (
          <>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="max-w-[200px] text-xs text-ink-2 italic">
                {terbilang(pay.amount).replace(/^./, (c) => c.toUpperCase())}
              </span>
              <span className="stamp">LUNAS</span>
            </div>
            <div className="mt-3 border-t border-dashed border-[#D5DAD5] pt-2.5 text-xs text-ink-2">
              Diterima {pay.verified_at ? formatDate(jakartaDate(pay.verified_at)) : ""}, {methodText}. Diverifikasi oleh{" "}
              {pay.verified_by}.
            </div>
          </>
        ) : (
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="text-xs font-semibold" style={{ color: statusColor }}>
              {paid
                ? `Lunas ${i.paid_at ? formatShort(i.paid_at) : ""}`
                : i.status === "void"
                  ? "Dibatalkan"
                  : `Jatuh tempo ${formatDayShort(i.due_date)}${i.is_overdue ? `, terlambat ${i.days_overdue} hari` : ""}`}
            </div>
            {paid && !mini ? <span className="stamp">LUNAS</span> : null}
          </div>
        )}
      </div>
    </div>
  );
}
