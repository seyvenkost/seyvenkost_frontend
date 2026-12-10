import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as RD from "@radix-ui/react-dialog";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import type { BoardItem, FloorPlanFloor } from "@/api/types";
import { useAuth } from "@/features/auth/AuthProvider";
import { roomTone } from "@/lib/status";
import { cx } from "@/lib/cx";
import { NAV_ITEMS, SETTINGS_ITEM, type NavItem } from "./nav";

function useShellData() {
  const { user } = useAuth();
  const summary = useQuery({ queryKey: keys.summary(), queryFn: api.getSummary, refetchInterval: 30_000 });
  const settings = useQuery({ queryKey: keys.settings(), queryFn: api.getSettings, staleTime: 60_000 });
  const allowed = (n: NavItem) => !n.roles || (!!user && n.roles.includes(user.role));
  const countOf = (n: NavItem) => (summary.data && n.count ? n.count(summary.data) : 0);
  return { user, summary: summary.data, settings: settings.data, allowed, countOf };
}

/**
 * Denah mini: kamar yang sama dengan Papan, diperkecil. Status kost terbaca dari halaman
 * mana pun tanpa ikon atau angka tambahan; klik untuk kembali ke Papan.
 */
function MiniPlan({ onNavigate }: { onNavigate?: () => void }) {
  const { summary } = useShellData();
  const board = useQuery({ queryKey: keys.board(), queryFn: api.getBoard, refetchInterval: 30_000 });
  if (!board.data) return <div className="h-[118px]" />;
  const byCode = new Map(board.data.data.map((i) => [i.code, i]));
  const label = summary
    ? `Denah: ${summary.paid_count} dari ${summary.occupied} penghuni lunas. Buka Papan.`
    : "Buka Papan";

  const cell = (code: string) => {
    const item: BoardItem | undefined = byCode.get(code);
    return <span key={code} className={cx("minimap-cell", item ? `tone-${roomTone(item)}` : "tone-maint")} />;
  };
  const floor = (f: FloorPlanFloor) => (
    <div key={f.floor} className="flex items-stretch gap-1.5">
      <span className="w-2.5 pt-px text-[10px] leading-none font-bold text-ink-3">{f.floor}</span>
      <div className="minimap-plan">
        {f.top.map(cell)}
        <span className="minimap-corridor" />
        {f.bottom.map(cell)}
        {f.utility ? <span className="minimap-cell minimap-utility" /> : null}
      </div>
    </div>
  );

  return (
    <Link to="/" onClick={onNavigate} aria-label={label} className="minimap group block rounded-xl px-2 py-2.5">
      <div className="flex flex-col gap-1.5" aria-hidden>
        {[...board.data.floor_plan].reverse().map(floor)}
      </div>
      {summary ? (
        <p className="mt-2 pl-4 text-xs text-ink-2 group-hover:text-ink" aria-hidden>
          <span className="font-semibold text-ink">{summary.paid_count}</span> dari {summary.occupied} lunas
          {summary.outstanding_rooms ? (
            <>
              {" · "}
              <span className="font-semibold text-late-ink">{summary.outstanding_rooms}</span> belum
            </>
          ) : null}
        </p>
      ) : null}
    </Link>
  );
}

function NavRow({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { countOf } = useShellData();
  const count = countOf(item);
  return (
    <NavLink to={item.to} end={item.to === "/"} onClick={onNavigate} className="nav-row">
      {({ isActive }) => (
        <>
          <span>{item.label}</span>
          {count ? (
            <span
              className="num font-bold"
              style={{ color: isActive ? "#fff" : item.countColor }}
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

function NavBody({ onNavigate }: { onNavigate?: () => void }) {
  const { user, settings, allowed } = useShellData();
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <div className="px-2.5">
        <div className="font-display text-[19px] leading-tight">{settings?.name ?? "SiKost"}</div>
        <div className="mt-1 text-xs leading-snug text-ink-2">{settings?.address ?? " "}</div>
      </div>

      <MiniPlan onNavigate={onNavigate} />

      <div className="flex flex-col gap-[3px]">
        {NAV_ITEMS.filter(allowed).map((n) => (
          <NavRow key={n.to} item={n} onNavigate={onNavigate} />
        ))}
      </div>

      <div className="flex-1" />

      <div className="flex flex-col gap-[3px]">
        {allowed(SETTINGS_ITEM) ? <NavRow item={SETTINGS_ITEM} onNavigate={onNavigate} /> : null}
        {user ? (
          <div className="mt-2 flex items-end justify-between gap-2 border-t border-rule px-2.5 pt-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{user.name}</div>
              <div className="text-xs text-ink-2">{user.role === "owner" ? "Pemilik" : "Staf"}</div>
            </div>
            <button
              type="button"
              className="text-[13px] font-semibold text-ink-2 underline-offset-2 hover:text-late-ink hover:underline"
              onClick={() => {
                logout();
                navigate("/login", { replace: true });
              }}
            >
              Keluar
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

/** Sidebar 216px di atas --wall (docs/10 A Kerangka), menempel saat konten digulir. */
export function Sidebar() {
  return (
    <nav
      aria-label="Menu utama"
      className="sticky top-0 hidden h-screen w-[216px] flex-none flex-col gap-4 overflow-y-auto px-3.5 pt-[22px] pb-4 lg:flex"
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
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-wall px-4 py-3 lg:hidden">
      <Link to="/" className="font-display truncate text-[17px]">
        {settings?.name ?? "SiKost"}
      </Link>
      <RD.Root open={open} onOpenChange={setOpen}>
        <RD.Trigger className="btn btn-sm flex-none bg-paper" aria-label={total ? `Menu, ${total} perlu tindakan` : "Menu"}>
          Menu
          {total ? <span className="num font-bold text-late-ink">{total}</span> : null}
        </RD.Trigger>
        <RD.Portal>
          <RD.Overlay className="fixed inset-0 z-40 bg-[rgba(3,7,98,0.28)] data-[state=open]:animate-[fade-in_160ms_ease-out]" />
          <RD.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 right-0 z-50 flex w-[260px] max-w-[85vw] flex-col gap-4 overflow-y-auto bg-wall px-3.5 pt-12 pb-4 data-[state=open]:animate-[drawer-in_200ms_ease-out]"
          >
            <RD.Title className="sr-only">Menu</RD.Title>
            <RD.Close className="absolute top-4 right-3.5 text-[13px] font-semibold text-ink-2 hover:text-ink">
              Tutup
            </RD.Close>
            <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-4">
              <NavBody onNavigate={() => setOpen(false)} />
            </nav>
          </RD.Content>
        </RD.Portal>
      </RD.Root>
    </header>
  );
}
