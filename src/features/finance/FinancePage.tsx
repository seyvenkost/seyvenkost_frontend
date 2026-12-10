import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import type { MonthlyReport } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { ApiError, errorMessage } from "@/api/errors";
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
  SectionTitle,
  Select,
  useToast,
} from "@/components/ui";
import { useToday } from "@/features/board/api";
import { formatNumber, formatRupiah } from "@/lib/money";
import { formatShort, MONTH_SHORT, monthName } from "@/lib/date";
import { outstanding } from "@/lib/status";

const EXPENSE_CATEGORIES = ["Listrik PLN", "Air PDAM", "Internet", "Kebersihan", "Perbaikan", "Gaji", "Lainnya"];

/** A10 Keuangan (owner): ringkasan bulan, grafik 12 bulan, pengeluaran, piutang. */
export function FinancePage() {
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const month = picked ?? today?.slice(0, 7) ?? "";
  const report = useQuery({
    queryKey: keys.finance.report(month),
    queryFn: () => api.getMonthlyReport(month),
    enabled: !!month,
  });
  const expenses = useQuery({
    queryKey: keys.finance.expenses(month),
    queryFn: () => api.listExpenses(month),
    enabled: !!month,
  });
  const receivables = useQuery({ queryKey: keys.invoices.receivables(), queryFn: api.listReceivables });
  const qc = useQueryClient();
  const toast = useToast();
  const del = useMutation({
    mutationFn: api.deleteExpense,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.finance.all() }),
  });
  const [adding, setAdding] = useState(false);

  const months = report.data?.history.map((h) => h.month) ?? [];

  return (
    <>
      <PageHeader
        title="Keuangan"
        description="Pemasukan dihitung dari pembayaran terverifikasi, bukan tagihan terbit."
        actions={
          <>
            <Select aria-label="Pilih bulan" value={month} onChange={(e) => setPicked(e.target.value)} className="w-[180px]">
              {(months.length ? months : [month]).slice().reverse().map((m) => (
                <option key={m} value={m}>
                  {monthName(m)}
                </option>
              ))}
            </Select>
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => setAdding(true)}>
              Catat pengeluaran
            </Button>
          </>
        }
      />
      {report.isError ? (
        <ErrorState error={report.error} onRetry={() => report.refetch()} />
      ) : !report.data ? (
        <LoadingBlock lines={8} />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Pemasukan" value={report.data.income} />
            <Stat label="Pengeluaran" value={report.data.expense} />
            <Stat label="Bersih" value={report.data.net} emphasis />
            <Stat label="Piutang" value={report.data.receivables} />
          </div>
          <section className="card p-5">
            <SectionTitle>12 bulan terakhir</SectionTitle>
            <BarChart history={report.data.history} selected={month} />
          </section>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <section className="card p-5">
              <SectionTitle>Pengeluaran {monthName(month)}</SectionTitle>
              {expenses.isPending ? (
                <LoadingBlock />
              ) : expenses.data?.length ? (
                <ul className="mt-2">
                  {expenses.data.map((e) => (
                    <li key={e.id} className="flex items-center gap-3 border-t border-rule py-2.5 text-sm first:border-t-0">
                      <span className="w-14 text-[13px] text-ink-2">{formatShort(e.date)}</span>
                      <span className="flex-1">
                        <span className="font-semibold">{e.category}</span>
                        {e.note ? <span className="block text-[13px] text-ink-2">{e.note}</span> : null}
                      </span>
                      <span className="num">{formatRupiah(e.amount)}</span>
                      <Button
                        size="sm"
                        variant="text"
                        aria-label={`Hapus pengeluaran ${e.category}`}
                        icon={<Trash2 size={15} />}
                        onClick={() =>
                          del.mutate(e.id, {
                            onSuccess: () => toast.success("Pengeluaran dihapus"),
                            onError: (err) => toast.error(errorMessage(err)),
                          })
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-ink-2">Belum ada pengeluaran bulan ini.</p>
              )}
              {report.data.expense_by_category.length ? (
                <div className="mt-4 border-t border-rule pt-3">
                  <p className="mb-2 text-[13px] font-semibold text-ink-2">Per kategori</p>
                  {report.data.expense_by_category.map((c) => (
                    <div key={c.category} className="mb-1.5 text-sm">
                      <div className="flex justify-between">
                        <span>{c.category}</span>
                        <span className="num">{formatRupiah(c.amount)}</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-ink-3"
                          style={{ width: `${(c.amount / Math.max(1, report.data.expense)) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
            <section className="card p-5">
              <SectionTitle>Piutang</SectionTitle>
              {receivables.isPending ? (
                <LoadingBlock />
              ) : receivables.data?.length ? (
                <ul className="mt-2">
                  {receivables.data.map((i) => (
                    <li key={i.id} className="flex items-center gap-3 border-t border-rule py-2.5 text-sm first:border-t-0">
                      <span className="plate plate-sm">{i.room_code}</span>
                      <Link to={`/tagihan/${i.id}`} className="flex-1 hover:text-carbon">
                        {i.tenant_name}
                        <span className="block text-[13px] text-ink-2">
                          {i.number}
                          {i.days_overdue > 0 ? ` · terlambat ${i.days_overdue} hari` : ` · jatuh tempo ${formatShort(i.due_date)}`}
                        </span>
                      </Link>
                      <span className="num font-semibold">{formatRupiah(outstanding(i))}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-ink-2">Tidak ada piutang.</p>
              )}
            </section>
          </div>
        </div>
      )}
      {adding && today ? <ExpenseDialog today={today} onClose={() => setAdding(false)} /> : null}
    </>
  );
}

function Stat({ label, value, emphasis }: { label: string; value: number; emphasis?: boolean }) {
  return (
    <div className="card p-4">
      <p className="text-[13px] text-ink-2">{label}</p>
      <p className={`num font-display mt-1 text-xl ${emphasis ? "text-carbon" : ""} ${value < 0 ? "text-late-ink" : ""}`}>
        {formatRupiah(value)}
      </p>
    </div>
  );
}

/** Grafik batang dua warna: pemasukan (carbon) vs pengeluaran (ink-3). */
function BarChart({ history, selected }: { history: MonthlyReport["history"]; selected: string }) {
  const max = Math.max(1, ...history.flatMap((h) => [h.income, h.expense]));
  const H = 160;
  return (
    <figure className="mt-3">
      <div className="flex items-end gap-2 overflow-x-auto pb-1" style={{ height: H + 24 }}>
        {history.map((h) => {
          const m = Number(h.month.slice(5, 7)) - 1;
          return (
            <div key={h.month} className="flex min-w-[36px] flex-1 flex-col items-center gap-1">
              <div className="flex items-end gap-[3px]" style={{ height: H }}>
                <div
                  className="w-3 rounded-t-sm bg-carbon"
                  style={{ height: `${(h.income / max) * H}px`, opacity: h.month === selected ? 1 : 0.75 }}
                  title={`Pemasukan ${formatRupiah(h.income)}`}
                />
                <div
                  className="w-3 rounded-t-sm bg-ink-3"
                  style={{ height: `${(h.expense / max) * H}px` }}
                  title={`Pengeluaran ${formatRupiah(h.expense)}`}
                />
              </div>
              <span className={`text-[11px] ${h.month === selected ? "font-semibold text-ink" : "text-ink-2"}`}>
                {MONTH_SHORT[m]}
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-2 flex gap-4 text-[13px] text-ink-2">
        <span className="flex items-center gap-1.5">
          <i className="inline-block size-2.5 rounded-sm bg-carbon" /> Pemasukan
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block size-2.5 rounded-sm bg-ink-3" /> Pengeluaran
        </span>
        <span className="ml-auto">dalam ribuan: maks {formatNumber(Math.round(max / 1000))}</span>
      </figcaption>
      <table className="sr-only">
        <caption>Pemasukan dan pengeluaran per bulan</caption>
        <tbody>
          {history.map((h) => (
            <tr key={h.month}>
              <th>{monthName(h.month)}</th>
              <td>{formatRupiah(h.income)}</td>
              <td>{formatRupiah(h.expense)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function ExpenseDialog({ today, onClose }: { today: string; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const create = useMutation({
    mutationFn: api.createExpense,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.finance.all() }),
  });
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!(amount > 0)) return setErrors({ amount: "Isi nominal." });
    try {
      await create.mutateAsync({ category, amount, date, note });
      toast.success("Pengeluaran dicatat");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Catat pengeluaran">
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Kategori">
            {(p) => (
              <Select {...p} value={category} onChange={(e) => setCategory(e.target.value)}>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Tanggal">
            {(p) => <Input {...p} type="date" value={date} onChange={(e) => setDate(e.target.value)} />}
          </Field>
        </div>
        <Field label="Nominal" error={errors.amount}>
          {(p) => <MoneyInput {...p} value={amount} onChange={setAmount} />}
        </Field>
        <Field label="Catatan (opsional)">
          {(p) => <Input {...p} value={note} onChange={(e) => setNote(e.target.value)} />}
        </Field>
        <DialogActions onCancel={onClose}>
          <Button type="submit" variant="primary" loading={create.isPending}>
            Catat pengeluaran
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
