import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, UserPlus, X } from "lucide-react";
import type { Permission, Property, PropertyAccess, StaffMember } from "@/api/types";
import { api, USE_MOCK } from "@/api/client";
import { keys } from "@/api/keys";
import { errorMessage } from "@/api/errors";
import {
  Button,
  Dialog,
  DialogActions,
  EmptyState,
  ErrorState,
  Field,
  Input,
  LoadingBlock,
  PageHeader,
  useToast,
} from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import { useAccess } from "@/features/auth/PropertyProvider";
import {
  deviceLabel,
  matchTemplate,
  PERMISSIONS,
  TEMPLATES,
  type TemplateKey,
} from "@/features/auth/permissions";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

function Avatar({ name }: { name: string }) {
  return (
    <span
      className="grid size-10 flex-none place-items-center rounded-full bg-ink text-[14px] font-bold text-white"
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

/* ---------- izin satu kost ---------- */

function AccessBlock({
  property,
  value,
  onChange,
  onRemove,
}: {
  property: Property;
  value: PropertyAccess;
  onChange: (permissions: Permission[]) => void;
  onRemove: () => void;
}) {
  const tpl = matchTemplate(value.permissions, property.devices);
  // Tanpa perangkat digital, Penuh sama dengan Administrasi: tampilkan satu saja.
  const digital = property.devices.smart_door || property.devices.smart_power;
  const keys: TemplateKey[] = digital ? ["administrasi", "penuh"] : ["administrasi"];
  const toggle = (p: Permission, on: boolean) =>
    onChange(on ? [...value.permissions, p] : value.permissions.filter((x) => x !== p));

  return (
    <section className="rounded-[18px] bg-surface-2 p-4" aria-label={`Izin di ${property.name}`}>
      <header className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold">{property.name}</h3>
          <p className="text-[12.5px] text-ink-2">{deviceLabel(property.devices)}</p>
        </div>
        <div className="seg" role="group" aria-label={`Templat izin di ${property.name}`}>
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={tpl === k}
              onClick={() => onChange([...TEMPLATES[k].permissions])}
            >
              {TEMPLATES[k].label}
            </button>
          ))}
          {tpl === null ? (
            <button type="button" aria-pressed disabled>
              Kustom
            </button>
          ) : null}
        </div>
        <Button
          variant="text"
          size="sm"
          icon={<X size={15} />}
          onClick={onRemove}
          aria-label={`Lepas dari ${property.name}`}
        >
          Lepas
        </Button>
      </header>

      <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {PERMISSIONS.map((p) => {
          const unavailable = !!p.device && !property.devices[p.device];
          const id = `${property.id}-${p.key}`;
          return (
            <li key={p.key}>
              <label
                htmlFor={id}
                aria-label={p.label}
                className={
                  "flex items-start gap-2.5 rounded-xl px-1 py-1.5 " +
                  (unavailable ? "cursor-not-allowed opacity-50" : "cursor-pointer")
                }
              >
                <input
                  id={id}
                  type="checkbox"
                  className="mt-0.5 size-4 flex-none accent-[var(--color-carbon)]"
                  checked={!unavailable && value.permissions.includes(p.key)}
                  disabled={unavailable}
                  onChange={(e) => toggle(p.key, e.target.checked)}
                />
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold">{p.label}</span>
                  <span className="block text-[12px] text-ink-2">
                    {unavailable ? "Kost ini belum memakai perangkat untuk fitur ini." : p.hint}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- kartu satu staf ---------- */

function StaffCard({ staff, properties }: { staff: StaffMember; properties: Property[] }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [draft, setDraft] = useState<PropertyAccess[]>(staff.access);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(staff.access);
  const unassigned = properties.filter((p) => !draft.some((a) => a.property_id === p.id));

  const save = useMutation({
    mutationFn: () => api.updateStaffAccess(staff.id, draft),
    onSuccess: (s) => {
      qc.invalidateQueries({ queryKey: keys.staff() });
      setDraft(s.access);
      toast.success(`Akses ${staff.name} disimpan`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: () => api.deleteStaff(staff.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.staff() });
      toast.success(`${staff.name} dihapus dari daftar staf`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const setPerms = (pid: string, permissions: Permission[]) =>
    setDraft(draft.map((a) => (a.property_id === pid ? { ...a, permissions } : a)));

  return (
    <article className="card flex flex-col gap-4 !p-5" aria-label={staff.name}>
      <header className="flex flex-wrap items-center gap-3">
        <Avatar name={staff.name} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-bold">{staff.name}</h2>
          <p className="truncate text-[13px] text-ink-2">
            {staff.email} · {draft.length ? `${draft.length} kost` : "belum ditugaskan"}
          </p>
        </div>
        <Button variant="text" size="sm" icon={<Trash2 size={15} />} onClick={() => setConfirmDelete(true)}>
          Hapus staf
        </Button>
      </header>

      {draft.length ? (
        draft.map((a) => {
          const p = properties.find((x) => x.id === a.property_id);
          return p ? (
            <AccessBlock
              key={a.property_id}
              property={p}
              value={a}
              onChange={(perms) => setPerms(a.property_id, perms)}
              onRemove={() => setDraft(draft.filter((x) => x.property_id !== a.property_id))}
            />
          ) : null;
        })
      ) : (
        <p className="note">Staf tanpa kost tidak bisa masuk. Tambahkan minimal satu kost.</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {unassigned.length ? (
          <label className="flex items-center gap-2 text-[13px] text-ink-2">
            <Plus size={15} aria-hidden />
            <span className="sr-only">Tambah kost untuk {staff.name}</span>
            <select
              className="input !h-9 !w-auto !py-0 text-[13px]"
              value=""
              onChange={(e) => {
                if (!e.target.value) return;
                setDraft([
                  ...draft,
                  { property_id: e.target.value, permissions: [...TEMPLATES.administrasi.permissions] },
                ]);
              }}
            >
              <option value="">Tambah kost…</option>
              {unassigned.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <div className="flex-1" />
        {dirty ? (
          <>
            <Button onClick={() => setDraft(staff.access)}>Batal</Button>
            <Button variant="primary" loading={save.isPending} onClick={() => save.mutate()}>
              Simpan perubahan
            </Button>
          </>
        ) : null}
      </div>

      <Dialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Hapus ${staff.name}?`}
        description="Akun ini tidak bisa masuk lagi ke semua kost. Riwayat tindakannya tetap tersimpan."
      >
        <DialogActions onCancel={() => setConfirmDelete(false)}>
          <Button variant="danger" loading={remove.isPending} onClick={() => remove.mutate()}>
            Hapus staf
          </Button>
        </DialogActions>
      </Dialog>
    </article>
  );
}

/* ---------- tambah staf ---------- */

function AddStaffDialog({
  open,
  onOpenChange,
  properties,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  properties: Property[];
}) {
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [tpl, setTpl] = useState<TemplateKey>("administrasi");
  const [fields, setFields] = useState<Record<string, string>>({});
  const create = useMutation({ mutationFn: api.createStaff });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFields({});
    try {
      const s = await create.mutateAsync({
        name,
        email,
        access: picked.map((property_id) => ({ property_id, permissions: [...TEMPLATES[tpl].permissions] })),
      });
      qc.invalidateQueries({ queryKey: keys.staff() });
      toast.success(`${s.name} ditambahkan`);
      onOpenChange(false);
    } catch (err) {
      const f = (err as { fields?: Record<string, string> }).fields;
      if (f) setFields(f);
      toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah staf"
      description="Staf hanya melihat kost yang dicentang, dengan izin sesuai templat. Izin bisa diubah per kost setelahnya."
      width={560}
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Nama" error={fields.name}>
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />}
        </Field>
        <Field
          label="Email"
          error={fields.email}
          help={
            USE_MOCK
              ? 'Mode dummy: sandi awal staf baru adalah "password".'
              : "Staf menerima email untuk membuat kata sandi."
          }
        >
          {(p) => (
            <Input
              {...p}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
            />
          )}
        </Field>
        <fieldset>
          <legend className="field-label">Kost yang dipegang</legend>
          <div className="flex flex-col gap-1">
            {properties.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-2.5 rounded-xl px-1 py-1.5">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--color-carbon)]"
                  checked={picked.includes(p.id)}
                  onChange={(e) =>
                    setPicked(e.target.checked ? [...picked, p.id] : picked.filter((x) => x !== p.id))
                  }
                />
                <span className="text-[14px] font-semibold">{p.name}</span>
                <span className="text-[12.5px] text-ink-2">{deviceLabel(p.devices)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="field-label">Templat izin</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(TEMPLATES) as TemplateKey[]).map((k) => (
              <label
                key={k}
                className={
                  "flex cursor-pointer flex-col gap-0.5 rounded-[14px] border-[1.5px] px-3.5 py-3 " +
                  (tpl === k ? "border-carbon bg-carbon-wash" : "border-rule")
                }
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="tpl"
                    className="accent-[var(--color-carbon)]"
                    checked={tpl === k}
                    onChange={() => setTpl(k)}
                  />
                  <span className="text-[14px] font-bold">{TEMPLATES[k].label}</span>
                </span>
                <span className="pl-6 text-[12.5px] text-ink-2">{TEMPLATES[k].hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <DialogActions onCancel={() => onOpenChange(false)}>
          <Button type="submit" variant="primary" loading={create.isPending} icon={<UserPlus size={16} />}>
            Tambah staf
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

/** Admin: staf, kost yang dipegang, dan izin per kost. */
export function StaffPage() {
  const staff = useQuery({ queryKey: keys.staff(), queryFn: api.listStaff });
  const { properties } = useAccess();
  const { user } = useAuth();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Staf"
        description="Staf hanya melihat kost yang ditugaskan, dengan izin per kost. Admin selalu melihat semua kost."
        actions={
          <Button variant="primary" icon={<UserPlus size={16} />} onClick={() => setAdding(true)}>
            Tambah staf
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        {user ? (
          <div className="card flex flex-wrap items-center gap-3 !p-5">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-bold">
                {user.name} <span className="chip-note ml-1.5 align-middle">Admin</span>
              </p>
              <p className="text-[13px] text-ink-2">
                {user.email} · semua kost ({properties.length}), semua izin, termasuk Keuangan, Staf, dan
                Pengaturan.
              </p>
            </div>
          </div>
        ) : null}

        {staff.isError ? (
          <ErrorState error={staff.error} onRetry={() => staff.refetch()} />
        ) : staff.isPending ? (
          <LoadingBlock lines={6} />
        ) : staff.data.length ? (
          staff.data.map((s) => (
            <StaffCard key={`${s.id}-${JSON.stringify(s.access)}`} staff={s} properties={properties} />
          ))
        ) : (
          <EmptyState text="Belum ada staf. Tambahkan penjaga atau pengelola kost supaya mereka bisa mencatat pembayaran." />
        )}
      </div>

      <AddStaffDialog key={String(adding)} open={adding} onOpenChange={setAdding} properties={properties} />
    </>
  );
}
