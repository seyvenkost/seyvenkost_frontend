import {
  BadgeCheck,
  BedDouble,
  Building2,
  ChartColumn,
  KeyRound,
  LayoutGrid,
  ReceiptText,
  Settings,
  UserCog,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { DashboardSummary, DeviceFeatures, Permission, Role } from "@/api/types";

export type CountTone = "urgent" | "normal";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
  /** Staf butuh izin ini di kost aktif (admin selalu boleh). */
  perm?: Permission;
  /** Menu hanya ada bila kost aktif punya perangkat ini. */
  device?: keyof DeviceFeatures;
  /** Angka hal yang perlu tindakan (docs/10 A Kerangka). */
  count?: (s: DashboardSummary) => number;
  /** urgent = merah (tagihan terlambat), normal = biru. */
  countTone?: CountTone;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Urutan menu sesuai docs/10-SCREENS.md bagian A, dikelompokkan per pekerjaan.
 * Menu tampil bila: peran cocok, kost aktif punya perangkatnya, dan staf punya izinnya.
 * Di kost administrasi grup "Perangkat" hanya berisi Kerusakan dan tampil sebagai "Perawatan".
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Operasional",
    items: [
      { to: "/", label: "Papan", icon: LayoutGrid },
      {
        to: "/tagihan",
        label: "Tagihan",
        icon: ReceiptText,
        count: (s) => s.late_invoices,
        countTone: "urgent",
      },
      {
        to: "/pembayaran",
        label: "Pembayaran",
        icon: BadgeCheck,
        perm: "payments.verify",
        count: (s) => s.pending_payments,
      },
    ],
  },
  {
    label: "Penghuni",
    items: [
      { to: "/penghuni", label: "Penghuni", icon: Users, perm: "tenants.manage" },
      { to: "/kamar", label: "Kamar", icon: BedDouble, perm: "rooms.manage" },
    ],
  },
  {
    label: "Perangkat",
    items: [
      { to: "/listrik", label: "Listrik", icon: Zap, device: "smart_power" },
      { to: "/pintu", label: "Pintu", icon: KeyRound, device: "smart_door", perm: "door.unlock" },
      {
        to: "/kerusakan",
        label: "Kerusakan",
        icon: Wrench,
        perm: "tickets.manage",
        count: (s) => s.new_tickets,
      },
    ],
  },
  {
    label: "Admin",
    items: [
      { to: "/semua-kost", label: "Semua kost", icon: Building2, roles: ["owner"] },
      { to: "/keuangan", label: "Keuangan", icon: ChartColumn, roles: ["owner"] },
      { to: "/staf", label: "Staf", icon: UserCog, roles: ["owner"] },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const SETTINGS_ITEM: NavItem = {
  to: "/pengaturan",
  label: "Pengaturan",
  icon: Settings,
  roles: ["owner"],
};

/** Menu yang tidak terikat kost aktif (tetap boleh dibuka walau kost belum dipilih). */
export const PORTFOLIO_PATH = "/semua-kost";

/** Halaman di luar menu yang juga butuh izin. */
const HIDDEN_RULES: NavItem[] = [
  { to: "/kontrak", label: "Kontrak", icon: Users, perm: "tenants.manage" },
  { to: "/tagihan/baru", label: "Tagihan manual", icon: ReceiptText, perm: "invoices.manage" },
];

/** Cari aturan akses untuk sebuah path (menu terpanjang yang cocok). */
export function navItemFor(pathname: string): NavItem | undefined {
  const all = [...NAV_ITEMS, SETTINGS_ITEM, ...HIDDEN_RULES];
  return all
    .filter((n) => (n.to === "/" ? pathname === "/" : pathname === n.to || pathname.startsWith(n.to + "/")))
    .sort((a, b) => b.to.length - a.to.length)[0];
}
