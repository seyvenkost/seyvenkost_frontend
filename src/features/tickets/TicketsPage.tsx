import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Plus } from "lucide-react";
import type { Ticket, TicketPriority, TicketStatus } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { ApiError, errorMessage } from "@/api/errors";
import {
  Badge,
  Button,
  Dialog,
  DialogActions,
  ErrorState,
  Field,
  Input,
  LoadingBlock,
  MoneyInput,
  PageHeader,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { invalidateOperational } from "@/features/board/api";
import { formatDateTime } from "@/lib/date";
import { formatRupiah } from "@/lib/money";
import { TICKET_STATUS_LABEL } from "@/lib/status";

const COLUMNS: TicketStatus[] = ["new", "in_progress", "done"];
const CATEGORIES = ["Listrik", "Air", "AC", "Pintu & kunci", "Furnitur", "Kebersihan", "Lainnya"];

/** A9 Kerusakan: kanban Baru / Dikerjakan / Selesai. */
export function TicketsPage() {
  const tickets = useQuery({ queryKey: keys.tickets(), queryFn: api.listTickets });
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const current = tickets.data?.find((t) => t.id === openId);

  return (
    <>
      <PageHeader
        title="Kerusakan"
        description="Laporan dari penghuni lewat aplikasi atau dicatat pengelola."
        actions={
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreating(true)}>
            Catat laporan
          </Button>
        }
      />
      {tickets.isError ? (
        <ErrorState error={tickets.error} onRetry={() => tickets.refetch()} />
      ) : tickets.isPending ? (
        <LoadingBlock lines={6} />
      ) : (
        <div className="kanban">
          {COLUMNS.map((col) => {
            const items = tickets.data.filter((t) => t.status === col || (col === "done" && t.status === "rejected"));
            return (
              <section key={col} className="kanban-col" aria-label={TICKET_STATUS_LABEL[col]}>
                <h2 className="mb-2 flex items-center justify-between text-sm font-semibold">
                  {TICKET_STATUS_LABEL[col]} <span className="num text-ink-2">{items.length}</span>
                </h2>
                <ul className="flex flex-col gap-2">
                  {items.map((t) => (
                    <li key={t.id}>
                      <button type="button" className="kanban-card w-full text-left" onClick={() => setOpenId(t.id)}>
                        <span className="flex items-center gap-2">
                          <span className="plate plate-sm">{t.room_code}</span>
                          <span className="text-[12px] text-ink-2">{t.category}</span>
                          {t.priority === "urgent" ? (
                            <span className="ml-auto">
                              <Badge tone="late">Mendesak</Badge>
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-1.5 block text-sm font-semibold">{t.title}</span>
                        <span className="block text-[12px] text-ink-2">
                          {t.tenant_name ?? "Pengelola"} · {formatDateTime(t.created_at)}
                        </span>
                        {t.status === "rejected" ? <span className="text-[12px] text-ink-2">Ditolak</span> : null}
                      </button>
                    </li>
                  ))}
                  {items.length === 0 ? <li className="px-2 py-4 text-center text-[13px] text-ink-3">Kosong</li> : null}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      {creating ? <CreateTicketDialog onClose={() => setCreating(false)} /> : null}
      {current ? <TicketDialog key={current.id} ticket={current} onClose={() => setOpenId(null)} /> : null}
    </>
  );
}

function CreateTicketDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const rooms = useQuery({ queryKey: keys.rooms(), queryFn: api.listRooms });
  const create = useMutation({ mutationFn: api.createTicket, onSuccess: () => invalidateOperational(qc) });
  const [form, setForm] = useState({ room_code: "", category: CATEGORIES[0], title: "", description: "" });
  const [priority, setPriority] = useState<TicketPriority>("normal");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.room_code) next.room_code = "Pilih kamar.";
    if (!form.title.trim()) next.title = "Tulis singkat masalahnya.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      await create.mutateAsync({ ...form, priority });
      qc.invalidateQueries({ queryKey: keys.tickets() });
      toast.success("Laporan dicatat");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Catat laporan kerusakan">
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Kamar" error={errors.room_code}>
            {(p) => (
              <Select {...p} value={form.room_code} onChange={(e) => setForm({ ...form, room_code: e.target.value })}>
                <option value="">Pilih kamar</option>
                {rooms.data?.map((r) => (
                  <option key={r.code} value={r.code}>
                    Kamar {r.code}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Kategori">
            {(p) => (
              <Select {...p} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Masalah" error={errors.title}>
          {(p) => (
            <Input {...p} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Keran bocor" />
          )}
        </Field>
        <Field label="Keterangan (opsional)">
          {(p) => (
            <Textarea {...p} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          )}
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-carbon"
            checked={priority === "urgent"}
            onChange={(e) => setPriority(e.target.checked ? "urgent" : "normal")}
          />
          Mendesak (mengganggu keamanan atau tidak bisa ditinggali)
        </label>
        <DialogActions onCancel={onClose}>
          <Button type="submit" variant="primary" loading={create.isPending}>
            Catat laporan
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

function TicketDialog({ ticket: t, onClose }: { ticket: Ticket; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const update = useMutation({
    mutationFn: (v: Parameters<typeof api.updateTicket>[1]) => api.updateTicket(t.id, v),
    onSuccess: () => {
      invalidateOperational(qc);
      qc.invalidateQueries({ queryKey: keys.tickets() });
    },
  });
  const [comment, setComment] = useState("");
  const [cost, setCost] = useState(0);
  const [costTo, setCostTo] = useState<"property" | "tenant">("property");

  async function move(status: TicketStatus, msg: string) {
    try {
      await update.mutateAsync({ status, comment, cost: status === "done" ? cost : undefined, cost_to: costTo });
      toast.success(msg);
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  const closed = t.status === "done" || t.status === "rejected";
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      width={560}
      title={t.title}
      description={
        <span className="flex flex-wrap items-center gap-2">
          <span className="plate plate-sm">{t.room_code}</span> {t.category} · {t.tenant_name ?? "Pengelola"} ·{" "}
          {TICKET_STATUS_LABEL[t.status]}
          {t.priority === "urgent" ? (
            <span className="inline-flex items-center gap-1 text-late-ink">
              <AlertTriangle size={14} aria-hidden /> Mendesak
            </span>
          ) : null}
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        {t.description ? <p className="text-sm">{t.description}</p> : null}
        {t.comments.length ? (
          <ul className="flex flex-col gap-2">
            {t.comments.map((c) => (
              <li key={c.id} className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
                <span className="block text-[12px] text-ink-2">
                  {c.author} · {formatDateTime(c.created_at)}
                </span>
                {c.body}
              </li>
            ))}
          </ul>
        ) : null}
        {t.cost ? (
          <p className="note text-sm">
            Biaya {formatRupiah(t.cost)} {t.cost_to === "tenant" ? "ditagihkan ke penghuni" : "dicatat sebagai pengeluaran"}.
          </p>
        ) : null}
        {!closed ? (
          <>
            <Field label="Catatan untuk penghuni (opsional)">
              {(p) => <Textarea {...p} rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />}
            </Field>
            {t.status === "in_progress" ? (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Biaya perbaikan" help="Kosongkan bila tanpa biaya.">
                  {(p) => <MoneyInput {...p} value={cost} onChange={setCost} />}
                </Field>
                <Field label="Ditanggung">
                  {(p) => (
                    <Select {...p} value={costTo} onChange={(e) => setCostTo(e.target.value as "property" | "tenant")}>
                      <option value="property">Kost (jadi pengeluaran)</option>
                      <option value="tenant">Penghuni (masuk tagihan)</option>
                    </Select>
                  )}
                </Field>
              </div>
            ) : null}
          </>
        ) : null}
        <DialogActions onCancel={onClose}>
          {t.status === "new" ? (
            <>
              <Button variant="primary" loading={update.isPending} onClick={() => move("in_progress", "Laporan mulai dikerjakan")}>
                Mulai kerjakan
              </Button>
              <Button variant="text" onClick={() => move("rejected", "Laporan ditolak")}>
                Tolak laporan
              </Button>
            </>
          ) : t.status === "in_progress" ? (
            <Button variant="primary" loading={update.isPending} onClick={() => move("done", "Laporan selesai")}>
              Tandai selesai
            </Button>
          ) : (
            <Button onClick={() => move("new", "Laporan dibuka lagi")}>Buka lagi</Button>
          )}
        </DialogActions>
      </div>
    </Dialog>
  );
}
