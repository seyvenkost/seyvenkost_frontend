import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams, Link } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BedDouble,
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
import { USE_MOCK } from "@/api/client";
import { ButtonLink, ErrorState, LoadingBlock } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthProvider";
import { useAccess } from "@/features/auth/PropertyProvider";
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

/* ---------- Kartu ringkasan status ---------- */

type StatusKey = "paid" | "pending" | "due" | "late";
const STATUS_CARDS: Record<StatusKey, { title: string; question: string; dot: string; to: string }> = {
  paid: { title: "Lunas", question: "Tagihan bulan ini selesai", dot: "var(--color-paid)", to: "/tagihan" },
  pending: {
    title: "Cek bukti",
    question: "Bukti transfer menunggu dicek",
    dot: "var(--color-pending)",
    to: "/pembayaran",
  },
  due: {
    title: "Belum jatuh tempo",
    question: "Masih dalam tenggat",
    dot: "var(--color-due)",
    to: "/tagihan",
  },
  late: {
    title: "Terlambat",
    question: "Lewat tanggal jatuh tempo",
    dot: "var(--color-late)",
    to: "/tagihan",
  },
};

/** Angka besar "4 dari 8" + meteran titik: satu titik per kamar terisi, berwarna bila masuk status ini. */
function StatusCard({
  kind,
  rooms,
  occupied,
  detail,
}: {
  kind: StatusKey;
  rooms: BoardItem[];
  occupied: number;
  detail: string;
}) {
  const c = STATUS_CARDS[kind];
  return (
    <Link
      to={c.to}
      className="card group flex min-w-0 flex-col !p-4 text-ink sm:!p-5 no-underline transition-shadow hover:shadow-[var(--shadow-tile)]"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[15px] font-bold">{c.title}</span>
        <ArrowRight
          size={15}
          className="text-ink-3 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </div>
      <span className="hidden text-[13px] text-ink-2 sm:block">{c.question}</span>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="num font-display text-[34px] leading-none">{rooms.length}</span>
        <span className="text-[13px] text-ink-2">dari {occupied} kamar</span>
      </div>
      <div className="dots mt-3" aria-hidden>
        {Array.from({ length: occupied }, (_, i) => (
          <i key={i} style={i < rooms.length ? { background: c.dot } : undefined} />
        ))}
      </div>
      <div className="mt-3 truncate text-[12.5px] text-ink-2">
        {rooms.length ? (
          <>
            Kamar <span className="font-semibold text-ink">{rooms.map((r) => r.code).join(", ")}</span>
            {detail ? ` · ${detail}` : ""}
          </>
        ) : (
          detail
        )}
      </div>
    </Link>
  );
}

/* ---------- Kartu tugas (baris putih) ---------- */

interface TaskRow {
  key: string;
  room: string;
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
  /** Tanpa tautan bila pengguna tidak punya akses ke halaman tujuan. */
  to?: string;
  linkLabel: string;
  empty: string;
}) {
  return (
    <section className="card flex flex-col !p-4" aria-label={title}>
      <header className="flex items-center gap-2">
        <h2 className="text-[15px] font-bold">
          {title}
          {rows.length ? <span className="num ml-1.5 font-semibold text-ink-3">{rows.length}</span> : null}
        </h2>
        <span className="ml-auto text-ink-3">{icon}</span>
      </header>
      {rows.length ? (
        <ul className="mt-3 flex flex-col gap-2">
          {rows.slice(0, 3).map((r) => (
            <li key={r.key}>
              <Link
                to={r.to}
                className="flex items-center gap-3 rounded-[14px] bg-surface-2 px-3 py-2.5 text-ink no-underline hover:bg-carbon-wash"
              >
                <span className="plate plate-sm">{r.room}</span>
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
      {to ? (
        <Link
          to={to}
          className="mt-4 flex items-center gap-1 self-start text-[13px] font-semibold text-carbon no-underline hover:underline"
        >
          {linkLabel}
          {rows.length > 3 ? ` (+${rows.length - 3})` : ""} <ArrowRight size={14} aria-hidden />
        </Link>
      ) : rows.length > 3 ? (
        <span className="mt-4 text-[13px] text-ink-2">+{rows.length - 3} lainnya</span>
      ) : null}
    </section>
  );
}

function IconButton({
  to,
  label,
  children,
  dot,
}: {
  to: string;
  label: string;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="relative grid size-10 place-items-center rounded-full bg-paper text-ink shadow-[var(--shadow-tile)] hover:text-carbon"
    >
      {children}
      {dot ? (
        <span className="absolute top-2 right-2.5 size-2 rounded-full bg-late ring-2 ring-paper" />
      ) : null}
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
  const { can, has } = useAccess();
  const digital = has("smart_power") || has("smart_door");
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
      room: r.code,
      text: r.tenant?.name ?? `Kamar ${r.code}`,
      sub: r.invoice ? formatRupiah(r.invoice.outstanding) : undefined,
      to: r.pending_payment_id ? `/pembayaran?id=${r.pending_payment_id}` : "/pembayaran",
    })),
    late: byTone.late.map<TaskRow>((r) => ({
      key: r.code,
      room: r.code,
      text: r.tenant?.name ?? `Kamar ${r.code}`,
      sub: `Telat ${r.invoice?.days_overdue ?? 0} hari · ${formatRupiah(r.invoice?.outstanding ?? 0)}`,
      to: `/?kamar=${r.code}`,
    })),
    tickets: acts
      .filter((a) => a.kind === "ticket_new" || a.kind === "ticket_urgent")
      .map<TaskRow>((a) => ({ key: a.ref_id, room: a.room_code, text: a.text, to: actionLink(a) })),
    devices: acts
      .filter((a) => digital && (a.kind === "device_offline" || a.kind === "cutoff_soon"))
      .map<TaskRow>((a) => ({ key: a.kind + a.ref_id, room: a.room_code, text: a.text, to: actionLink(a) })),
    vacant: items
      .filter((r) => !r.tenant)
      .map<TaskRow>((r) => ({
        key: r.code,
        room: r.code,
        text: r.room_status === "maintenance" ? "Sedang diperbaiki" : "Siap huni",
        sub: `${r.type_name} · ${formatRupiah(r.monthly_price)}/bulan`,
        to: `/?kamar=${r.code}`,
      })),
  };

  const floors = board.data?.floor_plan ?? [];
  const shownFloors = floor === "all" ? floors : floors.filter((f) => f.floor === floor);

  return (
    <div className="flex flex-col gap-7">
      {/* Judul + tombol ikon */}
      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-[240px] flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="text-[13px] font-semibold whitespace-nowrap text-ink-2">
              Papan{s ? ` · ${monthName(s.month)}` : ""}
            </span>
            {USE_MOCK ? <span className="chip-note whitespace-nowrap">Contoh, data dummy</span> : null}
          </div>
          {s ? (
            <>
              <h1 className="font-display mt-2 text-[28px] leading-[1.2] sm:text-[32px]">
                <span className="num-u num">{s.paid_count}</span> dari{" "}
                <span className="num-u num">{s.occupied}</span> penghuni sudah lunas bulan ini.
              </h1>
              <p className="mt-1.5 text-[15px] text-ink-2">
                {s.outstanding > 0
                  ? `Sisa tagihan ${formatRupiah(s.outstanding)} di ${s.outstanding_rooms} kamar.`
                  : "Tidak ada sisa tagihan."}
              </p>
            </>
          ) : (
            <LoadingBlock lines={1} />
          )}
        </div>
        <div className="order-3 flex w-full flex-wrap items-center gap-2 sm:order-2 sm:w-auto">
          {can("invoices.manage") ? (
            <ButtonLink to="/tagihan/baru">
              <FilePlus2 size={16} aria-hidden /> Buat tagihan
            </ButtonLink>
          ) : null}
          {can("tenants.manage") ? (
            <ButtonLink to="/kontrak/baru" variant="primary">
              <FileSignature size={16} aria-hidden /> Buat kontrak
            </ButtonLink>
          ) : null}
        </div>
        <div className="order-2 flex items-center gap-2 self-start sm:order-3 sm:self-end">
          {user?.role === "owner" ? (
            <IconButton to="/pengaturan" label="Pengaturan">
              <Settings size={18} strokeWidth={1.8} aria-hidden />
            </IconButton>
          ) : null}
          <IconButton
            to={can("payments.verify") ? "/pembayaran" : "/tagihan"}
            label={acts.length ? `${acts.length} perlu tindakan` : "Tidak ada tindakan"}
            dot={acts.length > 0}
          >
            <Bell size={18} strokeWidth={1.8} aria-hidden />
          </IconButton>
        </div>
      </header>

      {digital && s?.power_notes.length ? (
        <p className="-mt-3 flex items-start gap-2 rounded-[14px] bg-late-soft px-4 py-3 text-[13px] font-medium text-late-ink">
          <Zap size={15} className="mt-0.5 flex-none" aria-hidden /> {s.power_notes.join(" · ")}
        </p>
      ) : null}

      {/* Baris kartu status */}
      {board.isPending ? (
        <LoadingBlock lines={2} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatusCard kind="paid" rooms={byTone.paid} occupied={occupied} detail="" />
          <StatusCard
            kind="pending"
            rooms={byTone.pending}
            occupied={occupied}
            detail={byTone.pending.length ? formatRupiah(sum(byTone.pending)) : "Tidak ada bukti baru"}
          />
          <StatusCard
            kind="due"
            rooms={byTone.due}
            occupied={occupied}
            detail={byTone.due.length ? formatRupiah(sum(byTone.due)) : "Tidak ada"}
          />
          <StatusCard
            kind="late"
            rooms={byTone.late}
            occupied={occupied}
            detail={byTone.late.length ? formatRupiah(sum(byTone.late)) : "Tidak ada yang telat"}
          />
        </div>
      )}

      {/* Baris kartu tugas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TaskCard
          title="Bukti transfer"
          icon={<ReceiptText size={18} aria-hidden />}
          rows={tasks.payments}
          to={can("payments.verify") ? "/pembayaran" : undefined}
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
          to={can("tickets.manage") ? "/kerusakan" : undefined}
          linkLabel="Buka papan kerusakan"
          empty="Tidak ada laporan baru."
        />
        {digital ? (
          <TaskCard
            title="Listrik & pintu"
            icon={<CircleAlert size={18} aria-hidden />}
            rows={tasks.devices}
            to={has("smart_power") ? "/listrik" : can("door.unlock") ? "/pintu" : undefined}
            linkLabel="Lihat perangkat"
            empty="Semua perangkat normal."
          />
        ) : (
          <TaskCard
            title="Kamar kosong"
            icon={<BedDouble size={18} aria-hidden />}
            rows={tasks.vacant}
            to={can("rooms.manage") ? "/kamar" : undefined}
            linkLabel="Lihat kamar"
            empty="Semua kamar terisi."
          />
        )}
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
                <button
                  key={f.floor}
                  type="button"
                  aria-pressed={floor === f.floor}
                  onClick={() => setFloor(f.floor)}
                >
                  Lantai {f.floor}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div
          className={
            selectedItem && today ? "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]" : "grid"
          }
        >
          <div className="card flex min-w-0 flex-col gap-4 !p-4 sm:!p-5">
            {board.isPending ? (
              <LoadingBlock lines={6} label="Memuat denah" />
            ) : (
              <FloorPlan
                floors={shownFloors}
                items={items}
                selected={selected}
                onSelect={(c) => select(c)}
                showPower={has("smart_power")}
              />
            )}
            <hr className="rule-dashed" />
            <FloorLegend showPower={has("smart_power")} />
          </div>

          <div ref={panelRef} className="scroll-mt-4 xl:sticky xl:top-6">
            {selectedItem && today ? (
              <RoomPanel
                key={selectedItem.code}
                item={selectedItem}
                today={today}
                property={
                  settings.data ? { name: settings.data.name, address: settings.data.address } : undefined
                }
                onClose={() => select(null)}
              />
            ) : (
              <p className="px-1 text-[13px] text-ink-2">
                {digital
                  ? "Pilih kamar di denah untuk melihat tagihan, listrik, dan pintu."
                  : "Pilih kamar di denah untuk melihat tagihan dan penghuninya."}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
