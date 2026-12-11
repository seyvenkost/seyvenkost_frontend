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
  return { user, allowed, countOf };
}

/** Tanda SiKost: denah 2x2 kamar, satu kamar berwarna. */
function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden className="flex-none">
      <rect x="1" y="1" width="24" height="24" rx="7" fill="var(--color-ink)" />
      <rect x="5" y="5" width="7.5" height="7.5" rx="1.5" fill="var(--color-carbon)" />
      <rect x="13.5" y="5" width="7.5" height="7.5" rx="1.5" fill="#fff" fillOpacity="0.92" />
      <rect x="5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#fff" fillOpacity="0.92" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#fff" fillOpacity="0.92" />
    </svg>
  );
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 px-2 no-underline">
      <Mark />
      <span className="text-[19px] font-bold tracking-[-0.035em] text-ink">SiKost</span>
    </Link>
  );
}

/**
 * Kartu kost aktif. Admin bisa berpindah ke semua kost dan "Semua kost";
 * staf hanya kost yang ditugaskan (kartu diam bila hanya satu).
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

  const body = (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate text-[14px] leading-tight font-bold text-ink">
        {current?.name ?? " "}
      </span>
      <span className="mt-0.5 block truncate text-[12px] leading-tight text-ink-2">
        {current ? deviceLabel(current.devices) : " "}
      </span>
    </span>
  );

  if (!canSwitch) {
    return <div className="side-card flex items-center gap-3 px-3.5 py-3">{body}</div>;
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Pilih kost, sekarang ${current?.name ?? ""}`}
        onClick={() => setOpen((v) => !v)}
        className="side-card flex w-full cursor-pointer items-center gap-3 border-0 px-3.5 py-3"
      >
        {body}
        <ChevronsUpDown size={16} className="flex-none text-ink-3" aria-hidden />
      </button>
      {open ? (
        <div className="absolute top-full right-0 left-0 z-40 mt-2 rounded-2xl bg-paper p-1.5 shadow-[0_16px_40px_-12px_rgba(21,33,59,0.28),0_0_0_1px_rgba(21,33,59,0.06)]">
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

function NavRow({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { countOf } = useShellData();
  const count = countOf(item);
  const Icon = item.icon;
  return (
    <NavLink to={item.to} end={item.to === "/"} onClick={onNavigate} className="side-link">
      <Icon size={18} strokeWidth={1.8} aria-hidden className="side-icon" />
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
    <div className="flex items-center gap-2.5 px-2 py-1">
      <span className="grid size-8 flex-none place-items-center rounded-full bg-ink text-[13px] font-bold text-white">
        {user.name.trim()[0]?.toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] leading-tight font-semibold text-ink">{user.name}</span>
        <span className="block truncate text-[12px] leading-tight text-ink-3">{ROLE_LABEL[user.role]}</span>
      </span>
      <button
        type="button"
        title="Keluar"
        aria-label="Keluar"
        className="grid size-8 flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink-3 hover:bg-paper hover:text-late-ink"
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

function NavBody({ onNavigate }: { onNavigate?: () => void }) {
  const { allowed } = useShellData();
  const groups = NAV_GROUPS.map((g, i) => {
    const items = g.items.filter(allowed);
    // Kost administrasi: grup perangkat tinggal berisi Kerusakan, jadi namanya ikut berubah.
    const label = g.label === "Perangkat" && !items.some((it) => it.device) ? "Perawatan" : g.label;
    // Grup pertama (Papan, Tagihan, Pembayaran) tanpa judul: itu pekerjaan harian.
    return { ...g, label: i === 0 ? null : label, items };
  }).filter((g) => g.items.length);
  return (
    <>
      <div className="side-scroll -mx-2 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-2 py-1">
        {groups.map((g) => (
          <div key={g.label ?? "utama"}>
            {g.label ? <div className="side-group">{g.label}</div> : null}
            <div className="flex flex-col gap-0.5">
              {g.items.map((n) => (
                <NavRow key={n.to} item={n} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 border-t border-rule pt-3">
        {allowed(SETTINGS_ITEM) ? <NavRow item={SETTINGS_ITEM} onNavigate={onNavigate} /> : null}
        <AccountRow />
      </div>
    </>
  );
}

/**
 * Sidebar krem yang terkunci di kiri (position: fixed): konten digulir, menu tidak.
 * Bila menu lebih tinggi dari layar, hanya daftar menunya yang digulir.
 */
export function Sidebar() {
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-y-0 left-0 z-30 hidden w-[256px] flex-col gap-5 border-r border-rule bg-wall px-4 pt-6 pb-4 lg:flex"
    >
      <Brand />
      <PropertySwitcher />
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
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-rule bg-wall/90 px-3 py-2.5 backdrop-blur-md lg:hidden">
      <RD.Root open={open} onOpenChange={setOpen}>
        <RD.Trigger
          className="relative grid size-9 flex-none place-items-center rounded-full bg-paper text-ink shadow-[var(--shadow-tile)]"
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
            className="fixed inset-y-0 left-0 z-50 flex w-[288px] max-w-[85vw] flex-col bg-wall px-4 pt-5 pb-4 shadow-[0_24px_60px_-20px_rgba(21,33,59,0.4)] data-[state=open]:animate-[drawer-in_200ms_ease-out]"
          >
            <RD.Title className="sr-only">Menu</RD.Title>
            <nav aria-label="Menu utama" className="flex min-h-0 flex-1 flex-col gap-5">
              <div className="flex items-center justify-between">
                <Brand onNavigate={close} />
                <RD.Close
                  className="grid size-9 place-items-center rounded-full text-ink-2 hover:bg-paper"
                  aria-label="Tutup menu"
                >
                  <X size={18} aria-hidden />
                </RD.Close>
              </div>
              <PropertySwitcher onNavigate={close} />
              <NavBody onNavigate={close} />
            </nav>
          </RD.Content>
        </RD.Portal>
      </RD.Root>
      <Link to="/" className="flex min-w-0 items-center gap-2 no-underline">
        <Mark size={22} />
        <span className="truncate text-[15px] font-bold">{current?.name ?? "SiKost"}</span>
      </Link>
    </header>
  );
}
