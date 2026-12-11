import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams, Link } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  CircleAlert,
  Clock3,
  FilePlus2,
  FileSignature,
  ReceiptText,
  Settings,
  Wrench,
  Zap,
} from "lucide-react";
import type { ActionItem, BoardItem } from "@/api/types";
import { ButtonLink, ErrorState, LoadingBlock } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import { formatRupiah } from "@/lib/money";
import { monthName } from "@/lib/date";
import { roomTone } from "@/lib/status";
import { useActions, useBoard, useSettings, useSummary, useToday } from "./api";
import { FloorLegend, FloorPlan } from "./components/FloorPlan";
import { RoomPanel } from "./components/RoomPanel";

function actionLink(a: ActionItem): string {
  switch (a.kind) {
    case "payment_pending":
      return `/pembayaran?id=${a.ref_id}`;
    case "ticket_new":
    case "ticket_urgent":
      return "/kerusakan";
    case "device_offline":
      return "/listrik";
    default:
      return `/?kamar=${a.room_code}`;
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

const AVATAR_COLORS = ["#8b7cf6", "#f59e3c", "#f0629a", "#4fa3f7", "#2bb38a"];

/** Lingkaran inisial berwarna (seperti avatar di kartu tugas referensi). */
function Avatar({ label, index }: { label: string; index: number }) {
  return (
    <span
      className="grid size-8 flex-none place-items-center rounded-full text-[11.5px] font-bold text-white"
      style={{ background: AVATAR_COLORS[index % AVATAR_COLORS.length] }}
      aria-hidden
    >
      {label}
    </span>
  );
}

/* ---------- Kartu ringkasan status (baris berwarna) ---------- */

type StatusKey = "paid" | "pending" | "due" | "late";
const STATUS_CARDS: Record<StatusKey, { title: string; gradient: string; bar: string; to: string }> = {
  paid: { title: "Lunas", gradient: "linear-gradient(135deg,#3fd3a0 0%,#14b07c 100%)", bar: "#0b8a5f", to: "/tagihan" },
  pending: { title: "Cek bukti", gradient: "linear-gradient(135deg,#8d8cff 0%,#5b5bf0 100%)", bar: "#3b3bc4", to: "/pembayaran" },
  due: { title: "Belum jatuh tempo", gradient: "linear-gradient(135deg,#ffad33 0%,#f08400 100%)", bar: "#b85f00", to: "/tagihan" },
  late: { title: "Terlambat", gradient: "linear-gradient(135deg,#ff7aa8 0%,#f43f6e 100%)", bar: "#c81e4f", to: "/tagihan" },
};

function StatusCard({ kind, rooms, occupied, detail }: { kind: StatusKey; rooms: BoardItem[]; occupied: number; detail: string }) {
  const c = STATUS_CARDS[kind];
  const shown = rooms.slice(0, 3);
  const pct = occupied ? Math.round((rooms.length / occupied) * 100) : 0;
  return (
    <Link
      to={c.to}
      className="relative flex flex-col overflow-hidden rounded-[var(--radius-card)] text-white no-underline shadow-[0_8px_20px_-8px_rgba(28,29,42,0.35)] transition-transform hover:-translate-y-0.5"
      style={{ background: c.gradient }}
    >
      <div className="flex flex-1 flex-col gap-2.5 px-4 pt-3.5 pb-3">
        <div className="flex h-8 items-center">
          {shown.map((r, i) => (
            <span
              key={r.code}
              className="grid size-8 place-items-center rounded-full bg-white text-[11px] font-bold text-ink shadow-[0_0_0_2px_rgba(28,29,42,0.12)]"
              style={{ marginLeft: i ? -7 : 0 }}
            >
              {r.code}
            </span>
          ))}
          {rooms.length > shown.length ? (
            <span className="-ml-[7px] grid size-8 place-items-center rounded-full bg-white/85 text-[11px] font-bold text-ink shadow-[0_0_0_2px_rgba(28,29,42,0.12)]">
              +{rooms.length - shown.length}
            </span>
          ) : null}
          {rooms.length === 0 ? <span className="text-[12px] text-white/80">Tidak ada kamar</span> : null}
          <span className="num font-display ml-auto text-[24px] leading-none">{rooms.length}</span>
        </div>
        <div>
          <div className="text-[15px] font-bold">{c.title}</div>
          <div className="truncate text-[12.5px] text-white/85">{detail}</div>
        </div>
      </div>
      <div className="h-1.5 bg-white/30" aria-hidden>
        <div className="h-full" style={{ width: `${pct}%`, background: c.bar }} />
      </div>
    </Link>
  );
}

/* ---------- Kartu tugas (baris putih) ---------- */

interface TaskRow {
  key: string;
  avatar: string;
  text: string;
  sub?: string;
  to: string;
}

function TaskCard({
  title,
  icon,
  rows,
  to,
  linkLabel,
  empty,
}: {
  title: string;
  icon: ReactNode;
  rows: TaskRow[];
  to: string;
  linkLabel: string;
  empty: string;
}) {
  return (
    <section className="card flex flex-col !p-4" aria-label={title}>
      <header className="flex items-center gap-2">
        <h2 className="text-[15px] font-bold">{title}</h2>
        {rows.length ? <span className="side-count num">{rows.length}</span> : null}
        <span className="ml-auto text-ink-3">{icon}</span>
      </header>
      {rows.length ? (
        <ul className="mt-3 flex flex-col gap-2.5">
          {rows.slice(0, 3).map((r, i) => (
            <li key={r.key}>
              <Link to={r.to} className="flex items-center gap-2.5 text-ink no-underline hover:text-carbon">
                <Avatar label={r.avatar} index={i} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{r.text}</span>
                  {r.sub ? <span className="block truncate text-[12px] text-ink-2">{r.sub}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-2">
          <BadgeCheck size={16} className="text-paid" aria-hidden /> {empty}
        </p>
      )}
      <div className="flex-1" />
      <Link
        to={to}
        className="mt-4 flex items-center gap-1 self-start text-[13px] font-semibold text-carbon no-underline hover:underline"
      >
        {linkLabel}
        {rows.length > 3 ? ` (+${rows.length - 3})` : ""} <ArrowRight size={14} aria-hidden />
      </Link>
    </section>
  );
}

function IconButton({ to, label, children, dot }: { to: string; label: string; children: ReactNode; dot?: boolean }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="relative grid size-10 place-items-center rounded-full bg-paper text-ink shadow-[var(--shadow-tile)] hover:text-carbon"
    >
      {children}
      {dot ? <span className="absolute top-2 right-2.5 size-2 rounded-full bg-late ring-2 ring-paper" /> : null}
    </Link>
  );
}

/** A2 Papan: ringkasan status, daftar tugas, dan denah kamar (docs/10 A2). */
export function BoardPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("kamar");
  const board = useBoard();
  const summary = useSummary();
  const actions = useActions();
  const settings = useSettings();
  const today = useToday();
  const { user } = useAuth();
  const [floor, setFloor] = useState<number | "all">("all");
  const panelRef = useRef<HTMLDivElement>(null);
  const userPicked = useRef(false);

  // Di bawah xl panel berada di bawah denah: gulir ke panel setelah kamar dipilih.
  useEffect(() => {
    if (!selected || !userPicked.current) return;
    userPicked.current = false;
    if (window.matchMedia("(max-width: 1279px)").matches) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selected]);

  const select = (code: string | null) => {
    userPicked.current = true;
    const next = new URLSearchParams(params);
    if (code && code !== selected) next.set("kamar", code);
    else next.delete("kamar");
    setParams(next, { replace: true });
  };

  const items = useMemo(() => board.data?.data ?? [], [board.data]);
  const byTone = useMemo(() => {
    const g: Record<StatusKey, BoardItem[]> = { paid: [], pending: [], due: [], late: [] };
    for (const it of items) {
      const t = roomTone(it);
      if (t in g) g[t as StatusKey].push(it);
    }
    return g;
  }, [items]);

  if (board.isError) return <ErrorState error={board.error} onRetry={() => board.refetch()} />;
  const s = summary.data;
  const selectedItem = items.find((i) => i.code === selected);
  const occupied = s?.occupied ?? items.filter((i) => i.tenant).length;
  const sum = (rs: BoardItem[]) => rs.reduce((a, r) => a + (r.invoice?.outstanding ?? 0), 0);

  const acts = actions.data ?? [];
  const tasks = {
    payments: byTone.pending.map<TaskRow>((r) => ({
      key: r.code,
      avatar: initials(r.tenant?.name ?? r.code),
      text: r.tenant?.name ?? `Kamar ${r.code}`,
      sub: `Kamar ${r.code}${r.invoice ? " · " + formatRupiah(r.invoice.outstanding) : ""}`,
      to: r.pending_payment_id ? `/pembayaran?id=${r.pending_payment_id}` : "/pembayaran",
    })),
    late: byTone.late.map<TaskRow>((r) => ({
      key: r.code,
      avatar: initials(r.tenant?.name ?? r.code),
      text: r.tenant?.name ?? `Kamar ${r.code}`,
      sub: `Kamar ${r.code} · telat ${r.invoice?.days_overdue ?? 0} hari`,
      to: `/?kamar=${r.code}`,
    })),
    tickets: acts
      .filter((a) => a.kind === "ticket_new" || a.kind === "ticket_urgent")
      .map<TaskRow>((a) => ({ key: a.ref_id, avatar: a.room_code, text: a.text, sub: `Kamar ${a.room_code}`, to: actionLink(a) })),
    devices: acts
      .filter((a) => a.kind === "device_offline" || a.kind === "cutoff_soon")
      .map<TaskRow>((a) => ({ key: a.kind + a.ref_id, avatar: a.room_code, text: a.text, sub: `Kamar ${a.room_code}`, to: actionLink(a) })),
  };

  const floors = board.data?.floor_plan ?? [];
  const shownFloors = floor === "all" ? floors : floors.filter((f) => f.floor === floor);

  return (
    <div className="flex flex-col gap-7">
      {/* Judul + tombol ikon */}
      <header className="flex flex-wrap items-center gap-4">
        <div className="min-w-[200px] flex-1">
          <h1 className="font-display text-[26px] leading-8">Papan</h1>
          {s ? (
            <p className="mt-0.5 text-[14px] text-ink-2">
              {monthName(s.month)} · {s.paid_count} dari {s.occupied} penghuni sudah lunas bulan ini.
              {s.outstanding > 0 ? ` Sisa tagihan ${formatRupiah(s.outstanding)} di ${s.outstanding_rooms} kamar.` : ""}
            </p>
          ) : (
            <LoadingBlock lines={1} />
          )}
        </div>
        <div className="order-3 flex w-full flex-wrap items-center gap-2 sm:order-2 sm:w-auto">
          <ButtonLink to="/tagihan/baru">
            <FilePlus2 size={16} aria-hidden /> Buat tagihan
          </ButtonLink>
          <ButtonLink to="/kontrak/baru" variant="primary">
            <FileSignature size={16} aria-hidden /> Buat kontrak
          </ButtonLink>
        </div>
        <div className="order-2 flex items-center gap-2 self-start sm:order-3 sm:self-center">
          {user?.role === "owner" ? (
            <IconButton to="/pengaturan" label="Pengaturan">
              <Settings size={18} strokeWidth={1.8} aria-hidden />
            </IconButton>
          ) : null}
          <IconButton to="/pembayaran" label={acts.length ? `${acts.length} perlu tindakan` : "Tidak ada tindakan"} dot={acts.length > 0}>
            <Bell size={18} strokeWidth={1.8} aria-hidden />
          </IconButton>
        </div>
      </header>

      {s?.power_notes.length ? (
        <p className="-mt-4 flex items-start gap-2 rounded-xl bg-late-soft px-3.5 py-2.5 text-[13px] font-medium text-late-ink">
          <Zap size={15} className="mt-0.5 flex-none" aria-hidden /> {s.power_notes.join(" · ")}
        </p>
      ) : null}

      {/* Baris kartu status */}
      {board.isPending ? (
        <LoadingBlock lines={2} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatusCard kind="paid" rooms={byTone.paid} occupied={occupied} detail={`dari ${occupied} kamar terisi`} />
          <StatusCard
            kind="pending"
            rooms={byTone.pending}
            occupied={occupied}
            detail={byTone.pending.length ? `${formatRupiah(sum(byTone.pending))} menunggu dicek` : "Tidak ada bukti baru"}
          />
          <StatusCard
            kind="due"
            rooms={byTone.due}
            occupied={occupied}
            detail={byTone.due.length ? `${formatRupiah(sum(byTone.due))} belum dibayar` : "Semua sudah dibayar"}
          />
          <StatusCard
            kind="late"
            rooms={byTone.late}
            occupied={occupied}
            detail={byTone.late.length ? `${formatRupiah(sum(byTone.late))} lewat tenggat` : "Tidak ada yang telat"}
          />
        </div>
      )}

      {/* Baris kartu tugas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TaskCard
          title="Bukti transfer"
          icon={<ReceiptText size={18} aria-hidden />}
          rows={tasks.payments}
          to="/pembayaran"
          linkLabel="Periksa bukti"
          empty="Tidak ada bukti menunggu."
        />
        <TaskCard
          title="Tagihan telat"
          icon={<Clock3 size={18} aria-hidden />}
          rows={tasks.late}
          to="/tagihan"
          linkLabel="Lihat tagihan"
          empty="Tidak ada tagihan telat."
        />
        <TaskCard
          title="Kerusakan"
          icon={<Wrench size={18} aria-hidden />}
          rows={tasks.tickets}
          to="/kerusakan"
          linkLabel="Buka papan kerusakan"
          empty="Tidak ada laporan baru."
        />
        <TaskCard
          title="Listrik & pintu"
          icon={<CircleAlert size={18} aria-hidden />}
          rows={tasks.devices}
          to="/listrik"
          linkLabel="Lihat perangkat"
          empty="Semua perangkat normal."
        />
      </div>

      {/* Denah */}
      <section aria-labelledby="judul-denah" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="judul-denah" className="font-display text-[22px]">
            Denah kamar
          </h2>
          {floors.length > 1 ? (
            <div className="seg" role="group" aria-label="Pilih lantai">
              <button type="button" aria-pressed={floor === "all"} onClick={() => setFloor("all")}>
                Semua
              </button>
              {floors.map((f) => (
                <button key={f.floor} type="button" aria-pressed={floor === f.floor} onClick={() => setFloor(f.floor)}>
                  Lantai {f.floor}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className={selectedItem && today ? "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]" : "grid"}>
          <div className="card flex min-w-0 flex-col gap-4 !p-4 sm:!p-5">
            {board.isPending ? (
              <LoadingBlock lines={6} label="Memuat denah" />
            ) : (
              <FloorPlan floors={shownFloors} items={items} selected={selected} onSelect={(c) => select(c)} />
            )}
            <hr className="rule-dashed" />
            <FloorLegend />
          </div>

          <div ref={panelRef} className="scroll-mt-4 xl:sticky xl:top-6">
            {selectedItem && today ? (
              <RoomPanel
                key={selectedItem.code}
                item={selectedItem}
                today={today}
                property={settings.data ? { name: settings.data.name, address: settings.data.address } : undefined}
                onClose={() => select(null)}
              />
            ) : (
              <p className="px-1 text-[13px] text-ink-2">Pilih kamar di denah untuk melihat tagihan, listrik, dan pintu.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
