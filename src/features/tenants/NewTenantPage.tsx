import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { IdentityCard } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { ApiError, errorMessage } from "@/api/errors";
import { Button, ButtonLink, Field, Input, PageHeader, SectionTitle, useToast } from "@/components/ui";
import { emptyKtp, validateKtp } from "@/lib/ktp";
import { KtpFields } from "./identity";

export function NewTenantPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const create = useMutation({
    mutationFn: api.createTenant,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.tenants.all() }),
  });
  const [form, setForm] = useState({
    name: "",
    phone: "+62",
    email: "",
    occupation: "",
    emergency_contact: "",
  });
  const [ktp, setKtp] = useState<IdentityCard>(emptyKtp());
  // Nama KTP mengikuti nama lengkap sampai diubah sendiri.
  const [ktpNameTouched, setKtpNameTouched] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  function setName(name: string) {
    setForm({ ...form, name });
    if (!ktpNameTouched) setKtp({ ...ktp, full_name: name.toUpperCase() });
  }

  async function submit(e: FormEvent, thenLease: boolean) {
    e.preventDefault();
    const next: Record<string, string> = validateKtp(ktp);
    if (!form.name.trim()) next.name = "Tulis nama lengkap.";
    if (!/^\+62\d{8,13}$/.test(form.phone.replace(/[\s-]/g, "")))
      next.phone = "Gunakan format +62 diikuti 8–13 angka.";
    if (!consent) next.consent = "Centang persetujuan data.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const t = await create.mutateAsync({ ...form, ktp, consent });
      toast.success(`${t.name} ditambahkan`);
      navigate(thenLease ? `/kontrak/baru?penghuni=${t.id}` : `/penghuni/${t.id}`);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Tambah penghuni"
        description="Penghuni ini penanggung jawab kamar dan yang menerima tagihan. Orang lain yang tinggal sekamar diisi saat membuat kontrak."
      />
      <form onSubmit={(e) => submit(e, true)} className="flex max-w-[720px] flex-col gap-5" noValidate>
        <section className="card flex flex-col gap-4 p-6">
          <SectionTitle>Kontak</SectionTitle>
          <Field label="Nama lengkap" error={errors.name}>
            {(p) => (
              <Input {...p} value={form.name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nomor HP (WhatsApp)" error={errors.phone} help="Dipakai untuk pengingat tagihan.">
              {(p) => <Input {...p} type="tel" value={form.phone} onChange={set("phone")} />}
            </Field>
            <Field label="Email (opsional)" error={errors.email}>
              {(p) => <Input {...p} type="email" value={form.email} onChange={set("email")} />}
            </Field>
            <Field label="Pekerjaan (opsional)">
              {(p) => (
                <Input
                  {...p}
                  value={form.occupation}
                  onChange={set("occupation")}
                  placeholder="Mahasiswa, karyawan, …"
                />
              )}
            </Field>
            <Field label="Kontak darurat (opsional)">
              {(p) => (
                <Input
                  {...p}
                  value={form.emergency_contact}
                  onChange={set("emergency_contact")}
                  placeholder="Nama dan nomor"
                />
              )}
            </Field>
          </div>
        </section>

        <section className="card flex flex-col gap-4 p-6">
          <div>
            <SectionTitle>Data KTP</SectionTitle>
            <p className="mt-1 text-[13px] text-ink-2">
              Wajib untuk lapor tamu ke RT/RW. NIK disamarkan di tampilan dan hanya dibuka oleh admin atau
              staf berizin.
            </p>
          </div>
          <KtpFields
            value={ktp}
            onChange={(k) => {
              if (k.full_name !== ktp.full_name) setKtpNameTouched(true);
              setKtp(k);
            }}
            errors={errors}
          />
        </section>

        <div className="card flex flex-col gap-4 p-6">
          <div>
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-carbon"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                aria-invalid={!!errors.consent}
              />
              Penghuni setuju data diri dan KTP-nya disimpan untuk administrasi kost (UU PDP).
            </label>
            {errors.consent ? <p className="field-error">{errors.consent}</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" loading={create.isPending}>
              Simpan dan buat kontrak
            </Button>
            <Button onClick={(e) => submit(e, false)} disabled={create.isPending}>
              Simpan saja
            </Button>
            <ButtonLink to="/penghuni" variant="text">
              Batal
            </ButtonLink>
          </div>
        </div>
      </form>
    </>
  );
}
