import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import type { LeaseCharge } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { ApiError, errorMessage } from "@/api/errors";
import {
  Button,
  ButtonLink,
  Field,
  Input,
  LoadingBlock,
  MoneyInput,
  PageHeader,
  SectionTitle,
  Select,
  useToast,
} from "@/components/ui";
import { invalidateOperational, useSettings, useToday } from "@/features/board/api";
import { formatRupiah } from "@/lib/money";
import { formatDate } from "@/lib/date";

/** A6 Buat kontrak dengan pratinjau tagihan pertama yang langsung berubah. */
export function NewLeasePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const today = useToday();
  const settings = useSettings();
  const rooms = useQuery({ queryKey: keys.rooms(), queryFn: api.listRooms });
  const tenants = useQuery({ queryKey: keys.tenants.list(""), queryFn: () => api.listTenants() });
  const create = useMutation({ mutationFn: api.createLease, onSuccess: () => invalidateOperational(qc) });

  const [pickedRoom, setRoomCode] = useState<string | null>(null);
  const [tenantId, setTenantId] = useState(params.get("penghuni") ?? "");
  const [start, setStart] = useState("");
  const [rent, setRent] = useState<number | null>(null);
  const [deposit, setDeposit] = useState<number | null>(null);
  const [dueDay, setDueDay] = useState<number | null>(null);
  const [charges, setCharges] = useState<LeaseCharge[]>([{ label: "Wi-Fi", amount: 50_000 }]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (rooms.isPending || tenants.isPending || !today) return <LoadingBlock lines={8} />;

  const vacant = rooms.data?.filter((r) => r.status === "vacant") ?? [];
  const free = tenants.data?.filter((t) => !t.active_lease) ?? [];
  // ?kamar= dari papan hanya dipakai bila kamar itu memang kosong.
  const roomCode = pickedRoom ?? (vacant.some((r) => r.code === params.get("kamar")) ? params.get("kamar")! : "");
  const room = rooms.data?.find((r) => r.code === roomCode);
  const startDate = start || today;
  const monthly = rent ?? room?.monthly_price ?? 0;
  const dep = deposit ?? monthly;
  const day = dueDay ?? (Number(startDate.slice(8, 10)) > 28 ? 28 : Number(startDate.slice(8, 10)));
  const chargesTotal = charges.reduce((a, c) => a + (c.amount || 0), 0);
  const firstTotal = monthly + chargesTotal + dep;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!roomCode) next.room_code = "Pilih kamar kosong.";
    if (!tenantId) next.tenant_id = "Pilih penghuni.";
    if (!(monthly > 0)) next.monthly_rent = "Isi harga sewa.";
    if (day < 1 || day > 28) next.due_day = "Pilih tanggal 1–28.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const res = await create.mutateAsync({
        room_code: roomCode,
        tenant_id: tenantId,
        start_date: startDate,
        monthly_rent: monthly,
        deposit: dep,
        due_day: day,
        charges: charges.filter((c) => c.label.trim() && c.amount > 0),
      });
      toast.success(`Kontrak kamar ${roomCode} dibuat. Tagihan ${res.first_invoice.number} terbit.`);
      navigate(`/?kamar=${roomCode}`);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader title="Buat kontrak" description="Tagihan pertama (sewa, biaya tetap, dan deposit) terbit begitu kontrak disimpan." />
      <form onSubmit={submit} noValidate className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="card flex flex-col gap-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kamar" error={errors.room_code}>
              {(p) => (
                <Select {...p} value={roomCode} onChange={(e) => setRoomCode(e.target.value)}>
                  <option value="">Pilih kamar kosong</option>
                  {vacant.map((r) => (
                    <option key={r.code} value={r.code}>
                      Kamar {r.code} · {r.type_name} · {formatRupiah(r.monthly_price)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field
              label="Penghuni"
              error={errors.tenant_id}
              help={
                <ButtonLink to="/penghuni/baru" variant="text" size="sm">
                  Tambah penghuni baru
                </ButtonLink>
              }
            >
              {(p) => (
                <Select {...p} value={tenantId} onChange={(e) => setTenantId(e.target.value)}>
                  <option value="">Pilih penghuni</option>
                  {free.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Tanggal masuk" error={errors.start_date}>
              {(p) => <Input {...p} type="date" value={startDate} onChange={(e) => setStart(e.target.value)} />}
            </Field>
            <Field label="Jatuh tempo tiap tanggal" error={errors.due_day} help="1–28, supaya ada di setiap bulan.">
              {(p) => (
                <Input
                  {...p}
                  type="number"
                  min={1}
                  max={28}
                  value={day}
                  onChange={(e) => setDueDay(Number(e.target.value))}
                />
              )}
            </Field>
            <Field label="Sewa per bulan" error={errors.monthly_rent}>
              {(p) => <MoneyInput {...p} value={monthly} onChange={setRent} />}
            </Field>
            <Field label="Deposit" help="Biasanya satu bulan sewa.">
              {(p) => <MoneyInput {...p} value={dep} onChange={setDeposit} />}
            </Field>
          </div>
          <div>
            <SectionTitle>Biaya tetap bulanan</SectionTitle>
            <div className="mt-2 flex flex-col gap-2">
              {charges.map((c, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    aria-label={`Nama biaya ${idx + 1}`}
                    value={c.label}
                    placeholder="Contoh: Air"
                    onChange={(e) => setCharges(charges.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))}
                  />
                  <MoneyInput
                    aria-label={`Nominal biaya ${idx + 1}`}
                    className="max-w-[160px]"
                    value={c.amount}
                    onChange={(v) => setCharges(charges.map((x, i) => (i === idx ? { ...x, amount: v } : x)))}
                  />
                  <Button
                    variant="text"
                    aria-label={`Hapus biaya ${c.label || idx + 1}`}
                    icon={<Trash2 size={16} />}
                    onClick={() => setCharges(charges.filter((_, i) => i !== idx))}
                  />
                </div>
              ))}
              <Button
                variant="text"
                size="sm"
                className="self-start"
                icon={<Plus size={16} />}
                onClick={() => setCharges([...charges, { label: "", amount: 0 }])}
              >
                Tambah biaya
              </Button>
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-6">
          <section className="receipt" aria-label="Pratinjau tagihan pertama">
            <div className="perforation" aria-hidden />
            <div className="p-5">
              <p className="text-xs font-semibold tracking-wide text-ink-2 uppercase">Pratinjau tagihan pertama</p>
              <p className="font-display mt-1 text-lg">{settings.data?.name ?? "Kost"}</p>
              <p className="text-[13px] text-ink-2">
                {roomCode ? `Kamar ${roomCode}` : "Kamar belum dipilih"} ·{" "}
                {free.find((t) => t.id === tenantId)?.name ?? tenants.data?.find((t) => t.id === tenantId)?.name ?? "penghuni belum dipilih"}
              </p>
              <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
                <dt>Sewa bulan pertama</dt>
                <dd className="num text-right">{formatRupiah(monthly)}</dd>
                {charges
                  .filter((c) => c.label.trim() && c.amount > 0)
                  .map((c, i) => (
                    <PreviewLine key={i} label={c.label} amount={c.amount} />
                  ))}
                <dt>Deposit</dt>
                <dd className="num text-right">{formatRupiah(dep)}</dd>
                <dt className="border-t border-rule pt-1.5 font-semibold">Total</dt>
                <dd className="num font-display border-t border-rule pt-1.5 text-right text-lg">{formatRupiah(firstTotal)}</dd>
              </dl>
              <p className="mt-3 text-[13px] text-ink-2">
                Jatuh tempo pertama {formatDate(startDate)}. Selanjutnya tiap tanggal {day}, sebesar{" "}
                {formatRupiah(monthly + chargesTotal)}.
              </p>
            </div>
          </section>
          <Button type="submit" variant="primary" size="lg" loading={create.isPending}>
            Simpan kontrak
          </Button>
        </aside>
      </form>
    </>
  );
}

function PreviewLine({ label, amount }: { label: string; amount: number }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className="num text-right">{formatRupiah(amount)}</dd>
    </>
  );
}
