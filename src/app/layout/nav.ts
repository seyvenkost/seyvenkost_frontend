import {
  BadgeCheck,
  BedDouble,
  ChartColumn,
  KeyRound,
  LayoutGrid,
  Receipt,
  Settings,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { DashboardSummary, Role } from "@/api/types";

export type CountTone = "late" | "pending" | "muted";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
  /** Angka hal yang perlu tindakan (docs/10 A Kerangka). */
  count?: (s: DashboardSummary) => number;
  countTone?: CountTone;
}

/**
 * Urutan menu sesuai docs/10-SCREENS.md bagian A, dikelompokkan supaya mudah dipindai:
 * uang masuk · orang & kamar · perangkat & perawatan · laporan. Pengaturan terpisah di bawah.
 * Ikon monokrom (docs/09 §5), tidak berwarna.
 */
export const NAV_GROUPS: NavItem[][] = [
  [
    { to: "/", label: "Papan", icon: LayoutGrid },
    { to: "/tagihan", label: "Tagihan", icon: Receipt, count: (s) => s.late_invoices, countTone: "late" },
    { to: "/pembayaran", label: "Pembayaran", icon: BadgeCheck, count: (s) => s.pending_payments, countTone: "pending" },
  ],
  [
    { to: "/penghuni", label: "Penghuni", icon: Users },
    { to: "/kamar", label: "Kamar", icon: BedDouble },
  ],
  [
    { to: "/listrik", label: "Listrik", icon: Zap },
    { to: "/pintu", label: "Pintu", icon: KeyRound },
    { to: "/kerusakan", label: "Kerusakan", icon: Wrench, count: (s) => s.new_tickets, countTone: "muted" },
  ],
  [{ to: "/keuangan", label: "Keuangan", icon: ChartColumn, roles: ["owner"] }],
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flat();

export const SETTINGS_ITEM: NavItem = { to: "/pengaturan", label: "Pengaturan", icon: Settings, roles: ["owner"] };
