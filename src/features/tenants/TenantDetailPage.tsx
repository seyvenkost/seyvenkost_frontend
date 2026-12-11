import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LogOut, Pencil, Trash2, UserPlus } from "lucide-react";
import type { Lease, Occupant, Tenant } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { errorMessage } from "@/api/errors";
import {
  Button,
  ButtonLink,
  Dialog,
  DialogActions,
  ErrorState,
  Field,
  LoadingBlock,
  MoneyInput,
  PageHeader,
  SectionTitle,
  StatusBadge,
  Textarea,
  useToast,
} from "@/components/ui";
import { invalidateOperational } from "@/features/board/api";
import { formatRupiah } from "@/lib/money";
import { formatDate, formatPeriod } from "@/lib/date";
import { invoiceBadge, outstanding, TICKET_STATUS_LABEL } from "@/lib/status";
import { emptyKtp, ktpComplete, maskNik, RELATION_LABEL } from "@/lib/ktp";
import { emptyOccupant, IdentityView, KtpDialog, KtpThumb, OccupantDialog } from "./identity";

export function TenantDetailPage() {
  const { id = "" } = useParams();
  const detail = useQuery({ queryKey: keys.tenants.detail(id), queryFn: () => api.getTenant(id) });
  const [checkout, setCheckout] = useState(false);

  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;
  if (detail.isPending) return <LoadingBlock lines={8} />;
  const { tenant: t, invoices, leases, tickets } = detail.data;
  const lease = t.active_lease;

  return (
    <>
      <Link
        to="/penghuni"
        className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-2 hover:text-carbon"
      >
        <ArrowLeft size={16} aria-hidden /> Penghuni
      </Link>
      <PageHeader
        title={t.name}
        description={
          lease
            ? `Kamar ${lease.room_code} sejak ${formatDate(lease.start_date)}`
            : "Belum punya kontrak aktif"
        }
        actions={
          lease ? (
            <Button icon={<LogOut size={16} />} onClick={() => setCheckout(true)}>
              Check-out
            </Button>
          ) : (
            <ButtonLink to={`/kontrak/baru?penghuni=${t.id}`} variant="primary">
              Buat kontrak
            </ButtonLink>
          )
        }
      />
      <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <section className="card p-5">
            <SectionTitle>Data diri</SectionTitle>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink-2">Nomor HP</dt>
              <dd className="num">{t.phone}</dd>
              <dt className="text-ink-2">Email</dt>
              <dd>{t.email ?? "–"}</dd>
              <dt className="text-ink-2">Pekerjaan</dt>
              <dd>{t.occupation || "–"}</dd>
              <dt className="text-ink-2">Kontak darurat</dt>
              <dd>{t.emergency_contact || "–"}</dd>
            </dl>
          </section>
          <KtpCard tenant={t} />
          {lease ? <RoommatesCard lease={lease} tenant={t} /> : null}
          {lease ? (
            <section className="card p-5">
              <SectionTitle>Kontrak aktif</SectionTitle>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-ink-2">Kamar</dt>
                <dd>
                  <span className="plate plate-sm">{lease.room_code}</span>
                </dd>
                <dt className="text-ink-2">Sewa</dt>
                <dd className="num">{formatRupiah(lease.monthly_rent)}/bulan</dd>
                {lease.charges.map((c) => (
                  <Charge key={c.label} label={c.label} amount={c.amount} />
                ))}
                <dt className="text-ink-2">Deposit</dt>
                <dd className="num">{formatRupiah(lease.deposit)}</dd>
                <dt className="text-ink-2">Jatuh tempo</dt>
                <dd>tiap tanggal {lease.due_day}</dd>
                <dt className="text-ink-2">Tunggakan</dt>
                <dd className="num font-semibold">{t.arrears ? formatRupiah(t.arrears) : "–"}</dd>
              </dl>
            </section>
          ) : null}
          {leases.filter((l) => l.status === "ended").length ? (
            <section className="card p-5">
              <SectionTitle>Kontrak sebelumnya</SectionTitle>
              <ul className="mt-2 text-sm">
                {leases
                  .filter((l) => l.status === "ended")
                  .map((l) => (
                    <li key={l.id}>
                      Kamar {l.room_code}: {formatDate(l.start_date)} –{" "}
                      {l.end_date ? formatDate(l.end_date) : "?"}
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}
        </div>
        <div className="flex flex-col gap-5">
          <section className="card p-5">
            <SectionTitle>Riwayat tagihan</SectionTitle>
            {invoices.length === 0 ? (
              <p className="mt-2 text-sm text-ink-2">Belum ada tagihan.</p>
            ) : (
              <div className="table-wrap mt-2">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Periode</th>
                      <th>Nomor</th>
                      <th className="text-right">Total</th>
                      <th className="text-right">Sisa</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((i) => (
                      <tr key={i.id}>
                        <td className="whitespace-nowrap">{formatPeriod(i.period)}</td>
                        <td>
                          <Link to={`/tagihan/${i.id}`} className="font-semibold text-carbon hover:underline">
                            {i.number}
                          </Link>
                        </td>
                        <td className="num text-right">{formatRupiah(i.total)}</td>
                        <td className="num text-right">
                          {i.status === "void" ? "–" : formatRupiah(outstanding(i))}
                        </td>
                        <td className="whitespace-nowrap">
                          <StatusBadge badge={invoiceBadge(i)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="card p-5">
            <SectionTitle>Laporan kerusakan</SectionTitle>
            {tickets.length === 0 ? (
              <p className="mt-2 text-sm text-ink-2">Belum pernah melapor.</p>
            ) : (
              <ul className="mt-2 text-sm">
                {tickets.map((k) => (
                  <li key={k.id} className="flex justify-between border-t border-rule py-2 first:border-t-0">
                    <span>{k.title}</span>
                    <span className="text-ink-2">{TICKET_STATUS_LABEL[k.status]}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      {lease ? (
        <CheckoutDialog key={String(checkout)} open={checkout} onOpenChange={setCheckout} lease={lease} />
      ) : null}
    </>
  );
}

/** Data KTP penanggung jawab. Belum diisi = peringatan + tombol lengkapi. */
function KtpCard({ tenant: t }: { tenant: Tenant }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const complete = ktpComplete(t.ktp);
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <SectionTitle>Data KTP</SectionTitle>
        {t.ktp ? (
          <Button size="sm" variant="text" icon={<Pencil size={15} />} onClick={() => setEditing(true)}>
            Ubah
          </Button>
        ) : null}
      </div>
      {t.ktp ? (
        <div className="mt-2">
          <IdentityView ktp={t.ktp} />
        </div>
      ) : (
        <div className="mt-2 flex flex-col items-start gap-3">
          <p className="text-sm text-due-ink">KTP belum diinput. Lengkapi sebelum lapor tamu ke RT/RW.</p>
          <Button variant="primary" size="sm" onClick={() => setEditing(true)}>
            Lengkapi KTP
          </Button>
        </div>
      )}
      {t.ktp && !complete ? <p className="mt-2 text-[13px] text-ink-3">Data belum lengkap.</p> : null}
      {editing ? (
        <KtpDialog
          open
          onOpenChange={(o) => !o && setEditing(false)}
          title={`KTP ${t.name}`}
          initial={t.ktp ?? emptyKtp(t.name.toUpperCase())}
          onSave={async (k) => {
            await api.updateTenantKtp(t.id, k);
            invalidateOperational(qc);
            toast.success("Data KTP disimpan");
          }}
        />
      ) : null}
    </section>
  );
}

/** Orang lain yang tinggal di kamar yang sama. Penanggung jawab tetap satu: yang ditagih. */
function RoommatesCard({ lease, tenant }: { lease: Lease; tenant: Tenant }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Occupant | null>(null);
  const [removing, setRemoving] = useState<Occupant | null>(null);
  const people = 1 + lease.occupants.length;
  const full = people >= lease.room_capacity;
  const done = () => invalidateOperational(qc);

  return (
    <section className="card p-5">
      <div className="flex items-baseline justify-between gap-2">
        <SectionTitle>Penghuni kamar {lease.room_code}</SectionTitle>
        <span className="num text-[13px] text-ink-2">
          {people} dari {lease.room_capacity} orang
        </span>
      </div>
      <ul className="mt-3 flex flex-col gap-2">
        <li className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5">
          {tenant.ktp ? <KtpThumb ktp={tenant.ktp} name={tenant.name} subtitle="Penanggung jawab" /> : null}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{tenant.name}</span>
            <span className="block text-[12.5px] text-ink-2">
              Penanggung jawab · {tenant.ktp ? maskNik(tenant.ktp.nik) : "KTP belum ada"}
            </span>
          </span>
        </li>
        {lease.occupants.map((o) => (
          <li key={o.id} className="flex items-center gap-2 rounded-2xl bg-surface-2 py-2.5 pr-1.5 pl-3">
            <KtpThumb ktp={o.ktp} name={o.name} subtitle={RELATION_LABEL[o.relation]} />
            <span className="ml-1 min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{o.name}</span>
              <span className="block truncate text-[12.5px] text-ink-2">
                {RELATION_LABEL[o.relation]} · {maskNik(o.ktp.nik)}
                {o.phone ? ` · ${o.phone}` : ""}
              </span>
            </span>
            <Button
              size="sm"
              variant="text"
              icon={<Pencil size={15} />}
              aria-label={`Ubah ${o.name}`}
              onClick={() => setEditing(o)}
            />
            <Button
              size="sm"
              variant="text"
              icon={<Trash2 size={15} />}
              aria-label={`Keluarkan ${o.name}`}
              onClick={() => setRemoving(o)}
            />
          </li>
        ))}
      </ul>
      {full ? (
        <p className="mt-3 text-[13px] text-ink-2">
          Kamar sudah penuh. Ubah kapasitas di halaman Kamar bila memang muat lebih banyak.
        </p>
      ) : (
        <Button size="sm" className="mt-3" icon={<UserPlus size={15} />} onClick={() => setAdding(true)}>
          Tambah orang sekamar
        </Button>
      )}

      {adding ? (
        <OccupantDialog
          open
          onOpenChange={(o) => !o && setAdding(false)}
          title={`Tambah penghuni kamar ${lease.room_code}`}
          initial={emptyOccupant()}
          submitLabel="Tambahkan"
          onSave={async (input) => {
            await api.addOccupant(lease.id, input);
            done();
            toast.success(`${input.name} ditambahkan ke kamar ${lease.room_code}`);
          }}
        />
      ) : null}
      {editing ? (
        <OccupantDialog
          open
          onOpenChange={(o) => !o && setEditing(null)}
          title={`Ubah data ${editing.name}`}
          initial={{
            name: editing.name,
            phone: editing.phone ?? "+62",
            relation: editing.relation,
            ktp: editing.ktp,
          }}
          submitLabel="Simpan"
          onSave={async (input) => {
            await api.updateOccupant(lease.id, editing.id, input);
            done();
            toast.success("Data disimpan");
          }}
        />
      ) : null}
      {removing ? (
        <Dialog
          open
          onOpenChange={(o) => !o && setRemoving(null)}
          title={`Keluarkan ${removing.name}?`}
          description={`${removing.name} tidak lagi tercatat tinggal di kamar ${lease.room_code}. Kontrak dan tagihan ${tenant.name} tidak berubah.`}
        >
          <DialogActions onCancel={() => setRemoving(null)}>
            <Button
              variant="danger"
              onClick={async () => {
                try {
                  await api.removeOccupant(lease.id, removing.id);
                  done();
                  toast.success(`${removing.name} dikeluarkan dari kamar ${lease.room_code}`);
                  setRemoving(null);
                } catch (err) {
                  toast.error(errorMessage(err));
                }
              }}
            >
              Keluarkan
            </Button>
          </DialogActions>
        </Dialog>
      ) : null}
    </section>
  );
}

function Charge({ label, amount }: { label: string; amount: number }) {
  return (
    <>
      <dt className="text-ink-2">{label}</dt>
      <dd className="num">{formatRupiah(amount)}/bulan</dd>
    </>
  );
}

/** Check-out: pratinjau deposit − kewajiban terbuka = pengembalian (docs/10 A5). */
function CheckoutDialog({
  open,
  onOpenChange,
  lease,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  lease: Lease;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  const preview = useQuery({
    queryKey: ["checkout-preview", lease.id],
    queryFn: () => api.checkoutPreview(lease.id),
    enabled: open,
  });
  const [refund, setRefund] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const done = useMutation({
    mutationFn: () => api.checkout(lease.id, { refund_amount: refund ?? preview.data?.refund ?? 0, notes }),
    onSuccess: () => invalidateOperational(qc),
  });
  const value = refund ?? preview.data?.refund ?? 0;
  const tooMuch = preview.data ? value > preview.data.deposit : false;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (tooMuch) return;
    try {
      await done.mutateAsync();
      toast.success(`Check-out kamar ${lease.room_code} selesai`);
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Check-out kamar ${lease.room_code}`}
      description="Kontrak diakhiri hari ini, listrik kamar diputus, dan kamar kembali kosong."
    >
      {preview.isPending ? (
        <LoadingBlock lines={3} />
      ) : preview.data ? (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
            <dt>Deposit</dt>
            <dd className="num text-right">{formatRupiah(preview.data.deposit)}</dd>
            <dt>Tagihan yang belum dibayar</dt>
            <dd className="num text-right">− {formatRupiah(preview.data.obligations)}</dd>
            <dt className="border-t border-rule pt-1.5 font-semibold">Dikembalikan</dt>
            <dd className="num border-t border-rule pt-1.5 text-right font-semibold">
              {formatRupiah(preview.data.refund)}
            </dd>
          </dl>
          {preview.data.obligations > preview.data.deposit ? (
            <p className="note text-sm">
              Deposit tidak cukup. Sisa {formatRupiah(preview.data.obligations - preview.data.deposit)} tetap
              tercatat sebagai piutang.
            </p>
          ) : null}
          <Field
            label="Deposit yang dikembalikan"
            error={tooMuch ? `Maksimal ${formatRupiah(preview.data.deposit)}.` : undefined}
            help="Ubah bila ada potongan kerusakan."
          >
            {(p) => <MoneyInput {...p} value={value} onChange={setRefund} />}
          </Field>
          <Field label="Catatan (opsional)">
            {(p) => <Textarea {...p} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />}
          </Field>
          <DialogActions onCancel={() => onOpenChange(false)}>
            <Button type="submit" variant="danger" loading={done.isPending}>
              Check-out sekarang
            </Button>
          </DialogActions>
        </form>
      ) : (
        <ErrorState error={preview.error} />
      )}
    </Dialog>
  );
}
