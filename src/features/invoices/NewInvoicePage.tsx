import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button, ButtonLink, Field, Input, LoadingBlock, MoneyInput, PageHeader, Select, useToast } from "@/components/ui";
import { ApiError, errorMessage } from "@/api/errors";
import { addDays } from "@/lib/date";
import { useToday } from "@/features/board/api";
import { useActiveLeases, useCreateInvoice } from "./api";

/** Tagihan manual untuk biaya di luar sewa bulanan. */
export function NewInvoicePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const today = useToday();
  const leases = useActiveLeases();
  const create = useCreateInvoice();
  const [leaseId, setLeaseId] = useState("");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState(0);
  const [due, setDue] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const room = params.get("kamar");
  const preset = leases.data?.find((l) => l.lease.room_code === room)?.lease.id ?? "";
  const lease = leaseId || preset;
  const dueDate = due || (today ? addDays(today, 7) : "");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!lease) next.lease_id = "Pilih kamar.";
    if (!label.trim()) next.label = "Tulis untuk apa tagihan ini.";
    if (!(amount > 0)) next.amount = "Isi nominal.";
    if (!dueDate) next.due_date = "Pilih tanggal.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const inv = await create.mutateAsync({ lease_id: lease, label, amount, due_date: dueDate });
      toast.success(`Tagihan ${inv.number} diterbitkan`);
      navigate(`/tagihan/${inv.id}`);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader title="Buat tagihan manual" description="Untuk biaya di luar sewa, misalnya denda kerusakan atau galon." />
      {leases.isPending ? (
        <LoadingBlock />
      ) : (
        <form onSubmit={submit} className="card flex max-w-[560px] flex-col gap-4 p-6" noValidate>
          <Field label="Kamar" error={errors.lease_id}>
            {(p) => (
              <Select {...p} value={lease} onChange={(e) => setLeaseId(e.target.value)}>
                <option value="">Pilih kamar</option>
                {leases.data?.map(({ lease: l, tenant }) => (
                  <option key={l.id} value={l.id}>
                    Kamar {l.room_code}: {tenant.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Untuk" error={errors.label}>
            {(p) => <Input {...p} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Contoh: Ganti kunci hilang" />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nominal" error={errors.amount}>
              {(p) => <MoneyInput {...p} value={amount} onChange={setAmount} />}
            </Field>
            <Field label="Jatuh tempo" error={errors.due_date}>
              {(p) => <Input {...p} type="date" value={dueDate} onChange={(e) => setDue(e.target.value)} />}
            </Field>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" loading={create.isPending}>
              Terbitkan tagihan
            </Button>
            <ButtonLink to="/tagihan" variant="text">
              Batal
            </ButtonLink>
          </div>
        </form>
      )}
    </>
  );
}
