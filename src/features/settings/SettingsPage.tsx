import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import type { Settings } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { errorMessage } from "@/api/errors";
import { Button, ErrorState, Field, Input, LoadingBlock, MoneyInput, PageHeader, SectionTitle, useToast } from "@/components/ui";
import { invalidateOperational, useSettings } from "@/features/board/api";

/** A11 Pengaturan (owner). */
export function SettingsPage() {
  const settings = useSettings();
  if (settings.isError) return <ErrorState error={settings.error} onRetry={() => settings.refetch()} />;
  if (settings.isPending) return <LoadingBlock lines={10} />;
  return <SettingsForm initial={settings.data} />;
}

function SettingsForm({ initial }: { initial: Settings }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [s, setS] = useState(initial);
  const save = useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.settings() });
      invalidateOperational(qc);
    },
  });
  const cutoff = { cutoff_enabled: s.cutoff_enabled, grace_days: s.grace_days, cutoff_time: s.cutoff_time };
  const preview = useQuery({
    queryKey: ["cutoff-preview", cutoff],
    queryFn: () => api.previewCutoff(cutoff),
    placeholderData: (p) => p,
  });
  const patch = (p: Partial<Settings>) => setS({ ...s, ...p });
  const dirty = JSON.stringify(s) !== JSON.stringify(initial);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await save.mutateAsync(s);
      toast.success("Pengaturan disimpan");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader title="Pengaturan" description="Berlaku untuk tagihan dan pemutusan berikutnya." />
      <form onSubmit={submit} className="flex max-w-[760px] flex-col gap-5" noValidate>
        <section className="card flex flex-col gap-4 p-6">
          <SectionTitle>Kost</SectionTitle>
          <Field label="Nama kost">{(p) => <Input {...p} value={s.name} onChange={(e) => patch({ name: e.target.value })} />}</Field>
          <Field label="Alamat">{(p) => <Input {...p} value={s.address} onChange={(e) => patch({ address: e.target.value })} />}</Field>
        </section>

        <section className="card flex flex-col gap-4 p-6">
          <SectionTitle>Tagihan</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Jatuh tempo bawaan" help="Tanggal 1–28.">
              {(p) => (
                <Input {...p} type="number" min={1} max={28} value={s.default_due_day} onChange={(e) => patch({ default_due_day: Number(e.target.value) })} />
              )}
            </Field>
            <Field label="Terbit sebelum jatuh tempo" help="Hari.">
              {(p) => (
                <Input {...p} type="number" min={1} max={20} value={s.invoice_lead_days} onChange={(e) => patch({ invoice_lead_days: Number(e.target.value) })} />
              )}
            </Field>
            <Field label="Pengingat (hari)" help="Pisahkan dengan koma. Negatif = sebelum jatuh tempo.">
              {(p) => (
                <Input
                  {...p}
                  value={s.reminders_days.join(", ")}
                  onChange={(e) =>
                    patch({
                      reminders_days: e.target.value
                        .split(",")
                        .map((x) => Number(x.trim()))
                        .filter((x) => !Number.isNaN(x)),
                    })
                  }
                />
              )}
            </Field>
            <Field label="Denda per hari">
              {(p) => <MoneyInput {...p} value={s.late_fee.amount} onChange={(v) => patch({ late_fee: { ...s.late_fee, amount: v } })} />}
            </Field>
            <Field label="Denda maksimal">
              {(p) => <MoneyInput {...p} value={s.late_fee.max} onChange={(v) => patch({ late_fee: { ...s.late_fee, max: v } })} />}
            </Field>
          </div>
        </section>

        <section className="card flex flex-col gap-4 p-6">
          <SectionTitle>Pemutusan listrik otomatis</SectionTitle>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-carbon"
              checked={s.cutoff_enabled}
              onChange={(e) => patch({ cutoff_enabled: e.target.checked })}
            />
            Putus listrik otomatis bila tagihan belum dibayar
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Masa tenggang" help="Hari setelah jatuh tempo.">
              {(p) => (
                <Input
                  {...p}
                  type="number"
                  min={0}
                  max={30}
                  disabled={!s.cutoff_enabled}
                  value={s.grace_days}
                  onChange={(e) => patch({ grace_days: Number(e.target.value) })}
                />
              )}
            </Field>
            <Field label="Jam pemutusan" help="WIB. Hindari malam hari.">
              {(p) => (
                <Input {...p} type="time" disabled={!s.cutoff_enabled} value={s.cutoff_time} onChange={(e) => patch({ cutoff_time: e.target.value })} />
              )}
            </Field>
          </div>
          <p className="note text-sm" aria-live="polite">
            {preview.data ?? "Menghitung dampak…"}
          </p>
        </section>

        <section className="card flex flex-col gap-3 p-6">
          <SectionTitle>Rekening untuk transfer</SectionTitle>
          {s.bank_accounts.map((b, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[120px_1fr_1fr_auto]">
              <Input
                aria-label={`Bank ${i + 1}`}
                value={b.bank}
                placeholder="Bank"
                onChange={(e) => patch({ bank_accounts: s.bank_accounts.map((x, j) => (j === i ? { ...x, bank: e.target.value } : x)) })}
              />
              <Input
                aria-label={`Nomor rekening ${i + 1}`}
                value={b.number}
                placeholder="Nomor rekening"
                onChange={(e) => patch({ bank_accounts: s.bank_accounts.map((x, j) => (j === i ? { ...x, number: e.target.value } : x)) })}
              />
              <Input
                aria-label={`Atas nama ${i + 1}`}
                value={b.holder}
                placeholder="Atas nama"
                onChange={(e) => patch({ bank_accounts: s.bank_accounts.map((x, j) => (j === i ? { ...x, holder: e.target.value } : x)) })}
              />
              <Button
                variant="text"
                aria-label={`Hapus rekening ${b.bank || i + 1}`}
                icon={<Trash2 size={16} />}
                onClick={() => patch({ bank_accounts: s.bank_accounts.filter((_, j) => j !== i) })}
              />
            </div>
          ))}
          <Button
            variant="text"
            size="sm"
            className="self-start"
            icon={<Plus size={16} />}
            onClick={() => patch({ bank_accounts: [...s.bank_accounts, { bank: "", number: "", holder: "" }] })}
          >
            Tambah rekening
          </Button>
        </section>

        <div className="sticky bottom-0 -mx-1 flex gap-2 border-t border-rule bg-paper px-1 py-3">
          <Button type="submit" variant="primary" loading={save.isPending} disabled={!dirty}>
            Simpan pengaturan
          </Button>
          <Button variant="text" disabled={!dirty} onClick={() => setS(initial)}>
            Batalkan perubahan
          </Button>
        </div>
      </form>
    </>
  );
}
