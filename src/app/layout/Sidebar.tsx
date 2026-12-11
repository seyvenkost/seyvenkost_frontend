import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as RD from "@radix-ui/react-dialog";
import { Building2, Check, ChevronsUpDown, LogOut, Menu, X } from "lucide-react";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { useAuth } from "@/features/auth/AuthProvider";
import { useAccess } from "@/features/auth/PropertyProvider";
import { deviceLabel, ROLE_LABEL } from "@/features/auth/permissions";
import { cx } from "@/lib/cx";
import { NAV_GROUPS, NAV_ITEMS, PORTFOLIO_PATH, SETTINGS_ITEM, type NavItem } from "./nav";

/** Menu tampil bila peran cocok, kost aktif punya perangkatnya, dan pengguna punya izinnya. */
export function useNavAllowed() {
  const { user } = useAuth();
  const { can, has } = useAccess();
  return (n: NavItem) =>
    (!n.roles || (!!user && n.roles.includes(user.role))) &&
    (!n.device || has(n.device)) &&
    (!n.perm || can(n.perm));
}

function useShellData() {
  const { user } = useAuth();
  const summary = useQuery({ queryKey: keys.summary(), queryFn: api.getSummary, refetchInterval: 30_000 });
  const allowed = useNavAllowed();
  const countOf = (n: NavItem) => (summary.data && n.count ? n.count(summary.data) : 0);
  return { user, allowed, countOf, summary: summary.data };
}

/** Tanda SiKost: denah 2x2 kamar, satu kamar berwarna. */
function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden className="flex-none">
      <rect x="1" y="1" width="24" height="24" rx="7" fill="#fff" />
      <rect x="5" y="5" width="7.5" height="7.5" rx="1.5" fill="var(--color-carbon)" />
      <rect x="13.5" y="5" width="7.5" height="7.5" rx="1.5" fill="var(--color-ink)" />
      <rect x="5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="var(--color-ink)" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="var(--color-ink)" />
    </svg>
  );
}

/**
 * Tanda SiKost + pemilih kost. Admin melihat semua kost dan "Semua kost";
 * staf hanya kost yang ditugaskan (tanpa daftar bila hanya satu).
 */
function PropertySwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const { isAdmin, properties, current, currentId, select } = useAccess();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const canSwitch = isAdmin || properties.length > 1;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (id: string) => {
    select(id);
    setOpen(false);
    navigate("/");
    onNavigate?.();
  };

  const label = (
    <span className="min-w-0 flex-1 text-left">
      <span className="block text-[11px] leading-tight font-semibold tracking-[0.06em] text-white/45 uppercase">
        SiKost
      </span>
      <span className="block truncate text-[15px] leading-snug font-bold text-white">
        {current?.name ?? " "}
      </span>
    </span>
  );

  if (!canSwitch) {
    return (
      <div className="side-well p-3">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 no-underline">
          <Mark />
          {label}
        </Link>
        <RoomBar />
      </div>
    );
  }

  return (
    <div ref={ref} className="side-well relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Pilih kost, sekarang ${current?.name ?? ""}`}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-t-2xl border-0 bg-transparent px-3 pt-3 pb-1 focus-visible:outline-2 focus-visible:outline-white"
      >
        <Mark />
        {label}
        <ChevronsUpDown size={16} className="flex-none text-white/50" aria-hidden />
      </button>
      <div className="px-3 pb-3">
        <RoomBar />
      </div>
      {open ? (
        <div className="absolute top-full right-0 left-0 z-40 mt-2 rounded-2xl bg-paper p-1.5 text-ink shadow-[0_12px_32px_-8px_rgba(21,33,59,0.25),0_0_0_1px_rgba(21,33,59,0.06)]">
          {isAdmin ? (
            <>
              <Link
                to={PORTFOLIO_PATH}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-ink no-underline hover:bg-wall"
              >
                <Building2 size={16} className="text-ink-2" aria-hidden />
                Semua kost
              </Link>
              <div className="mx-2 my-1 border-t border-rule" />
            </>
          ) : null}
          <div role="listbox" aria-label="Daftar kost">
            {properties.map((p) => (
              <button
                key={p.id}
                type="button"
                role="option"
                aria-selected={p.id === currentId}
                onClick={() => choose(p.id)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 py-2 text-left hover:bg-wall"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-ink">{p.name}</span>
                  <span className="block truncate text-[11.5px] text-ink-2">
                    {deviceLabel(p.devices)} · {p.total_rooms} kamar
                  </span>
                </span>
                {p.id === currentId ? (
                  <Check size={16} className="flex-none text-carbon" aria-hidden />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Bilah kamar terisi bulan ini: ruas hijau = lunas. Ringkas, tanpa angka besar. */
function RoomBar() {
  const { summary } = useShellData();
  if (!summary || !summary.occupied) return <div className="mt-2.5 h-[22px]" />;
  const n = Math.min(summary.occupied, 30);
  const paid = Math.round((summary.paid_count / summary.occupied) * n);
  return (
    <div
      className="mt-2.5"
      aria-label={`${summary.paid_count} dari ${summary.occupied} kamar terisi sudah lunas`}
    >
      <div className="room-bar" aria-hidden>
        {Array.from({ length: n }, (_, i) => (
          <i key={i} className={i < paid ? "is-paid" : undefined} />
        ))}
      </div>
      <p className="mt-1.5 flex justify-between text-[11.5px] text-white/50">
        <span>
          <b className="num font-semibold text-white">{summary.paid_count}</b>/{summary.occupied} lunas
        </span>
        <span>{summary.total_rooms - summary.occupied} kosong</span>
      </p>
    </div>
  );
}

function NavRow({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { countOf } = useShellData();
  const count = countOf(item);
  const Icon = item.icon;
  return (
    <NavLink to={item.to} end={item.to === "/"} onClick={onNavigate} className="side-link group">
      <Icon size={19} strokeWidth={1.8} aria-hidden className="side-icon" />
      <span className="flex-1 truncate">{item.label}</span>
      {count ? (
        <span
          className={cx("side-count num", item.countTone === "urgent" && "side-count-urgent")}
          aria-label={`${count} perlu tindakan`}
        >
          {count}
        </span>
      ) : null}
    </NavLink>
  );
}

function AccountRow() {
  const { user } = useShellData();
  const { logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <div className="side-well flex items-center gap-2.5 p-2.5">
      <span className="grid size-9 flex-none place-items-center rounded-xl bg-carbon text-[14px] font-bold text-white">
        {user.name.trim()[0]?.toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] leading-tight font-bold text-white">{user.name}</span>
        <span className="block truncate text-[12px] leading-tight text-white/50">
          {ROLE_LABEL[user.role]}
        </span>
      </span>
      <button
        type="button"
        title="Keluar"
        aria-label="Keluar"
        className="grid size-8 flex-none cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-white/55 hover:bg-white/10 hover:text-white"
        onClick={() => {
          logout();
          navigate("/login", { replace: true });
        }}
      >
        <LogOut size={16} strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}

function NavBody({ onNavigate, switcher = true }: { onNavigate?: () => void; switcher?: boolean }) {
  const { allowed } = useShellData();
  const groups = NAV_GROUPS.map((g) => {
    const items = g.items.filter(allowed);
    // Kost administrasi: grup perangkat tinggal berisi Kerusakan, jadi namanya ikut berubah.
    const label = g.label === "Perangkat" && !items.some((i) => i.device) ? "Perawatan" : g.label;
    return { ...g, label, items };
  }).filter((g) => g.items.length);
  return (
    <>
      {switcher ? <PropertySwitcher onNavigate={onNavigate} /> : null}
      <div className="side-scroll -mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1 py-1">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="side-group">{g.label}</div>
            <div className="flex flex-col gap-0.5">
              {g.items.map((n) => (
                <NavRow key={n.to} item={n} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {allowed(SETTINGS_ITEM) ? <NavRow item={SETTINGS_ITEM} onNavigate={onNavigate} /> : null}
        <AccountRow />
      </div>
    </>
  );
}

/**
 * Panel navy yang terkunci di kiri (position: fixed): konten halaman digulir, menu tidak.
 * Bila menu lebih tinggi dari layar, hanya daftar menunya yang digulir; pemilih kost dan akun tetap.
 */
export function Sidebar() {
  return (
    <nav
      aria-label="Menu utama"
      className="side fixed inset-y-3 left-3 z-30 hidden w-[244px] flex-col gap-5 rounded-[22px] p-3 shadow-[0_24px_48px_-24px_rgba(21,33,59,0.55)] lg:flex"
    >
      <NavBody />
    </nav>
  );
}

/** Tablet & HP: bilah atas + laci menu (docs/10: tablet memakai navigasi atas). */
export function TopBar() {
  const [open, setOpen] = useState(false);
  const { allowed, countOf } = useShellData();
  const { current } = useAccess();
  const total = NAV_ITEMS.filter(allowed).reduce((a, n) => a + countOf(n), 0);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-rule bg-wall/85 px-3 py-2.5 backdrop-blur-md lg:hidden">
      <RD.Root open={open} onOpenChange={setOpen}>
        <RD.Trigger
          className="relative grid size-9 flex-none place-items-center rounded-xl bg-ink text-white"
          aria-label={total ? `Buka menu, ${total} perlu tindakan` : "Buka menu"}
        >
          <Menu size={18} strokeWidth={1.75} aria-hidden />
          {total ? (
            <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-late ring-2 ring-wall" />
          ) : null}
        </RD.Trigger>
        <RD.Portal>
          <RD.Overlay className="fixed inset-0 z-40 bg-[rgba(21,33,59,0.28)] data-[state=open]:animate-[fade-in_160ms_ease-out]" />
          <RD.Content
            aria-describedby={undefined}
            className="side fixed inset-y-0 left-0 z-50 flex w-[284px] max-w-[85vw] flex-col p-3 shadow-[0_24px_60px_-20px_rgba(21,33,59,0.5)] data-[state=open]:animate-[drawer-in_200ms_ease-out]"
          >
            <RD.Title className="sr-only">Menu</RD.Title>
            <nav aria-label="Menu utama" className="flex min-h-0 flex-1 flex-col gap-5">
              <div className="flex items-start gap-1.5">
                <div className="min-w-0 flex-1">
                  <PropertySwitcher onNavigate={close} />
                </div>
                <RD.Close
                  className="side-well grid size-10 flex-none place-items-center rounded-xl text-white/70 hover:text-white"
                  aria-label="Tutup menu"
                >
                  <X size={18} aria-hidden />
                </RD.Close>
              </div>
              <NavBody onNavigate={close} switcher={false} />
            </nav>
          </RD.Content>
        </RD.Portal>
      </RD.Root>
      <Link to="/" className="truncate text-[15px] font-bold no-underline">
        {current?.name ?? "SiKost"}
      </Link>
    </header>
  );
}
