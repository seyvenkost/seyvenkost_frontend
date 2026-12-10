import {
  BadgeCheck,
  BedDouble,
  ChartColumn,
  KeyRound,
  LayoutGrid,
  ReceiptText,
  Settings,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { DashboardSummary, Role } from "@/api/types";

export type CountTone = "urgent" | "normal";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
  /** Angka hal yang perlu tindakan (docs/10 A Kerangka). */
  count?: (s: DashboardSummary) => number;
  /** urgent = merah (tagihan terlambat), normal = biru. */
  countTone?: CountTone;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Urutan menu sesuai docs/10-SCREENS.md bagian A, dikelompokkan per pekerjaan. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Operasional",
    items: [
      { to: "/", label: "Papan", icon: LayoutGrid },
      { to: "/tagihan", label: "Tagihan", icon: ReceiptText, count: (s) => s.late_invoices, countTone: "urgent" },
      { to: "/pembayaran", label: "Pembayaran", icon: BadgeCheck, count: (s) => s.pending_payments },
    ],
  },
  {
    label: "Penghuni",
    items: [
      { to: "/penghuni", label: "Penghuni", icon: Users },
      { to: "/kamar", label: "Kamar", icon: BedDouble },
    ],
  },
  {
    label: "Perangkat",
    items: [
      { to: "/listrik", label: "Listrik", icon: Zap },
      { to: "/pintu", label: "Pintu", icon: KeyRound },
      { to: "/kerusakan", label: "Kerusakan", icon: Wrench, count: (s) => s.new_tickets },
    ],
  },
  {
    label: "Laporan",
    items: [{ to: "/keuangan", label: "Keuangan", icon: ChartColumn, roles: ["owner"] }],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const SETTINGS_ITEM: NavItem = { to: "/pengaturan", label: "Pengaturan", icon: Settings, roles: ["owner"] };
