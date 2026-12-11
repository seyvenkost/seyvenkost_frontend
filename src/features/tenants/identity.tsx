import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff, IdCard, ImagePlus, RotateCw, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import type { Gender, IdentityCard, OccupantInput, OccupantRelation } from "@/api/types";
import { ApiError, errorMessage } from "@/api/errors";
import { Button, Dialog, DialogActions, Field, Input, Select, Textarea, useToast } from "@/components/ui";
import { formatDate } from "@/lib/date";
import {
  cleanNik,
  emptyKtp,
  formatNik,
  GENDER_LABEL,
  maskNik,
  parseNik,
  RELATION_LABEL,
  validateKtp,
} from "@/lib/ktp";

const MAX_PHOTO = 5 * 1024 * 1024;

/**
 * Isian data KTP. Tanggal lahir dan jenis kelamin terisi dari NIK begitu 16 angka lengkap
 * (masih bisa diubah). Error memakai kunci "ktp.nik", "ktp.full_name", dst.
 */
export function KtpFields({
  value,
  onChange,
  errors = {},
  photoHelp = "Foto atau pindaian KTP, maks. 5 MB. Hanya admin dan staf berizin yang bisa melihat.",
  nikHelp = "16 angka. Tanggal lahir dan jenis kelamin terisi otomatis.",
}: {
  value: IdentityCard;
  onChange: (k: IdentityCard) => void;
  errors?: Record<string, string>;
  photoHelp?: string;
  nikHelp?: string;
}) {
  const set = <K extends keyof IdentityCard>(k: K, v: IdentityCard[K]) => onChange({ ...value, [k]: v });

  function setNik(raw: string) {
    const nik = cleanNik(raw);
    const parsed = parseNik(nik);
    onChange(
      parsed ? { ...value, nik, birth_date: parsed.birth_date, gender: parsed.gender } : { ...value, nik },
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="NIK" error={errors["ktp.nik"]} help={nikHelp}>
        {(p) => (
          <Input
            {...p}
            inputMode="numeric"
            autoComplete="off"
            className="num tracking-[0.04em]"
            value={formatNik(value.nik)}
            onChange={(e) => setNik(e.target.value)}
            placeholder="3173 0512 0899 0001"
          />
        )}
      </Field>
      <Field label="Nama sesuai KTP" error={errors["ktp.full_name"]}>
        {(p) => <Input {...p} value={value.full_name} onChange={(e) => set("full_name", e.target.value)} />}
      </Field>
      <Field label="Tempat lahir">
        {(p) => (
          <Input {...p} value={value.birth_place} onChange={(e) => set("birth_place", e.target.value)} />
        )}
      </Field>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <Field label="Tanggal lahir">
          {(p) => (
            <Input
              {...p}
              type="date"
              value={value.birth_date ?? ""}
              onChange={(e) => set("birth_date", e.target.value || null)}
            />
          )}
        </Field>
        <Field label="Jenis kelamin">
          {(p) => (
            <Select
              {...p}
              value={value.gender ?? ""}
              onChange={(e) => set("gender", (e.target.value || null) as Gender | null)}
            >
              <option value="">–</option>
              <option value="L">{GENDER_LABEL.L}</option>
              <option value="P">{GENDER_LABEL.P}</option>
            </Select>
          )}
        </Field>
      </div>
      <Field label="Alamat sesuai KTP" className="sm:col-span-2">
        {(p) => (
          <Textarea {...p} rows={2} value={value.address} onChange={(e) => set("address", e.target.value)} />
        )}
      </Field>
      <PhotoInput
        ktp={value}
        value={value.photo_url}
        onChange={(url) => set("photo_url", url)}
        help={photoHelp}
        error={errors["ktp.photo_url"]}
      />
    </div>
  );
}

function PhotoInput({
  ktp,
  value,
  onChange,
  help,
  error,
}: {
  ktp: IdentityCard;
  value: string | null;
  onChange: (url: string | null) => void;
  help: string;
  error?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string>();
  const [preview, setPreview] = useState(false);

  function pick(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setLocalError("Pilih file gambar (JPG atau PNG).");
    if (file.size > MAX_PHOTO) return setLocalError("Ukuran foto maksimal 5 MB.");
    setLocalError(undefined);
    // Mode dummy: simpan sebagai data URL. Backend nyata: unggah ke URL bertanda tangan, simpan kuncinya.
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  }

  const err = localError ?? error;
  return (
    <div className="sm:col-span-2">
      <label className="field-label" htmlFor={id}>
        Foto KTP
      </label>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {value ? (
        <div className="flex items-center gap-3 rounded-2xl border border-rule bg-paper p-2.5">
          <button
            type="button"
            onClick={() => setPreview(true)}
            className="flex-none cursor-zoom-in overflow-hidden rounded-lg border-0 bg-transparent p-0"
            aria-label="Pratinjau foto KTP"
          >
            <img src={value} alt="" className="h-16 w-[102px] object-cover" />
          </button>
          <span className="flex-1 text-[13px] text-ink-2">
            Foto terpasang.{" "}
            <button
              type="button"
              onClick={() => setPreview(true)}
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-carbon hover:underline"
            >
              Lihat pratinjau
            </button>
          </span>
          <Button size="sm" onClick={() => input.current?.click()}>
            Ganti
          </Button>
          <Button
            size="sm"
            variant="text"
            icon={<Trash2 size={15} />}
            aria-label="Hapus foto KTP"
            onClick={() => onChange(null)}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-[#cfcabf] bg-paper px-4 py-3.5 text-left hover:border-carbon"
        >
          <ImagePlus size={20} className="flex-none text-carbon" aria-hidden />
          <span className="text-[14px] font-semibold text-ink">Unggah foto KTP</span>
        </button>
      )}
      {err ? (
        <p className="field-error" role="alert">
          {err}
        </p>
      ) : (
        <p className="field-help">{help}</p>
      )}
      <KtpPreviewDialog
        open={preview}
        onOpenChange={setPreview}
        ktp={ktp}
        title="Pratinjau KTP"
        note="Cocokkan NIK dan nama di foto dengan yang Anda ketik sebelum menyimpan."
      />
    </div>
  );
}

/**
 * Pratinjau KTP: foto besar (bisa diputar dan diperbesar) di samping data yang diketik,
 * supaya mudah dicocokkan. NIK tetap disamarkan sampai ditekan.
 */
export function KtpPreviewDialog({
  open,
  onOpenChange,
  ktp,
  title,
  subtitle,
  note = "Cocokkan NIK dan nama di foto dengan data yang tersimpan.",
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  ktp: IdentityCard;
  title: string;
  subtitle?: string;
  note?: string;
}) {
  const [turn, setTurn] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [reveal, setReveal] = useState(false);
  const sideways = turn % 2 === 1;
  const close = (o: boolean) => {
    if (!o) {
      setTurn(0);
      setZoom(false);
      setReveal(false);
    }
    onOpenChange(o);
  };

  return (
    <Dialog open={open} onOpenChange={close} title={title} description={subtitle} width={900}>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_250px]">
        <div className="flex min-w-0 flex-col gap-2">
          <div
            className={`grid h-[min(56vh,440px)] rounded-2xl bg-[#1b2333] ${zoom ? "overflow-auto" : "place-items-center overflow-hidden"}`}
          >
            {ktp.photo_url ? (
              <img
                src={ktp.photo_url}
                alt={`Foto KTP ${ktp.full_name}`}
                className={zoom ? "max-w-none" : "max-h-full max-w-full object-contain"}
                style={{
                  transform: `rotate(${turn * 90}deg)${sideways && !zoom ? " scale(0.72)" : ""}`,
                  transition: "transform 160ms ease-out",
                  width: zoom ? "180%" : undefined,
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-center text-white/60">
                <IdCard size={36} strokeWidth={1.5} aria-hidden />
                <span className="text-sm">Foto KTP belum diunggah.</span>
              </div>
            )}
          </div>
          {ktp.photo_url ? (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" icon={<RotateCw size={15} />} onClick={() => setTurn((t) => (t + 1) % 4)}>
                Putar
              </Button>
              <Button
                size="sm"
                icon={zoom ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                onClick={() => setZoom((z) => !z)}
              >
                {zoom ? "Muat layar" : "Perbesar"}
              </Button>
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-3">
          <dl className="flex flex-col gap-2.5 text-sm">
            <PreviewRow label="NIK">
              <span className="flex items-center gap-1.5">
                <span className="num tracking-[0.03em]">
                  {ktp.nik ? (reveal ? formatNik(ktp.nik) : maskNik(ktp.nik)) : "–"}
                </span>
                {ktp.nik ? (
                  <button
                    type="button"
                    className="grid size-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink-3 hover:bg-wall hover:text-ink"
                    aria-label={reveal ? "Sembunyikan NIK" : "Tampilkan NIK"}
                    onClick={() => setReveal((v) => !v)}
                  >
                    {reveal ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
                  </button>
                ) : null}
              </span>
            </PreviewRow>
            <PreviewRow label="Nama">{ktp.full_name || "–"}</PreviewRow>
            <PreviewRow label="Tempat, tanggal lahir">
              {[ktp.birth_place, ktp.birth_date ? formatDate(ktp.birth_date) : ""]
                .filter(Boolean)
                .join(", ") || "–"}
            </PreviewRow>
            <PreviewRow label="Jenis kelamin">{ktp.gender ? GENDER_LABEL[ktp.gender] : "–"}</PreviewRow>
            <PreviewRow label="Alamat">{ktp.address || "–"}</PreviewRow>
          </dl>
          <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-[12.5px] leading-5 text-ink-2">{note}</p>
        </div>
      </div>
    </Dialog>
  );
}

function PreviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] text-ink-3">{label}</dt>
      <dd className="font-medium text-ink">{children}</dd>
    </div>
  );
}

/**
 * Tombol kecil berisi gambar KTP (atau ikon bila belum ada foto) yang membuka pratinjau.
 * Dipakai di daftar penghuni dan daftar orang sekamar.
 */
export function KtpThumb({ ktp, name, subtitle }: { ktp: IdentityCard; name: string; subtitle?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid h-[30px] w-[46px] flex-none cursor-zoom-in place-items-center overflow-hidden rounded-md border-0 bg-[#dfe3ea] p-0 text-ink-3 shadow-[var(--shadow-tile)] hover:text-ink"
        aria-label={`Pratinjau KTP ${name}`}
        title="Lihat KTP"
      >
        {ktp.photo_url ? (
          <img src={ktp.photo_url} alt="" className="size-full object-cover" />
        ) : (
          <IdCard size={16} aria-hidden />
        )}
      </button>
      <KtpPreviewDialog
        open={open}
        onOpenChange={setOpen}
        ktp={ktp}
        title={`KTP ${name}`}
        subtitle={subtitle}
      />
    </>
  );
}

/** Tampilan data KTP: NIK disamarkan sampai ditekan "Tampilkan", foto bisa dibuka besar. */
export function IdentityView({ ktp }: { ktp: IdentityCard }) {
  const [reveal, setReveal] = useState(false);
  const [photo, setPhoto] = useState(false);
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-ink-2">NIK</dt>
        <dd className="flex items-center gap-2">
          <span className="num tracking-[0.03em]">{reveal ? formatNik(ktp.nik) : maskNik(ktp.nik)}</span>
          <button
            type="button"
            className="grid size-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink-3 hover:bg-wall hover:text-ink"
            aria-label={reveal ? "Sembunyikan NIK" : "Tampilkan NIK"}
            onClick={() => setReveal((v) => !v)}
          >
            {reveal ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
          </button>
        </dd>
        <dt className="text-ink-2">Nama KTP</dt>
        <dd>{ktp.full_name}</dd>
        <dt className="text-ink-2">Lahir</dt>
        <dd>
          {[ktp.birth_place, ktp.birth_date ? formatDate(ktp.birth_date) : ""].filter(Boolean).join(", ") ||
            "–"}
        </dd>
        <dt className="text-ink-2">Jenis kelamin</dt>
        <dd>{ktp.gender ? GENDER_LABEL[ktp.gender] : "–"}</dd>
        <dt className="text-ink-2">Alamat</dt>
        <dd>{ktp.address || "–"}</dd>
      </dl>
      {ktp.photo_url ? (
        <div className="mt-3 flex items-end gap-3">
          <button
            type="button"
            onClick={() => setPhoto(true)}
            className="block cursor-zoom-in overflow-hidden rounded-xl border-0 bg-transparent p-0 shadow-[var(--shadow-tile)]"
            aria-label="Pratinjau foto KTP"
          >
            <img src={ktp.photo_url} alt="" className="h-[86px] w-[136px] object-cover" />
          </button>
          <button
            type="button"
            onClick={() => setPhoto(true)}
            className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-carbon hover:underline"
          >
            Lihat KTP
          </button>
        </div>
      ) : (
        <p className="mt-3 text-[13px] text-due-ink">Foto KTP belum diunggah.</p>
      )}
      <KtpPreviewDialog open={photo} onOpenChange={setPhoto} ktp={ktp} title={`KTP ${ktp.full_name}`} />
    </>
  );
}

/** Dialog isi KTP saja (lengkapi/ubah KTP penanggung jawab). */
export function KtpDialog({
  open,
  onOpenChange,
  title,
  initial,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  initial: IdentityCard;
  onSave: (k: IdentityCard) => Promise<unknown>;
}) {
  const toast = useToast();
  const [ktp, setKtp] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next = validateKtp(ktp);
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await onSave(ktp);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} width={640}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <KtpFields value={ktp} onChange={setKtp} errors={errors} />
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant="primary" loading={busy}>
            Simpan KTP
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export const emptyOccupant = (): OccupantInput => ({
  name: "",
  phone: "+62",
  relation: "saudara",
  ktp: emptyKtp(),
});

/**
 * Dialog orang sekamar: nama, hubungan, HP (opsional), dan KTP.
 * Dipakai di form kontrak (simpan lokal) dan halaman penghuni (simpan ke API).
 */
export function OccupantDialog({
  open,
  onOpenChange,
  title,
  initial,
  submitLabel,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  initial: OccupantInput;
  submitLabel: string;
  onSave: (o: OccupantInput) => Promise<unknown> | void;
}) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  // Nama KTP mengikuti nama sampai diubah sendiri.
  const [ktpNameTouched, setKtpNameTouched] = useState(!!initial.ktp.full_name);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const child = form.relation === "anak";

  function setName(name: string) {
    setForm({
      ...form,
      name,
      ktp: ktpNameTouched ? form.ktp : { ...form.ktp, full_name: name.toUpperCase() },
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next = validateKtp(form.ktp);
    if (!form.name.trim()) next.name = "Tulis nama.";
    const phone = form.phone?.replace(/[\s-]/g, "") ?? "";
    if (phone && phone !== "+62" && !/^\+62\d{8,13}$/.test(phone))
      next.phone = "Gunakan format +62 diikuti 8–13 angka.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await onSave({ ...form, phone: phone && phone !== "+62" ? phone : null });
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} width={640}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <Field label="Nama" error={errors.name}>
            {(p) => (
              <Input {...p} value={form.name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            )}
          </Field>
          <Field label="Hubungan">
            {(p) => (
              <Select
                {...p}
                value={form.relation}
                onChange={(e) => setForm({ ...form, relation: e.target.value as OccupantRelation })}
              >
                {(Object.keys(RELATION_LABEL) as OccupantRelation[]).map((r) => (
                  <option key={r} value={r}>
                    {RELATION_LABEL[r]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Nomor HP (opsional)" error={errors.phone}>
          {(p) => (
            <Input
              {...p}
              type="tel"
              value={form.phone ?? ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          )}
        </Field>
        <div className="rule-dashed" />
        <KtpFields
          value={form.ktp}
          onChange={(ktp) => {
            if (ktp.full_name !== form.ktp.full_name) setKtpNameTouched(true);
            setForm({ ...form, ktp });
          }}
          errors={errors}
          nikHelp={
            child
              ? "Anak di bawah 17 tahun: pakai NIK di Kartu Keluarga."
              : "16 angka. Tanggal lahir dan jenis kelamin terisi otomatis."
          }
          photoHelp={
            child
              ? "Untuk anak boleh foto Kartu Keluarga, atau kosongkan."
              : "Foto atau pindaian KTP, maks. 5 MB."
          }
        />
        {errors.occupants ? (
          <p className="field-error" role="alert">
            {errors.occupants}
          </p>
        ) : null}
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant="primary" loading={busy}>
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
