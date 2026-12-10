import { useQuery } from "@tanstack/react-query";
import { NavLink, useNavigate } from "react-router";
import { LogOut } from "lucide-react";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { useAuth } from "@/features/auth/AuthProvider";
import { cx } from "@/lib/cx";
import { NAV_ITEMS, SETTINGS_ITEM, type NavItem } from "./nav";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    "flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-[9px] font-medium whitespace-nowrap no-underline",
    isActive
      ? "bg-paper font-semibold text-carbon shadow-[0_1px_2px_rgba(31,42,40,0.06)]"
      : "text-ink hover:bg-white/60",
  );

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const summary = useQuery({ queryKey: keys.summary(), queryFn: api.getSummary, refetchInterval: 30_000 });
  const settings = useQuery({ queryKey: keys.settings(), queryFn: api.getSettings, staleTime: 60_000 });
  const allowed = (n: NavItem) => !n.roles || (user && n.roles.includes(user.role));

  function renderItem(n: NavItem) {
    const count = summary.data && n.count ? n.count(summary.data) : 0;
    return (
      <NavLink key={n.to} to={n.to} end={n.to === "/"} className={linkClass}>
        <span>{n.label}</span>
        {count ? (
          <span className="font-bold" style={{ color: n.countColor }} aria-label={`${count} perlu tindakan`}>
            {count}
          </span>
        ) : null}
      </NavLink>
    );
  }

  return (
    <nav
      aria-label="Menu utama"
      className="flex flex-none gap-[3px] overflow-x-auto p-2.5 min-[861px]:w-[216px] min-[861px]:flex-col min-[861px]:overflow-visible min-[861px]:px-3.5 min-[861px]:py-[22px]"
    >
      <div className="hidden px-2.5 pb-5 min-[861px]:block">
        <div className="text-base font-extrabold">{settings.data?.name ?? "SiKost"}</div>
        <div className="text-xs text-ink-2">{summary.data ? `${summary.data.total_rooms} kamar` : " "}</div>
      </div>
      {NAV_ITEMS.filter(allowed).map(renderItem)}
      <div className="hidden flex-1 min-[861px]:block" />
      {allowed(SETTINGS_ITEM) ? renderItem(SETTINGS_ITEM) : null}
      <div className="flex items-center justify-between gap-2 px-3 py-2 min-[861px]:mt-1 min-[861px]:border-t min-[861px]:border-rule min-[861px]:pt-3">
        <div className="hidden min-w-0 min-[861px]:block">
          <div className="truncate font-semibold">{user?.name}</div>
          <div className="text-xs text-ink-2">{user?.role === "owner" ? "Pemilik" : "Staf"}</div>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          <LogOut size={15} aria-hidden />
          Keluar
        </button>
      </div>
    </nav>
  );
}
