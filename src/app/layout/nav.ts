import type { DashboardSummary, Role } from "@/api/types";

export interface NavItem {
  to: string;
  label: string;
  roles?: Role[];
  /** Angka hal yang perlu tindakan (docs/10 A Kerangka). */
  count?: (s: DashboardSummary) => number;
  countColor?: string;
}

/** Urutan menu sesuai docs/10-SCREENS.md bagian A. Pengaturan ditaruh terpisah di bawah. */
export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Papan" },
  { to: "/tagihan", label: "Tagihan", count: (s) => s.late_invoices, countColor: "var(--color-late-ink)" },
  { to: "/pembayaran", label: "Pembayaran", count: (s) => s.pending_payments, countColor: "var(--color-carbon)" },
  { to: "/penghuni", label: "Penghuni" },
  { to: "/kamar", label: "Kamar" },
  { to: "/listrik", label: "Listrik" },
  { to: "/pintu", label: "Pintu" },
  { to: "/kerusakan", label: "Kerusakan", count: (s) => s.new_tickets, countColor: "var(--color-ink-2)" },
  { to: "/keuangan", label: "Keuangan", roles: ["owner"] },
];

export const SETTINGS_ITEM: NavItem = { to: "/pengaturan", label: "Pengaturan", roles: ["owner"] };
