import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as RD from "@radix-ui/react-dialog";
import { LogOut, Menu, X } from "lucide-react";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { useAuth } from "@/features/auth/AuthProvider";
import { cx } from "@/lib/cx";
import { NAV_GROUPS, NAV_ITEMS, SETTINGS_ITEM, type NavItem } from "./nav";

function useShellData() {
  const { user } = useAuth();
  const summary = useQuery({ queryKey: keys.summary(), queryFn: api.getSummary, refetchInterval: 30_000 });
  const settings = useQuery({ queryKey: keys.settings(), queryFn: api.getSettings, staleTime: 60_000 });
  const allowed = (n: NavItem) => !n.roles || (!!user && n.roles.includes(user.role));
  const countOf = (n: NavItem) => (summary.data && n.count ? n.count(summary.data) : 0);
  return { user, summary: summary.data, settings: settings.data, allowed, countOf };
}

/** Tanda SiKost: denah 2x2 kamar, satu kamar berwarna. */
function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden className="flex-none">
      <rect x="1" y="1" width="24" height="24" rx="6" fill="var(--color-ink)" />
      <rect x="5" y="5" width="7.5" height="7.5" rx="1.5" fill="var(--color-carbon)" />
      <rect x="13.5" y="5" width="7.5" height="7.5" rx="1.5" fill="#fff" fillOpacity="0.9" />
      <rect x="5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#fff" fillOpacity="0.9" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="#fff" fillOpacity="0.9" />
    </svg>
  );
}

/** Tanda SiKost + nama kost yang sedang dikelola. */
function PropertyHeader() {
  const { settings } = useShellData();
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg px-2 py-1 no-underline">
      <Mark />
      <span className="min-w-0">
        <span className="block text-[18px] leading-tight font-bold tracking-[-0.03em] text-ink">SiKost</span>
        <span className="block truncate text-[12px] leading-tight text-ink-2">{settings?.name ?? " "}</span>
      </span>
    </Link>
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
    <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
      <span className="grid size-9 flex-none place-items-center rounded-full bg-ink text-[14px] font-bold text-white">
        {user.name.trim()[0]?.toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] leading-tight font-bold">{user.name}</span>
        <span className="block truncate text-[12px] leading-tight text-ink-2">
          {user.role === "owner" ? "Pemilik" : "Staf"}
        </span>
      </span>
      <button
        type="button"
        title="Keluar"
        aria-label="Keluar"
        className="grid size-8 flex-none place-items-center rounded-lg text-ink-2 hover:bg-wall hover:text-late-ink"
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
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter(allowed) })).filter((g) => g.items.length);
  return (
    <>
      <PropertyHeader />
      <div className="flex flex-col gap-5">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="mb-1.5 px-3 text-[12px] font-medium text-ink-3">{g.label}</div>
            <div className="flex flex-col gap-px">
              {g.items.map((n) => (
                <NavRow key={n.to} item={n} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex-1" />
      <div className="flex flex-col gap-2 border-t border-rule pt-3">
        {allowed(SETTINGS_ITEM) ? <NavRow item={SETTINGS_ITEM} onNavigate={onNavigate} /> : null}
        <AccountRow />
      </div>
    </>
  );
}

/** Sidebar putih dengan garis kanan, menempel saat konten digulir. */
export function Sidebar() {
  return (
    <nav
      aria-label="Menu utama"
      className="sticky top-0 hidden h-screen w-[232px] flex-none flex-col gap-7 overflow-y-auto border-r border-rule bg-paper px-3 pt-5 pb-4 lg:flex"
    >
      <NavBody />
    </nav>
  );
}

/** Tablet & HP: bilah atas + laci menu (docs/10: tablet memakai navigasi atas). */
export function TopBar() {
  const [open, setOpen] = useState(false);
  const { settings, allowed, countOf } = useShellData();
  const total = NAV_ITEMS.filter(allowed).reduce((a, n) => a + countOf(n), 0);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-rule bg-paper px-3 py-2.5 lg:hidden">
      <RD.Root open={open} onOpenChange={setOpen}>
        <RD.Trigger
          className="relative grid size-9 flex-none place-items-center rounded-full bg-wall text-ink"
          aria-label={total ? `Buka menu, ${total} perlu tindakan` : "Buka menu"}
        >
          <Menu size={18} strokeWidth={1.75} aria-hidden />
          {total ? <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-late ring-2 ring-paper" /> : null}
        </RD.Trigger>
        <RD.Portal>
          <RD.Overlay className="fixed inset-0 z-40 bg-[rgba(21,33,59,0.28)] data-[state=open]:animate-[fade-in_160ms_ease-out]" />
          <RD.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[85vw] flex-col gap-6 overflow-y-auto bg-paper px-3 pt-5 pb-4 shadow-[0_24px_60px_-20px_rgba(21,33,59,0.4)] data-[state=open]:animate-[drawer-in_200ms_ease-out]"
          >
            <RD.Title className="sr-only">Menu</RD.Title>
            <RD.Close
              className="absolute top-4 right-3 grid size-8 place-items-center rounded-lg text-ink-2 hover:bg-wall"
              aria-label="Tutup menu"
            >
              <X size={18} aria-hidden />
            </RD.Close>
            <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-6 [&>a:first-child]:mr-9">
              <NavBody onNavigate={() => setOpen(false)} />
            </nav>
          </RD.Content>
        </RD.Portal>
      </RD.Root>
      <Link to="/" className="truncate text-[15px] font-bold no-underline">
        {settings?.name ?? "SiKost"}
      </Link>
    </header>
  );
}
