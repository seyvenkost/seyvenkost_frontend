import type { BoardItem, Invoice, RoomTone, TicketStatus, PaymentStatus } from "@/api/types";
import { formatShort } from "./date";

/**
 * Turunan warna kamar dari data papan. Aturan HARUS sama dengan mobile (docs/07-WEB-REACT.md §5):
 * 1. vacant → vacant; maintenance → maint
 * 2. ada bukti menunggu → pending
 * 3. tagihan terlambat → late
 * 4. ada tagihan terbuka → due
 * 5. selain itu → paid
 */
export function roomTone(item: Pick<BoardItem, "room_status" | "has_pending_payment" | "invoice">): RoomTone {
  if (item.room_status === "vacant") return "vacant";
  if (item.room_status === "maintenance") return "maint";
  if (item.has_pending_payment) return "pending";
  if (item.invoice?.is_overdue) return "late";
  if (item.invoice) return "due";
  return "paid";
}

/** Teks status singkat di ubin denah. */
export function roomStatusText(item: Pick<BoardItem, "room_status" | "has_pending_payment" | "invoice">): string {
  switch (roomTone(item)) {
    case "vacant":
      return "Kosong";
    case "maint":
      return "Perbaikan";
    case "pending":
      return "Cek bukti";
    case "late":
      return `Telat ${item.invoice!.days_overdue} hari`;
    case "due":
      return `Tempo ${formatShort(item.invoice!.due_date)}`;
    case "paid":
      return "Lunas";
  }
}

/** aria-label lengkap untuk ubin kamar (docs/09 §8). */
export function roomAriaLabel(item: BoardItem): string {
  const parts = [`Kamar ${item.code}`];
  if (item.tenant) parts.push(item.tenant.name);
  const status = roomStatusText(item);
  parts.push(roomTone(item) === "late" ? status.replace("Telat", "terlambat") : status.toLowerCase());
  if (item.tenant && item.power.desired === "off") parts.push("listrik diputus");
  if (!item.power.online) parts.push("relay tidak terhubung");
  return parts.join(", ");
}

export const TONE_LABEL: Record<RoomTone, string> = {
  paid: "Lunas",
  due: "Belum jatuh tempo",
  late: "Terlambat",
  pending: "Bukti menunggu dicek",
  vacant: "Kosong",
  maint: "Perbaikan",
};

export type BadgeTone = "paid" | "due" | "late" | "pending" | "muted";

export interface StatusBadge {
  tone: BadgeTone;
  text: string;
}

export function invoiceBadge(inv: Pick<Invoice, "status" | "has_pending_payment" | "is_overdue" | "days_overdue" | "power_off">): StatusBadge {
  if (inv.status === "void") return { tone: "muted", text: "Batal" };
  if (inv.status === "paid") return { tone: "paid", text: "Lunas" };
  if (inv.status === "draft") return { tone: "muted", text: "Draf" };
  if (inv.has_pending_payment) return { tone: "pending", text: "Bukti menunggu dicek" };
  if (inv.is_overdue)
    return {
      tone: "late",
      text: `Terlambat ${inv.days_overdue} hari${inv.power_off ? ", listrik diputus" : ""}`,
    };
  return { tone: "due", text: inv.status === "partial" ? "Sebagian" : "Belum bayar" };
}

export function paymentBadge(status: PaymentStatus, method: "transfer" | "cash"): StatusBadge {
  if (status === "pending") return { tone: "pending", text: "Menunggu dicek" };
  if (status === "rejected") return { tone: "late", text: "Ditolak" };
  return { tone: "paid", text: method === "cash" ? "Tunai" : "Diverifikasi" };
}

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  new: "Baru",
  in_progress: "Dikerjakan",
  done: "Selesai",
  rejected: "Ditolak",
};

/** Tagihan masih bisa dibayar? */
export function isOpenInvoice(inv: Pick<Invoice, "status">): boolean {
  return inv.status === "unpaid" || inv.status === "partial";
}

export function outstanding(inv: Pick<Invoice, "total" | "paid_amount">): number {
  return inv.total - inv.paid_amount;
}
