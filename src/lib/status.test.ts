import { describe, expect, it } from "vitest";
import type { BoardItem } from "@/api/types";
import { invoiceBadge, isOpenInvoice, outstanding, paymentBadge, roomAriaLabel, roomStatusText, roomTone } from "./status";

function item(over: Partial<BoardItem> = {}): BoardItem {
  return {
    room_id: "r04",
    code: "04",
    floor: 1,
    room_status: "occupied",
    type_name: "Standar AC",
    monthly_price: 1200000,
    tenant: { id: "t4", name: "Rina Maharani", phone: "", occupation: "" },
    lease_id: "l4",
    occupants: [],
    invoice: null,
    has_pending_payment: false,
    pending_payment_id: null,
    power: { state: "on", desired: "on", online: true, since: null },
    power_hold: null,
    door: null,
    ...over,
  };
}

const lateInvoice = {
  id: "i4",
  number: "INV/2026/12/0004",
  due_date: "2026-12-05",
  outstanding: 1350000,
  is_overdue: true,
  days_overdue: 5,
  cutoff_date: "2026-12-09",
};

describe("roomTone (urutan docs/07 §5)", () => {
  it("kosong & perbaikan menang atas apa pun", () => {
    expect(roomTone(item({ room_status: "vacant", has_pending_payment: true }))).toBe("vacant");
    expect(roomTone(item({ room_status: "maintenance", invoice: lateInvoice }))).toBe("maint");
  });
  it("bukti menunggu menang atas terlambat", () => {
    expect(roomTone(item({ has_pending_payment: true, invoice: lateInvoice }))).toBe("pending");
  });
  it("terlambat, jatuh tempo, lunas", () => {
    expect(roomTone(item({ invoice: lateInvoice }))).toBe("late");
    expect(roomTone(item({ invoice: { ...lateInvoice, is_overdue: false, days_overdue: 0 } }))).toBe("due");
    expect(roomTone(item())).toBe("paid");
  });
});

describe("roomStatusText", () => {
  it("menyebut hari terlambat & tanggal tempo", () => {
    expect(roomStatusText(item({ invoice: lateInvoice }))).toBe("Telat 5 hari");
    expect(
      roomStatusText(item({ invoice: { ...lateInvoice, is_overdue: false, due_date: "2026-12-12" } })),
    ).toBe("Tempo 12 Des");
    expect(roomStatusText(item({ room_status: "vacant" }))).toBe("Kosong");
  });
});

describe("roomAriaLabel", () => {
  it("lengkap sesuai docs/09 §8", () => {
    const label = roomAriaLabel(
      item({ invoice: lateInvoice, power: { state: "off", desired: "off", online: true, since: null } }),
    );
    expect(label).toBe("Kamar 04, Rina Maharani, terlambat 5 hari, listrik diputus");
  });
  it("menyebut relay offline", () => {
    expect(roomAriaLabel(item({ power: { state: "unknown", desired: "on", online: false, since: null } }))).toBe(
      "Kamar 04, Rina Maharani, lunas, relay tidak terhubung",
    );
  });
});

describe("invoiceBadge", () => {
  const base = { status: "unpaid" as const, has_pending_payment: false, is_overdue: false, days_overdue: 0, power_off: false };
  it("berbagai status", () => {
    expect(invoiceBadge({ ...base, status: "paid" })).toEqual({ tone: "paid", text: "Lunas" });
    expect(invoiceBadge({ ...base, status: "void" })).toEqual({ tone: "muted", text: "Batal" });
    expect(invoiceBadge({ ...base, has_pending_payment: true }).tone).toBe("pending");
    expect(invoiceBadge({ ...base, is_overdue: true, days_overdue: 5, power_off: true }).text).toBe(
      "Terlambat 5 hari, listrik diputus",
    );
    expect(invoiceBadge({ ...base, status: "partial" }).text).toBe("Sebagian");
    expect(invoiceBadge({ ...base, status: "draft" }).text).toBe("Draf");
    expect(invoiceBadge(base).text).toBe("Belum bayar");
  });
});

describe("helper lain", () => {
  it("paymentBadge", () => {
    expect(paymentBadge("verified", "cash").text).toBe("Tunai");
    expect(paymentBadge("verified", "transfer").text).toBe("Diverifikasi");
    expect(paymentBadge("rejected", "transfer").tone).toBe("late");
    expect(paymentBadge("pending", "transfer").tone).toBe("pending");
  });
  it("isOpenInvoice & outstanding", () => {
    expect(isOpenInvoice({ status: "partial" })).toBe(true);
    expect(isOpenInvoice({ status: "paid" })).toBe(false);
    expect(outstanding({ total: 1350000, paid_amount: 500000 })).toBe(850000);
  });
});
