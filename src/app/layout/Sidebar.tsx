import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as RD from "@radix-ui/react-dialog";
import { ChevronsUpDown, LogOut, Menu, X } from "lucide-react";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { useAuth } from "@/features/auth/AuthProvider";
import { cx } from "@/lib/cx";
import { NAV_GROUPS, SETTINGS_ITEM, type CountTone, type NavItem } from "./nav";

const COUNT_CLASS: Record<CountTone, string> = {
  late: "bg-late-soft text-late-ink",
  pending: "bg-pending-soft text-pending-ink",
  muted: "bg-maint-soft text-maint-ink",
};

function useNavData() {
  const { user } = useAuth();
  const summary = useQuery({ queryKey: keys.summary(), queryFn: api.getSummary, refetchInterval: 30_000 });
  const settings = useQuery({ queryKey: keys.settings(), queryFn: api.getSettings, staleTime: 60_000 });
  const allowed = (n: NavItem) => !n.roles || (!!user && n.roles.includes(user.role));
  const countOf = (n: NavItem) => (summary.data && n.count ? n.count(summary.data) : 0);
  return { user, summary: summary.data, name: settings.data?.name ?? "SiKost", allowed, countOf };
}

/** Logo kecil: denah 2×2 dengan satu kamar lunas (sama dengan favicon). */
function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 32 32" className="flex-none">
      <rect width="32" height="32" rx="9" fill="var(--color-carbon)" />
      <rect x="7" y="7" width="18" height="18" rx="3" fill="#fff" />
      <path d="M7 16h18M16 7v18" stroke="var(--color-plan-wall)" strokeWidth="2" />
      <rect x="17" y="17" width="8" height="8" fill="var(--color-paid-soft)" />
    </svg>
  );
}

function Brand() {
  const { name, summary } = useNavData();
  return (
    <div className="flex items-center gap-2.5 px-2">
      <BrandMark />
      <div className="min-w-0">
        <div className="truncate text-[15px] leading-tight font-extrabold">{name}</div>
        <div className="text-xs text-ink-2">
          {summary ? `${summary.occupied}/${summary.total_rooms} kamar terisi` : " "}
        </div>
      </div>
    </div>
  );
}

function NavItemLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { countOf } = useNavData();
  const count = countOf(item);
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cx(
          "group relative flex items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-[8px] text-[14.5px] no-underline transition-colors",
          isActive
            ? "bg-paper font-semibold text-carbon shadow-[0_1px_2px_rgba(31,42,40,0.06),0_0_0_1px_rgba(31,42,40,0.04)]"
            : "font-medium text-ink hover:bg-white/60",
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            strokeWidth={1.75}
            aria-hidden
            className={cx("flex-none", isActive ? "text-carbon" : "text-ink-2 group-hover:text-ink")}
          />
          <span className="flex-1 truncate">{item.label}</span>
          {count ? (
            <span
              className={cx(
                "num min-w-[22px] rounded-full px-1.5 py-px text-center text-[12px] leading-[18px] font-bold",
                COUNT_CLASS[item.countTone ?? "muted"],
              )}
              aria-label={`${count} perlu tindakan`}
            >
              {count}
            </span>
          ) : null}
        </>
      )}
    </NavLink>
  );
}

/** Menu pengguna "Lavinia ▾" (docs/10 A Kerangka): akun + keluar. */
function UserMenu() {
  const { user } = useNavData();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const initial = user.name.trim()[0]?.toUpperCase() ?? "?";

  return (
    <div ref={ref} className="relative">
      {open ? (
        <div
          role="menu"
          aria-label="Menu akun"
          className="absolute right-0 bottom-[calc(100%+6px)] left-0 z-20 rounded-[14px] border border-rule bg-paper p-1.5 shadow-[0_12px_32px_-12px_rgba(31,42,40,0.3)]"
        >
          <div className="px-2.5 pt-1.5 pb-2 text-xs text-ink-2">{user.email}</div>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-late-ink hover:bg-late-soft"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            <LogOut size={16} strokeWidth={1.75} aria-hidden /> Keluar
          </button>
        </div>
      ) : null}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          "flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-2 text-left transition-colors",
          open ? "bg-paper" : "hover:bg-white/60",
        )}
      >
        <span className="grid size-8 flex-none place-items-center rounded-full bg-carbon-wash text-[13px] font-bold text-carbon">
          {initial}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{user.name}</span>
          <span className="block text-xs text-ink-2">{user.role === "owner" ? "Pemilik" : "Staf"}</span>
        </span>
        <ChevronsUpDown size={16} aria-hidden className="flex-none text-ink-3" />
      </button>
    </div>
  );
}

/** Isi navigasi, dipakai sidebar (desktop) dan laci (tablet/HP). */
function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const { allowed } = useNavData();
  const groups = NAV_GROUPS.map((g) => g.filter(allowed)).filter((g) => g.length);
  return (
    <>
      <div className="flex flex-col">
        {groups.map((g, i) => (
          <div key={i} className={cx("flex flex-col gap-[2px]", i > 0 && "mt-2.5 border-t border-rule/70 pt-2.5")}>
            {g.map((n) => (
              <NavItemLink key={n.to} item={n} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </div>
      <div className="flex-1" />
      <div className="flex flex-col gap-[2px] border-t border-rule pt-2.5">
        {allowed(SETTINGS_ITEM) ? <NavItemLink item={SETTINGS_ITEM} onNavigate={onNavigate} /> : null}
        <UserMenu />
      </div>
    </>
  );
}

/** Sidebar 216px di atas --wall (docs/10 A Kerangka), menempel saat konten digulir. */
export function Sidebar() {
  return (
    <nav
      aria-label="Menu utama"
      className="sticky top-0 hidden h-screen w-[216px] flex-none flex-col gap-5 overflow-y-auto px-3 pt-5 pb-3 lg:flex"
    >
      <Brand />
      <NavContent />
    </nav>
  );
}

/** Tablet & HP: bilah atas + laci menu (docs/10: tablet memakai navigasi atas). */
export function TopBar() {
  const [open, setOpen] = useState(false);
  const { allowed, countOf, name } = useNavData();
  const total = NAV_GROUPS.flat()
    .filter(allowed)
    .reduce((a, n) => a + countOf(n), 0);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-rule/70 bg-wall px-3 py-2.5 lg:hidden">
      <RD.Root open={open} onOpenChange={setOpen}>
        <RD.Trigger asChild>
          <button
            type="button"
            className="relative grid size-10 place-items-center rounded-[var(--radius-control)] bg-paper shadow-[0_1px_2px_rgba(31,42,40,0.06)]"
            aria-label={total ? `Buka menu, ${total} perlu tindakan` : "Buka menu"}
          >
            <Menu size={20} aria-hidden />
            {total ? <span className="absolute top-2 right-2 size-2 rounded-full bg-late ring-2 ring-paper" /> : null}
          </button>
        </RD.Trigger>
        <RD.Portal>
          <RD.Overlay className="fixed inset-0 z-40 bg-[rgba(31,42,40,0.32)] data-[state=open]:animate-[fade-in_160ms_ease-out]" />
          <RD.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[85vw] flex-col gap-5 overflow-y-auto bg-wall px-3 pt-4 pb-3 shadow-[0_24px_60px_-20px_rgba(31,42,40,0.5)] data-[state=open]:animate-[drawer-in_200ms_ease-out]"
          >
            <div className="flex items-center justify-between">
              <RD.Title asChild>
                <div>
                  <Brand />
                </div>
              </RD.Title>
              <RD.Close className="btn btn-text text-ink-2" aria-label="Tutup menu">
                <X size={20} aria-hidden />
              </RD.Close>
            </div>
            <nav aria-label="Menu utama" className="flex flex-1 flex-col">
              <NavContent onNavigate={() => setOpen(false)} />
            </nav>
          </RD.Content>
        </RD.Portal>
      </RD.Root>
      <BrandMark size={28} />
      <span className="truncate font-extrabold">{name}</span>
    </header>
  );
}
