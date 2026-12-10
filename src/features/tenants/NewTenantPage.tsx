import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { ApiError, errorMessage } from "@/api/errors";
import { Button, ButtonLink, Field, Input, PageHeader, useToast } from "@/components/ui";

export function NewTenantPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const create = useMutation({
    mutationFn: api.createTenant,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.tenants.all() }),
  });
  const [form, setForm] = useState({ name: "", phone: "+62", email: "", occupation: "", emergency_contact: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent, thenLease: boolean) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Tulis nama lengkap.";
    if (!/^\+62\d{8,13}$/.test(form.phone.replace(/[\s-]/g, ""))) next.phone = "Gunakan format +62 diikuti 8–13 angka.";
    if (!consent) next.consent = "Centang persetujuan data.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const t = await create.mutateAsync({ ...form, consent });
      toast.success(`${t.name} ditambahkan`);
      navigate(thenLease ? `/kontrak/baru?penghuni=${t.id}` : `/penghuni/${t.id}`);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader title="Tambah penghuni" description="Setelah disimpan, lanjutkan dengan membuat kontrak kamar." />
      <form onSubmit={(e) => submit(e, true)} className="card flex max-w-[620px] flex-col gap-4 p-6" noValidate>
        <Field label="Nama lengkap" error={errors.name}>
          {(p) => <Input {...p} value={form.name} onChange={set("name")} autoComplete="off" />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nomor HP (WhatsApp)" error={errors.phone} help="Dipakai untuk pengingat tagihan.">
            {(p) => <Input {...p} type="tel" value={form.phone} onChange={set("phone")} />}
          </Field>
          <Field label="Email (opsional)" error={errors.email}>
            {(p) => <Input {...p} type="email" value={form.email} onChange={set("email")} />}
          </Field>
          <Field label="Pekerjaan (opsional)">
            {(p) => <Input {...p} value={form.occupation} onChange={set("occupation")} placeholder="Mahasiswa, karyawan, …" />}
          </Field>
          <Field label="Kontak darurat (opsional)">
            {(p) => <Input {...p} value={form.emergency_contact} onChange={set("emergency_contact")} placeholder="Nama dan nomor" />}
          </Field>
        </div>
        <div>
          <label className="flex items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-carbon"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={!!errors.consent}
            />
            Penghuni setuju datanya disimpan untuk administrasi kost (UU PDP).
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
      </form>
    </>
  );
}
