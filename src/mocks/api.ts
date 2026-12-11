/**
 * Implementasi API palsu di atas db dummy. Nama fungsi mengikuti endpoint docs/05-API.md.
 * Aturan bisnis yang ditiru: verifikasi pembayaran + nyalakan listrik bila lunas, alasan wajib
 * untuk perintah listrik/tolak/batal, perintah ke relay offline diantrekan, pintu tidak
 * terpengaruh tunggakan.
 */
import { ApiError } from "@/api/errors";
import type {
  IdentityCard,
  Occupant,
  OccupantInput,
  AccessLog,
  ActionItem,
  Activity,
  BoardItem,
  DashboardSummary,
  Door,
  Expense,
  Invoice,
  InvoiceStatus,
  Lease,
  LeaseCharge,
  LoginResponse,
  MonthlyReport,
  Payment,
  PowerDevice,
  PowerEvent,
  Room,
  RoomStatus,
  Settings,
  Tenant,
  Ticket,
  TicketPriority,
  TicketStatus,
  Permission,
  PortfolioRow,
  Property,
  PropertyAccess,
  StaffMember,
  User,
} from "@/api/types";
import { addDays, diffDays, formatDayShort, formatShort, jakartaDate, monthName, TZ } from "@/lib/date";
import { formatRupiah } from "@/lib/money";
import { cleanNik, validateKtp } from "@/lib/ktp";
import {
  currentDbId,
  db,
  dbs,
  MOCK_TODAY,
  newId,
  nextNumber,
  PROPERTY_IDS,
  selectDb,
  users,
  wib,
  withDb,
  type DbInvoice,
  type DbLease,
  type DbPayment,
  type DbUser,
} from "./db";

/* ---------- util ---------- */

const delay = (ms = 220 + Math.random() * 200) => new Promise((r) => setTimeout(r, ms));
const clone = <T>(v: T): T => structuredClone(v);

function nowHM(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}
const now = () => wib(MOCK_TODAY, nowHM());
const today = () => MOCK_TODAY;
const firstName = (n: string) => n.split(" ")[0];

function log(text: string) {
  db.activity.unshift({ id: newId("ac"), text, at: now() });
}

function required(fields: Record<string, unknown>): void {
  const missing: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null || (typeof v === "string" && !v.trim())) missing[k] = "Wajib diisi.";
  }
  if (Object.keys(missing).length) {
    throw new ApiError(400, "VALIDATION_ERROR", "Lengkapi isian yang ditandai.", missing);
  }
}

function notFound(what: string): never {
  throw new ApiError(404, "NOT_FOUND", `${what} tidak ditemukan.`);
}

/* ---------- turunan ---------- */

const leaseById = (id: string) => db.leases.find((l) => l.id === id);
const activeLeaseOfRoom = (code: string) =>
  db.leases.find((l) => l.room_code === code && l.status === "active");
const tenantById = (id: string) => db.tenants.find((t) => t.id === id);
const powerOf = (code: string) => db.power.find((p) => p.room_code === code)!;
const total = (i: DbInvoice) => i.items.reduce((a, b) => a + b.amount, 0);
const remain = (i: DbInvoice) => total(i) - i.paid_amount;
const isOpen = (i: DbInvoice) => i.status === "unpaid" || i.status === "partial";
const daysLate = (i: DbInvoice) => (isOpen(i) ? Math.max(0, diffDays(today(), i.due_date)) : 0);
const pendingOf = (invoiceId: string) =>
  db.payments.find((p) => p.invoice_id === invoiceId && p.status === "pending");
const openInvoicesOf = (leaseId: string) =>
  db.invoices
    .filter((i) => i.lease_id === leaseId && isOpen(i))
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
const cutoffDate = (i: DbInvoice) => addDays(i.due_date, db.settings.grace_days + 1);
const holdActive = (l: DbLease) => !!l.hold && l.hold.until_date >= today();

function toInvoice(i: DbInvoice): Invoice {
  const l = leaseById(i.lease_id)!;
  const t = tenantById(l.tenant_id)!;
  return {
    id: i.id,
    number: i.number,
    lease_id: i.lease_id,
    room_code: l.room_code,
    tenant_id: t.id,
    tenant_name: t.name,
    period: i.period,
    issue_date: i.issue_date,
    due_date: i.due_date,
    items: clone(i.items),
    total: total(i),
    paid_amount: i.paid_amount,
    status: i.status,
    is_overdue: daysLate(i) > 0,
    days_overdue: daysLate(i),
    has_pending_payment: !!pendingOf(i.id),
    power_off: powerOf(l.room_code).desired === "off",
    paid_at: i.paid_at,
    void_reason: i.void_reason,
  };
}

function toPayment(p: DbPayment): Payment {
  const i = db.invoices.find((x) => x.id === p.invoice_id)!;
  const l = leaseById(i.lease_id)!;
  return {
    ...clone(p),
    invoice_number: i.number,
    room_code: l.room_code,
    tenant_name: tenantById(l.tenant_id)!.name,
    invoice_outstanding: remain(i),
    invoice_due_date: i.due_date,
  };
}

function toLease(l: DbLease): Lease {
  return {
    id: l.id,
    room_id: `r${l.room_code}`,
    room_code: l.room_code,
    tenant_id: l.tenant_id,
    tenant_name: tenantById(l.tenant_id)!.name,
    start_date: l.start_date,
    end_date: l.end_date,
    monthly_rent: l.monthly_rent,
    deposit: l.deposit,
    due_day: l.due_day,
    status: l.status,
    charges: clone(l.charges),
    occupants: clone(l.occupants),
    room_capacity: db.rooms.find((r) => r.code === l.room_code)?.capacity ?? 1,
  };
}

function arrearsOf(leaseId: string) {
  return openInvoicesOf(leaseId)
    .filter((i) => daysLate(i) > 0)
    .reduce((a, i) => a + remain(i), 0);
}

function setPower(code: string, state: "on" | "off", reason: string, actor: string) {
  const p = powerOf(code);
  p.desired = state;
  if (p.online) {
    p.reported = state;
    p.last_seen_at = now();
  }
  p.since = now();
  db.powerEvents.unshift({
    id: newId("pe"),
    room_code: code,
    state,
    reason,
    actor,
    created_at: now(),
    queued: !p.online,
  });
}

/** Dipanggil setelah pembayaran: nyalakan listrik bila tidak ada lagi tunggakan lewat tenggang. */
function maybeRestorePower(l: DbLease, reason: string) {
  const p = powerOf(l.room_code);
  if (p.desired === "on") return;
  const stillLate = openInvoicesOf(l.id).some((i) => daysLate(i) > db.settings.grace_days && !holdActive(l));
  if (stillLate) return;
  setPower(l.room_code, "on", reason, "Sistem");
  log(`Listrik kamar ${l.room_code} dinyalakan (${reason.toLowerCase()})`);
}

function applyVerifiedPayment(p: DbPayment, by: string) {
  const i = db.invoices.find((x) => x.id === p.invoice_id)!;
  i.paid_amount += p.amount;
  i.status = i.paid_amount >= total(i) ? "paid" : "partial";
  if (i.status === "paid") i.paid_at = today();
  p.status = "verified";
  p.verified_at = now();
  p.verified_by = by;
  p.receipt_number = nextNumber("KW", today());
  if (i.status === "paid") maybeRestorePower(leaseById(i.lease_id)!, "Lunas");
}

/* ---------- auth ---------- */

function toUser(u: DbUser): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    property_id: u.property_id,
    access: clone(u.access),
  };
}

async function login(input: { identifier: string; password: string }): Promise<LoginResponse> {
  await delay();
  required({ identifier: input.identifier, password: input.password });
  const id = input.identifier.trim().toLowerCase();
  const user = users.find((u) => u.email === id);
  if (!user || input.password !== "password") {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Email atau kata sandi salah.");
  }
  if (user.role === "staff" && !user.access.length) {
    throw new ApiError(403, "NO_PROPERTY", "Akun ini belum ditugaskan ke kost mana pun. Hubungi admin.");
  }
  return { access_token: `mock-${user.role}`, expires_in: 900, user: toUser(user) };
}

/* ---------- kost (multi-properti) ---------- */

function toProperty(id: string): Property {
  const d = dbs[id];
  return {
    id,
    name: d.settings.name,
    address: d.settings.address,
    devices: clone(d.settings.devices),
    total_rooms: d.rooms.length,
  };
}

async function listProperties(): Promise<Property[]> {
  await delay(80);
  return PROPERTY_IDS.map(toProperty);
}

/** Ringkasan semua kost untuk admin. */
async function getPortfolio(): Promise<PortfolioRow[]> {
  await delay();
  return PROPERTY_IDS.map((id) => ({ property: toProperty(id), summary: withDb(id, computeSummary) }));
}

/* ---------- staf & izin ---------- */

const ALL_PERMISSIONS: Permission[] = [
  "payments.verify",
  "cash.record",
  "invoices.manage",
  "tenants.manage",
  "rooms.manage",
  "tickets.manage",
  "door.unlock",
  "power.control",
];

function cleanAccess(access: PropertyAccess[]): PropertyAccess[] {
  const seen = new Set<string>();
  return access
    .filter((a) => dbs[a.property_id] && !seen.has(a.property_id) && seen.add(a.property_id))
    .map((a) => ({
      property_id: a.property_id,
      permissions: ALL_PERMISSIONS.filter((p) => a.permissions.includes(p)),
    }));
}

const toStaff = (u: DbUser): StaffMember => ({
  id: u.id,
  name: u.name,
  email: u.email,
  access: clone(u.access),
});

async function listStaff(): Promise<StaffMember[]> {
  await delay();
  return users.filter((u) => u.role === "staff").map(toStaff);
}

async function createStaff(input: {
  name: string;
  email: string;
  access: PropertyAccess[];
}): Promise<StaffMember> {
  await delay();
  required({ name: input.name, email: input.email });
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Format email tidak valid.", {
      email: "Contoh: nama@email.com",
    });
  }
  if (users.some((u) => u.email === email)) {
    throw new ApiError(409, "EMAIL_TAKEN", "Email ini sudah dipakai akun lain.", { email: "Sudah dipakai." });
  }
  const access = cleanAccess(input.access);
  if (!access.length) throw new ApiError(400, "VALIDATION_ERROR", "Pilih minimal satu kost untuk staf ini.");
  const u: DbUser = {
    id: newId("u"),
    name: input.name.trim(),
    email,
    role: "staff",
    property_id: access[0].property_id,
    access,
  };
  users.push(u);
  return toStaff(u);
}

async function updateStaffAccess(id: string, access: PropertyAccess[]): Promise<StaffMember> {
  await delay();
  const u = users.find((x) => x.id === id && x.role === "staff");
  if (!u) notFound("Staf");
  u.access = cleanAccess(access);
  if (u.access.length && !u.access.some((a) => a.property_id === u.property_id))
    u.property_id = u.access[0].property_id;
  return toStaff(u);
}

async function deleteStaff(id: string): Promise<void> {
  await delay();
  const i = users.findIndex((x) => x.id === id && x.role === "staff");
  if (i < 0) notFound("Staf");
  users.splice(i, 1);
}

/* ---------- dasbor ---------- */

function boardItem(code: string): BoardItem {
  const r = db.rooms.find((x) => x.code === code)!;
  const l = activeLeaseOfRoom(code);
  const t = l ? tenantById(l.tenant_id)! : null;
  const p = powerOf(code);
  const open = l ? openInvoicesOf(l.id) : [];
  const first = open[0];
  const pending = open.map((i) => pendingOf(i.id)).find(Boolean);
  const door = db.doors.find((d) => d.room_code === code);
  return {
    room_id: r.id,
    code,
    floor: r.floor,
    room_status: r.status,
    type_name: r.type_name,
    monthly_price: l ? l.monthly_rent : r.monthly_price,
    tenant: t ? { id: t.id, name: t.name, phone: t.phone, occupation: t.occupation } : null,
    occupants: l ? l.occupants.map((o) => ({ name: o.name, relation: o.relation })) : [],
    lease_id: l?.id ?? null,
    invoice: first
      ? {
          id: first.id,
          number: first.number,
          due_date: first.due_date,
          outstanding: open.reduce((a, i) => a + remain(i), 0),
          is_overdue: open.some((i) => daysLate(i) > 0),
          days_overdue: Math.max(...open.map(daysLate)),
          cutoff_date: cutoffDate(first),
        }
      : null,
    has_pending_payment: !!pending,
    pending_payment_id: pending?.id ?? null,
    power: {
      state: p.online ? p.reported : "unknown",
      desired: p.desired,
      online: p.online,
      since: p.since,
    },
    power_hold: l?.hold && holdActive(l) ? clone(l.hold) : null,
    door: door ? { id: door.id, online: door.online } : null,
  };
}

async function getBoard(): Promise<{ data: BoardItem[]; floor_plan: Settings["floor_plan"] }> {
  await delay();
  return { data: db.rooms.map((r) => boardItem(r.code)), floor_plan: clone(db.settings.floor_plan) };
}

function cutoffSoon() {
  return db.invoices.filter((i) => {
    if (!isOpen(i) || pendingOf(i.id)) return false;
    const l = leaseById(i.lease_id)!;
    if (l.status !== "active" || holdActive(l) || powerOf(l.room_code).desired === "off") return false;
    const d = diffDays(cutoffDate(i), today());
    return d >= 0 && d <= 3;
  });
}

async function getSummary(): Promise<DashboardSummary> {
  await delay();
  return computeSummary();
}

function computeSummary(): DashboardSummary {
  const month = today().slice(0, 7);
  const active = db.leases.filter((l) => l.status === "active");
  const paidCount = active.filter((l) =>
    db.invoices.some((i) => i.lease_id === l.id && i.period.startsWith(month) && i.status === "paid"),
  ).length;
  const open = db.invoices.filter(isOpen);
  const notes: string[] = [];
  if (db.settings.devices.smart_power) {
    for (const p of db.power) {
      if (p.desired === "off" && activeLeaseOfRoom(p.room_code) && p.since) {
        notes.push(`Listrik kamar ${p.room_code} diputus sejak ${formatShort(jakartaDate(p.since))}.`);
      }
    }
    for (const i of cutoffSoon()) {
      notes.push(
        `Kamar ${leaseById(i.lease_id)!.room_code} akan diputus ${formatDayShort(cutoffDate(i))} pukul ${db.settings.cutoff_time} bila belum ada pembayaran.`,
      );
    }
    if (!db.settings.cutoff_enabled) notes.push("Pemutusan listrik otomatis sedang nonaktif.");
    else if (!notes.length) notes.push("Tidak ada pemutusan listrik yang dijadwalkan.");
  }
  return {
    month,
    total_rooms: db.rooms.length,
    occupied: active.length,
    paid_count: paidCount,
    outstanding: open.reduce((a, i) => a + remain(i), 0),
    outstanding_rooms: new Set(open.map((i) => leaseById(i.lease_id)!.room_code)).size,
    income: db.payments
      .filter((p) => p.status === "verified" && p.verified_at && jakartaDate(p.verified_at).startsWith(month))
      .reduce((a, p) => a + p.amount, 0),
    expense: db.expenses.filter((e) => e.date.startsWith(month)).reduce((a, e) => a + e.amount, 0),
    pending_payments: db.payments.filter((p) => p.status === "pending").length,
    late_invoices: open.filter((i) => daysLate(i) > 0).length,
    new_tickets: db.tickets.filter((t) => t.status === "new").length,
    power_notes: notes,
  };
}

/** Urutan docs/10 A2: bukti menunggu → akan diputus → tiket mendesak → tiket baru → perangkat offline. */
async function getActions(): Promise<ActionItem[]> {
  await delay(120);
  const out: ActionItem[] = [];
  for (const p of db.payments.filter((x) => x.status === "pending")) {
    const pay = toPayment(p);
    out.push({
      kind: "payment_pending",
      room_code: pay.room_code,
      text: `${firstName(pay.tenant_name)} kirim bukti ${formatRupiah(pay.amount)}`,
      ref_id: p.id,
    });
  }
  const smartPower = db.settings.devices.smart_power;
  for (const i of smartPower ? cutoffSoon() : []) {
    const l = leaseById(i.lease_id)!;
    out.push({
      kind: "cutoff_soon",
      room_code: l.room_code,
      text: `Listrik diputus ${formatDayShort(cutoffDate(i))}`,
      ref_id: l.id,
    });
  }
  for (const t of db.tickets.filter((x) => x.status === "new")) {
    out.push({
      kind: t.priority === "urgent" ? "ticket_urgent" : "ticket_new",
      room_code: t.room_code,
      text: `${t.title}${t.priority === "urgent" ? ", mendesak" : ""}`,
      ref_id: t.id,
    });
  }
  out.sort((a, b) => (a.kind === "ticket_urgent" && b.kind === "ticket_new" ? -1 : 0));
  for (const p of smartPower ? db.power.filter((x) => !x.online) : []) {
    out.push({
      kind: "device_offline",
      room_code: p.room_code,
      text: "Relay tidak terhubung",
      ref_id: p.device_key,
    });
  }
  return out;
}

async function getActivity(limit = 20): Promise<Activity[]> {
  await delay(120);
  return clone(db.activity.slice(0, limit));
}

/* ---------- tagihan ---------- */

export type InvoiceTab = "open" | "late" | "paid" | "void" | "all";
const TAB_FILTER: Record<InvoiceTab, (i: DbInvoice) => boolean> = {
  open: isOpen,
  late: (i) => isOpen(i) && daysLate(i) > 0,
  paid: (i) => i.status === "paid",
  void: (i) => i.status === "void",
  all: () => true,
};

async function listInvoices(
  params: { tab?: InvoiceTab; room?: string; q?: string; period?: string } = {},
): Promise<{
  data: Invoice[];
  counts: Record<InvoiceTab, number>;
}> {
  await delay();
  const tab = params.tab ?? "open";
  const q = params.q?.trim().toLowerCase();
  const data = db.invoices
    .filter(TAB_FILTER[tab])
    .map(toInvoice)
    .filter((i) => !params.room || i.room_code === params.room)
    .filter((i) => !params.period || i.period.startsWith(params.period))
    .filter((i) => !q || i.tenant_name.toLowerCase().includes(q) || i.number.toLowerCase().includes(q))
    .sort((a, b) => b.due_date.localeCompare(a.due_date) || a.room_code.localeCompare(b.room_code));
  const counts = Object.fromEntries(
    (Object.keys(TAB_FILTER) as InvoiceTab[]).map((k) => [k, db.invoices.filter(TAB_FILTER[k]).length]),
  ) as Record<InvoiceTab, number>;
  return { data, counts };
}

async function getInvoice(id: string): Promise<{ invoice: Invoice; payments: Payment[] }> {
  await delay();
  const i = db.invoices.find((x) => x.id === id) ?? notFound("Tagihan");
  return {
    invoice: toInvoice(i),
    payments: db.payments.filter((p) => p.invoice_id === id).map(toPayment),
  };
}

async function createInvoice(input: {
  lease_id: string;
  label: string;
  amount: number;
  due_date: string;
}): Promise<Invoice> {
  await delay();
  required({ lease_id: input.lease_id, label: input.label, due_date: input.due_date });
  if (!(input.amount > 0))
    throw new ApiError(400, "VALIDATION_ERROR", "Nominal harus lebih dari 0.", { amount: "Isi nominal." });
  const l = leaseById(input.lease_id) ?? notFound("Kontrak");
  const inv: DbInvoice = {
    id: newId("i"),
    number: nextNumber("INV", input.due_date),
    lease_id: l.id,
    period: `${input.due_date.slice(0, 7)}-01`,
    issue_date: today(),
    due_date: input.due_date,
    items: [{ id: newId("it"), kind: "other", label: input.label.trim(), amount: input.amount }],
    paid_amount: 0,
    status: "unpaid",
    paid_at: null,
    void_reason: null,
  };
  db.invoices.push(inv);
  log(`Tagihan ${inv.number} diterbitkan untuk kamar ${l.room_code}`);
  return toInvoice(inv);
}

async function addInvoiceItem(id: string, input: { label: string; amount: number }): Promise<Invoice> {
  await delay();
  required({ label: input.label });
  if (!(input.amount > 0))
    throw new ApiError(400, "VALIDATION_ERROR", "Nominal harus lebih dari 0.", { amount: "Isi nominal." });
  const i = db.invoices.find((x) => x.id === id) ?? notFound("Tagihan");
  if (!isOpen(i) && i.status !== "draft") {
    throw new ApiError(409, "INVOICE_ALREADY_PAID", "Item hanya bisa ditambah ke tagihan yang belum lunas.");
  }
  i.items.push({ id: newId("it"), kind: "other", label: input.label.trim(), amount: input.amount });
  if (i.status === "partial" && i.paid_amount >= total(i)) i.status = "paid";
  log(`Item "${input.label.trim()}" ditambahkan ke ${i.number}`);
  return toInvoice(i);
}

async function voidInvoice(id: string, input: { reason: string }): Promise<Invoice> {
  await delay();
  required({ reason: input.reason });
  const i = db.invoices.find((x) => x.id === id) ?? notFound("Tagihan");
  if (db.payments.some((p) => p.invoice_id === id && p.status === "verified")) {
    throw new ApiError(
      409,
      "INVOICE_HAS_PAYMENTS",
      "Tagihan yang sudah punya pembayaran terverifikasi tidak bisa dibatalkan.",
    );
  }
  i.status = "void" as InvoiceStatus;
  i.void_reason = input.reason.trim();
  for (const p of db.payments.filter((x) => x.invoice_id === id && x.status === "pending")) {
    p.status = "rejected";
    p.reject_reason = "Tagihan dibatalkan.";
  }
  log(`Tagihan ${i.number} dibatalkan: ${i.void_reason}`);
  return toInvoice(i);
}

/* ---------- pembayaran ---------- */

async function listPayments(params: { status?: "pending" | "processed" } = {}): Promise<Payment[]> {
  await delay();
  const list = db.payments.filter((p) =>
    params.status === "pending" ? p.status === "pending" : p.status !== "pending",
  );
  const sorted =
    params.status === "pending"
      ? list.sort((a, b) => a.paid_at.localeCompare(b.paid_at))
      : list
          .sort((a, b) => (b.verified_at ?? b.paid_at).localeCompare(a.verified_at ?? a.paid_at))
          .slice(0, 8);
  return sorted.map(toPayment);
}

async function getPayment(id: string): Promise<{ payment: Payment; invoice: Invoice }> {
  await delay(120);
  const p = db.payments.find((x) => x.id === id) ?? notFound("Pembayaran");
  return { payment: toPayment(p), invoice: toInvoice(db.invoices.find((i) => i.id === p.invoice_id)!) };
}

async function verifyPayment(id: string): Promise<Payment> {
  await delay();
  const p = db.payments.find((x) => x.id === id) ?? notFound("Pembayaran");
  if (p.status !== "pending") {
    throw new ApiError(409, "PAYMENT_ALREADY_PROCESSED", "Pembayaran ini sudah diproses sebelumnya.");
  }
  const i = db.invoices.find((x) => x.id === p.invoice_id)!;
  if (p.amount > remain(i)) {
    throw new ApiError(
      422,
      "AMOUNT_EXCEEDS_OUTSTANDING",
      `Nominal melebihi sisa tagihan ${formatRupiah(remain(i))}. Tolak bukti ini.`,
    );
  }
  applyVerifiedPayment(p, "Lavinia");
  const pay = toPayment(p);
  log(
    `Pembayaran ${firstName(pay.tenant_name)} (${pay.room_code}) ${formatRupiah(p.amount)} diverifikasi, kwitansi ${p.receipt_number}`,
  );
  return pay;
}

async function rejectPayment(id: string, input: { reason: string }): Promise<Payment> {
  await delay();
  required({ reason: input.reason });
  const p = db.payments.find((x) => x.id === id) ?? notFound("Pembayaran");
  if (p.status !== "pending")
    throw new ApiError(409, "PAYMENT_ALREADY_PROCESSED", "Pembayaran ini sudah diproses sebelumnya.");
  p.status = "rejected";
  p.reject_reason = input.reason.trim();
  const pay = toPayment(p);
  log(`Bukti transfer ${firstName(pay.tenant_name)} (${pay.room_code}) ditolak: ${p.reject_reason}`);
  return pay;
}

async function recordCash(input: {
  invoice_id: string;
  amount: number;
  received_by: string;
  note?: string;
}): Promise<Payment> {
  await delay();
  required({ invoice_id: input.invoice_id, received_by: input.received_by });
  const i = db.invoices.find((x) => x.id === input.invoice_id) ?? notFound("Tagihan");
  if (!isOpen(i)) throw new ApiError(409, "INVOICE_ALREADY_PAID", "Tagihan ini sudah lunas.");
  if (!(input.amount > 0))
    throw new ApiError(400, "VALIDATION_ERROR", "Nominal harus lebih dari 0.", { amount: "Isi nominal." });
  if (input.amount > remain(i)) {
    throw new ApiError(
      422,
      "AMOUNT_EXCEEDS_OUTSTANDING",
      `Nominal melebihi sisa tagihan ${formatRupiah(remain(i))}.`,
      {
        amount: `Maksimal ${formatRupiah(remain(i))}`,
      },
    );
  }
  const l = leaseById(i.lease_id)!;
  const p: DbPayment = {
    id: newId("p"),
    invoice_id: i.id,
    method: "cash",
    amount: input.amount,
    paid_at: now(),
    sender_bank: null,
    sender_name: tenantById(l.tenant_id)!.name,
    status: "pending",
    proof_url: null,
    reject_reason: null,
    receipt_number: null,
    verified_at: null,
    verified_by: null,
  };
  db.payments.push(p);
  applyVerifiedPayment(p, input.received_by.trim());
  log(`Bayar tunai kamar ${l.room_code} ${formatRupiah(input.amount)} dicatat, kwitansi ${p.receipt_number}`);
  return toPayment(p);
}

/* ---------- penghuni & kontrak ---------- */

function toTenant(id: string): Tenant {
  const t = tenantById(id)!;
  const l = db.leases.find((x) => x.tenant_id === id && x.status === "active");
  return { ...clone(t), active_lease: l ? toLease(l) : null, arrears: l ? arrearsOf(l.id) : 0 };
}

async function listTenants(params: { q?: string } = {}): Promise<Tenant[]> {
  await delay();
  const q = params.q?.trim().toLowerCase();
  return db.tenants
    .filter((t) => !q || t.name.toLowerCase().includes(q) || t.phone.includes(q))
    .map((t) => toTenant(t.id))
    .sort((a, b) => (a.active_lease?.room_code ?? "99").localeCompare(b.active_lease?.room_code ?? "99"));
}

async function getTenant(
  id: string,
): Promise<{ tenant: Tenant; invoices: Invoice[]; leases: Lease[]; tickets: Ticket[] }> {
  await delay();
  if (!tenantById(id)) notFound("Penghuni");
  const leaseIds = db.leases.filter((l) => l.tenant_id === id).map((l) => l.id);
  return {
    tenant: toTenant(id),
    invoices: db.invoices
      .filter((i) => leaseIds.includes(i.lease_id))
      .map(toInvoice)
      .sort((a, b) => b.due_date.localeCompare(a.due_date)),
    leases: db.leases.filter((l) => l.tenant_id === id).map(toLease),
    tickets: db.tickets.filter((t) => t.tenant_id === id).map(toTicket),
  };
}

async function createTenant(input: {
  name: string;
  phone: string;
  email?: string;
  occupation?: string;
  emergency_contact?: string;
  ktp?: IdentityCard | null;
  consent: boolean;
}): Promise<Tenant> {
  await delay();
  required({ name: input.name, phone: input.phone });
  if (!/^\+62\d{8,13}$/.test(input.phone.replace(/[\s-]/g, ""))) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nomor HP tidak valid.", {
      phone: "Gunakan format +62 diikuti 8–13 angka.",
    });
  }
  if (!input.consent) {
    throw new ApiError(400, "VALIDATION_ERROR", "Penghuni perlu menyetujui pemrosesan data.", {
      consent: "Centang persetujuan data.",
    });
  }
  const ktp = input.ktp ? checkKtp(input.ktp) : null;
  const t = {
    id: newId("t"),
    ktp,
    name: input.name.trim(),
    phone: input.phone.replace(/[\s-]/g, ""),
    email: input.email?.trim() || null,
    occupation: input.occupation?.trim() ?? "",
    emergency_contact: input.emergency_contact?.trim() ?? "",
  };
  db.tenants.push(t);
  log(`Penghuni baru ditambahkan: ${t.name}`);
  return toTenant(t.id);
}

/* ---------- KTP & orang sekamar ---------- */

/** Pemilik NIK di kost ini (penghuni atau orang sekamar di kontrak aktif), selain `except`. */
function nikOwner(nik: string, except?: string): string | null {
  for (const t of db.tenants) if (t.id !== except && t.ktp?.nik === nik) return t.name;
  for (const l of db.leases) {
    if (l.status !== "active") continue;
    for (const o of l.occupants) if (o.id !== except && o.ktp.nik === nik) return o.name;
  }
  return null;
}

/** Validasi + rapikan KTP. Kunci error: "ktp.nik", "ktp.full_name". */
function checkKtp(k: IdentityCard, except?: string): IdentityCard {
  const ktp: IdentityCard = {
    ...k,
    nik: cleanNik(k.nik),
    full_name: k.full_name.trim(),
    birth_place: k.birth_place.trim(),
    address: k.address.trim(),
  };
  const errors = validateKtp(ktp);
  if (Object.keys(errors).length) throw new ApiError(400, "VALIDATION_ERROR", "Periksa data KTP.", errors);
  const owner = nikOwner(ktp.nik, except);
  if (owner) {
    throw new ApiError(409, "NIK_TAKEN", `NIK ini sudah terdaftar atas ${owner}.`, {
      "ktp.nik": `Sudah terdaftar atas ${owner}.`,
    });
  }
  return ktp;
}

function checkOccupant(input: OccupantInput, except?: string): Omit<Occupant, "id"> {
  required({ name: input.name });
  const phone = input.phone?.replace(/[\s-]/g, "") || null;
  if (phone && !/^\+62\d{8,13}$/.test(phone)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nomor HP tidak valid.", {
      phone: "Gunakan format +62 diikuti 8–13 angka.",
    });
  }
  return { name: input.name.trim(), phone, relation: input.relation, ktp: checkKtp(input.ktp, except) };
}

function checkCapacity(roomCode: string, people: number) {
  const room = db.rooms.find((r) => r.code === roomCode)!;
  if (people > room.capacity) {
    throw new ApiError(409, "ROOM_FULL", `Kamar ${roomCode} maksimal ${room.capacity} orang.`, {
      occupants: `Kamar ${roomCode} maksimal ${room.capacity} orang, termasuk penanggung jawab.`,
    });
  }
}

async function updateTenantKtp(tenantId: string, ktp: IdentityCard): Promise<Tenant> {
  await delay();
  const t = tenantById(tenantId) ?? notFound("Penghuni");
  t.ktp = checkKtp(ktp, t.id);
  log(`Data KTP ${t.name} diperbarui`);
  return toTenant(t.id);
}

const activeLease = (leaseId: string) => {
  const l = leaseById(leaseId) ?? notFound("Kontrak");
  if (l.status !== "active") throw new ApiError(409, "LEASE_ENDED", "Kontrak ini sudah berakhir.");
  return l;
};

async function addOccupant(leaseId: string, input: OccupantInput): Promise<Lease> {
  await delay();
  const l = activeLease(leaseId);
  checkCapacity(l.room_code, 2 + l.occupants.length);
  const o = { id: newId("oc"), ...checkOccupant(input) };
  l.occupants.push(o);
  log(`${o.name} ditambahkan sebagai penghuni kamar ${l.room_code}`);
  return toLease(l);
}

async function updateOccupant(leaseId: string, occupantId: string, input: OccupantInput): Promise<Lease> {
  await delay();
  const l = activeLease(leaseId);
  const i = l.occupants.findIndex((o) => o.id === occupantId);
  if (i < 0) notFound("Penghuni sekamar");
  l.occupants[i] = { id: occupantId, ...checkOccupant(input, occupantId) };
  return toLease(l);
}

async function removeOccupant(leaseId: string, occupantId: string): Promise<Lease> {
  await delay();
  const l = activeLease(leaseId);
  const o = l.occupants.find((x) => x.id === occupantId) ?? notFound("Penghuni sekamar");
  l.occupants = l.occupants.filter((x) => x.id !== occupantId);
  log(`${o.name} keluar dari kamar ${l.room_code}`);
  return toLease(l);
}

export interface CreateLeaseInput {
  room_code: string;
  tenant_id: string;
  start_date: string;
  monthly_rent: number;
  deposit: number;
  due_day: number;
  charges: LeaseCharge[];
  /** Penghuni lain di kamar ini, selain penanggung jawab. */
  occupants?: OccupantInput[];
}

async function createLease(input: CreateLeaseInput): Promise<{ lease: Lease; first_invoice: Invoice }> {
  await delay();
  required({ room_code: input.room_code, tenant_id: input.tenant_id, start_date: input.start_date });
  if (input.due_day < 1 || input.due_day > 28) {
    throw new ApiError(400, "VALIDATION_ERROR", "Tanggal jatuh tempo harus 1–28.", {
      due_day: "Pilih tanggal 1–28.",
    });
  }
  if (!(input.monthly_rent > 0)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Isi harga sewa.", {
      monthly_rent: "Harga sewa harus lebih dari 0.",
    });
  }
  const room = db.rooms.find((r) => r.code === input.room_code) ?? notFound("Kamar");
  if (activeLeaseOfRoom(room.code) || room.status !== "vacant") {
    throw new ApiError(
      409,
      "LEASE_OVERLAP",
      `Kamar ${room.code} sudah punya kontrak aktif atau sedang diperbaiki.`,
    );
  }
  if (db.leases.some((l) => l.tenant_id === input.tenant_id && l.status === "active")) {
    throw new ApiError(409, "TENANT_HAS_LEASE", "Penghuni ini sudah punya kontrak aktif.");
  }
  const extra = input.occupants ?? [];
  checkCapacity(room.code, 1 + extra.length);
  const occupants: Occupant[] = extra.map((o) => ({ id: newId("oc"), ...checkOccupant(o) }));
  const niks = [tenantById(input.tenant_id)?.ktp?.nik, ...occupants.map((o) => o.ktp.nik)].filter(Boolean);
  if (new Set(niks).size !== niks.length) {
    throw new ApiError(400, "VALIDATION_ERROR", "Ada NIK yang sama dua kali.", {
      occupants: "Ada NIK yang sama dua kali di kamar ini.",
    });
  }
  const l: DbLease = {
    id: newId("l"),
    room_code: room.code,
    tenant_id: input.tenant_id,
    start_date: input.start_date,
    end_date: null,
    monthly_rent: input.monthly_rent,
    deposit: input.deposit,
    due_day: input.due_day,
    status: "active",
    charges: input.charges.filter((c) => c.label.trim() && c.amount > 0),
    hold: null,
    occupants,
  };
  db.leases.push(l);
  room.status = "occupied";
  const mName = monthName(input.start_date.slice(0, 7));
  const inv: DbInvoice = {
    id: newId("i"),
    number: nextNumber("INV", input.start_date),
    lease_id: l.id,
    period: `${input.start_date.slice(0, 7)}-01`,
    issue_date: today(),
    due_date: input.start_date,
    items: [
      { id: newId("it"), kind: "rent", label: `Sewa kamar ${mName}`, amount: l.monthly_rent },
      ...l.charges.map((c) => ({
        id: newId("it"),
        kind: "fixed" as const,
        label: c.label,
        amount: c.amount,
      })),
      ...(l.deposit > 0
        ? [{ id: newId("it"), kind: "other" as const, label: "Deposit", amount: l.deposit }]
        : []),
    ],
    paid_amount: 0,
    status: "unpaid",
    paid_at: null,
    void_reason: null,
  };
  db.invoices.push(inv);
  setPower(room.code, "on", "Check-in", "Sistem");
  log(`Kontrak kamar ${room.code} dibuat untuk ${tenantById(l.tenant_id)!.name}`);
  return { lease: toLease(l), first_invoice: toInvoice(inv) };
}

async function checkoutPreview(
  leaseId: string,
): Promise<{ deposit: number; obligations: number; refund: number }> {
  await delay(150);
  const l = leaseById(leaseId) ?? notFound("Kontrak");
  const obligations = openInvoicesOf(l.id).reduce((a, i) => a + remain(i), 0);
  return { deposit: l.deposit, obligations, refund: Math.max(0, l.deposit - obligations) };
}

async function checkout(leaseId: string, input: { refund_amount: number; notes: string }): Promise<Lease> {
  await delay();
  const l = leaseById(leaseId) ?? notFound("Kontrak");
  if (l.status !== "active") throw new ApiError(409, "LEASE_NOT_ACTIVE", "Kontrak ini sudah tidak aktif.");
  // Deposit dipakai menutup tagihan terbuka; sisa yang tidak tertutup tetap jadi piutang.
  let depositLeft = Math.max(0, l.deposit - input.refund_amount);
  for (const i of openInvoicesOf(l.id)) {
    const used = Math.min(remain(i), depositLeft);
    if (used <= 0) break;
    depositLeft -= used;
    i.paid_amount += used;
    i.status = i.paid_amount >= total(i) ? "paid" : "partial";
    if (i.status === "paid") i.paid_at = today();
  }
  l.status = "ended";
  l.end_date = today();
  db.rooms.find((r) => r.code === l.room_code)!.status = "vacant";
  setPower(l.room_code, "off", "Check-out", "Sistem");
  log(
    `Check-out kamar ${l.room_code}: ${tenantById(l.tenant_id)!.name}. Deposit kembali ${formatRupiah(input.refund_amount)}`,
  );
  return toLease(l);
}

async function setPowerHold(
  leaseId: string,
  input: { until_date: string; reason: string } | null,
): Promise<void> {
  await delay();
  const l = leaseById(leaseId) ?? notFound("Kontrak");
  if (input) {
    required({ until_date: input.until_date, reason: input.reason });
    if (input.until_date < today()) {
      throw new ApiError(400, "VALIDATION_ERROR", "Tanggal penundaan sudah lewat.", {
        until_date: "Pilih hari ini atau setelahnya.",
      });
    }
    l.hold = { until_date: input.until_date, reason: input.reason.trim() };
    log(`Pemutusan kamar ${l.room_code} ditunda sampai ${formatShort(input.until_date)}: ${l.hold.reason}`);
    maybeRestorePower(l, "Ditunda");
  } else {
    l.hold = null;
    log(`Penundaan pemutusan kamar ${l.room_code} dihapus`);
  }
}

/* ---------- kamar ---------- */

function toRoom(code: string): Room {
  const r = db.rooms.find((x) => x.code === code)!;
  const l = activeLeaseOfRoom(code);
  const p = powerOf(code);
  return {
    ...clone(r),
    occupant_count: l ? 1 + l.occupants.length : 0,
    tenant_name: l ? tenantById(l.tenant_id)!.name : null,
    device_key: p.device_key,
    power_online: p.online,
  };
}

async function listRooms(): Promise<Room[]> {
  await delay();
  return db.rooms.map((r) => toRoom(r.code));
}

async function updateRoom(
  code: string,
  input: { status?: RoomStatus; monthly_price?: number; type_name?: string; capacity?: number },
): Promise<Room> {
  await delay();
  const r = db.rooms.find((x) => x.code === code) ?? notFound("Kamar");
  if (input.capacity !== undefined) {
    const l = activeLeaseOfRoom(code);
    const people = l ? 1 + l.occupants.length : 0;
    if (!Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 8)
      throw new ApiError(400, "VALIDATION_ERROR", "Kapasitas 1–8 orang.", { capacity: "Isi 1–8 orang." });
    if (input.capacity < people)
      throw new ApiError(409, "ROOM_FULL", `Kamar ${code} sekarang ditempati ${people} orang.`, {
        capacity: `Sekarang ada ${people} orang di kamar ini.`,
      });
    r.capacity = input.capacity;
  }
  if (input.status) {
    if (activeLeaseOfRoom(code))
      throw new ApiError(409, "ROOM_OCCUPIED", `Kamar ${code} masih ditempati. Lakukan check-out dulu.`);
    r.status = input.status;
    log(input.status === "maintenance" ? `Kamar ${code} ditandai perbaikan` : `Kamar ${code} siap ditempati`);
  }
  if (input.monthly_price !== undefined) {
    if (!(input.monthly_price > 0))
      throw new ApiError(400, "VALIDATION_ERROR", "Harga harus lebih dari 0.", {
        monthly_price: "Isi harga.",
      });
    r.monthly_price = input.monthly_price;
  }
  if (input.type_name?.trim()) r.type_name = input.type_name.trim();
  return toRoom(code);
}

/* ---------- listrik ---------- */

async function listPowerDevices(): Promise<PowerDevice[]> {
  await delay();
  return db.power.map((p) => ({
    id: p.device_key,
    room_code: p.room_code,
    device_key: p.device_key,
    desired_state: p.desired,
    reported_state: p.reported,
    online: p.online,
    last_seen_at: p.last_seen_at,
    auto_cutoff: p.auto,
  }));
}

async function powerCommand(
  roomCode: string,
  input: { state: "on" | "off"; reason: string },
): Promise<{ queued: boolean }> {
  await delay();
  required({ reason: input.reason });
  const p = powerOf(roomCode);
  setPower(roomCode, input.state, input.reason.trim(), "Lavinia");
  log(
    `Listrik kamar ${roomCode} ${input.state === "off" ? "diputus" : "dinyalakan"} manual: ${input.reason.trim()}`,
  );
  return { queued: !p.online };
}

async function resendPowerCommand(roomCode: string): Promise<{ queued: boolean }> {
  await delay();
  const p = powerOf(roomCode);
  if (!p.online) {
    throw new ApiError(
      502,
      "DEVICE_OFFLINE",
      `Relay kamar ${roomCode} tidak merespons. Listrik belum berubah. Periksa daya perangkat, lalu coba lagi.`,
    );
  }
  p.reported = p.desired;
  p.last_seen_at = now();
  return { queued: false };
}

async function setAutoCutoff(roomCode: string, enabled: boolean): Promise<void> {
  await delay(150);
  powerOf(roomCode).auto = enabled;
  log(`Pemutusan otomatis kamar ${roomCode} ${enabled ? "diaktifkan" : "dimatikan"}`);
}

async function listPowerEvents(params: { room?: string } = {}): Promise<PowerEvent[]> {
  await delay(150);
  return clone(db.powerEvents.filter((e) => !params.room || e.room_code === params.room).slice(0, 30));
}

/* ---------- pintu ---------- */

async function listDoors(): Promise<Door[]> {
  await delay();
  return clone(db.doors);
}

async function unlockDoor(id: string): Promise<void> {
  await delay(500);
  const d = db.doors.find((x) => x.id === id) ?? notFound("Pintu");
  if (!d.online) {
    db.accessLogs.unshift({
      id: newId("a"),
      door_id: d.id,
      actor_name: "Lavinia",
      method: "app",
      success: false,
      source: "sikost",
      occurred_at: now(),
    });
    throw new ApiError(
      502,
      "DEVICE_OFFLINE",
      `Kunci ${d.name.toLowerCase()} sedang offline. Periksa gateway/WiFi kunci, lalu coba lagi.`,
    );
  }
  db.accessLogs.unshift({
    id: newId("a"),
    door_id: d.id,
    actor_name: "Lavinia",
    method: "app",
    success: true,
    source: "sikost",
    occurred_at: now(),
  });
  log(`${d.name} dibuka dari web admin`);
}

async function listAccessLogs(
  params: { door_id?: string; room?: string; limit?: number } = {},
): Promise<AccessLog[]> {
  await delay(150);
  const doorIds = params.room ? db.doors.filter((d) => d.room_code === params.room).map((d) => d.id) : null;
  return db.accessLogs
    .filter((a) => !params.door_id || a.door_id === params.door_id)
    .filter((a) => !doorIds || doorIds.includes(a.door_id))
    .slice(0, params.limit ?? 50)
    .map((a) => ({ ...clone(a), door_name: db.doors.find((d) => d.id === a.door_id)!.name }));
}

async function syncDoors(): Promise<{ synced: number }> {
  await delay(700);
  log("Log & status pintu disinkronkan dari Seyven");
  return { synced: db.doors.length };
}

/* ---------- kerusakan ---------- */

function toTicket(t: (typeof db.tickets)[number]): Ticket {
  const { tenant_id, ...rest } = clone(t);
  return { ...rest, tenant_name: tenant_id ? (tenantById(tenant_id)?.name ?? null) : null };
}

async function listTickets(): Promise<Ticket[]> {
  await delay();
  return db.tickets.map(toTicket).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

async function createTicket(input: {
  room_code: string;
  category: string;
  title: string;
  description?: string;
  priority: TicketPriority;
}): Promise<Ticket> {
  await delay();
  required({ room_code: input.room_code, title: input.title, category: input.category });
  const l = activeLeaseOfRoom(input.room_code);
  const t = {
    id: newId("k"),
    room_code: input.room_code,
    tenant_id: l?.tenant_id ?? null,
    category: input.category,
    title: input.title.trim(),
    description: input.description?.trim() ?? "",
    priority: input.priority,
    status: "new" as TicketStatus,
    created_at: now(),
    comments: [],
    cost: null,
    cost_to: null,
  };
  db.tickets.push(t);
  log(`Laporan kerusakan kamar ${t.room_code} dicatat: ${t.title}`);
  return toTicket(t);
}

async function updateTicket(
  id: string,
  input: { status: TicketStatus; comment?: string; cost?: number; cost_to?: "property" | "tenant" },
): Promise<Ticket> {
  await delay();
  const t = db.tickets.find((x) => x.id === id) ?? notFound("Laporan");
  t.status = input.status;
  if (input.comment?.trim())
    t.comments.push({ id: newId("c"), author: "Lavinia", body: input.comment.trim(), created_at: now() });
  if (input.status === "done" && input.cost && input.cost > 0) {
    t.cost = input.cost;
    t.cost_to = input.cost_to ?? "property";
    if (t.cost_to === "property") {
      db.expenses.push({
        id: newId("e"),
        category: "Perbaikan",
        amount: input.cost,
        date: today(),
        note: `${t.title} (kamar ${t.room_code})`,
      });
    } else {
      const l = activeLeaseOfRoom(t.room_code);
      if (l) {
        const inv = openInvoicesOf(l.id)[0];
        if (inv)
          inv.items.push({
            id: newId("it"),
            kind: "other",
            label: `Perbaikan: ${t.title}`,
            amount: input.cost,
          });
        else
          db.invoices.push({
            id: newId("i"),
            number: nextNumber("INV", today()),
            lease_id: l.id,
            period: `${today().slice(0, 7)}-01`,
            issue_date: today(),
            due_date: addDays(today(), 7),
            items: [{ id: newId("it"), kind: "other", label: `Perbaikan: ${t.title}`, amount: input.cost }],
            paid_amount: 0,
            status: "unpaid",
            paid_at: null,
            void_reason: null,
          });
      }
    }
  }
  const label = { new: "dibuka lagi", in_progress: "mulai dikerjakan", done: "selesai", rejected: "ditolak" }[
    input.status
  ];
  log(`Laporan kamar ${t.room_code} ${label}: ${t.title}`);
  return toTicket(t);
}

/* ---------- keuangan ---------- */

async function listExpenses(month: string): Promise<Expense[]> {
  await delay();
  return clone(
    db.expenses.filter((e) => e.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date)),
  );
}

async function createExpense(input: {
  category: string;
  amount: number;
  date: string;
  note?: string;
}): Promise<Expense> {
  await delay();
  required({ category: input.category, date: input.date });
  if (!(input.amount > 0))
    throw new ApiError(400, "VALIDATION_ERROR", "Nominal harus lebih dari 0.", { amount: "Isi nominal." });
  const e = {
    id: newId("e"),
    category: input.category,
    amount: input.amount,
    date: input.date,
    note: input.note?.trim() ?? "",
  };
  db.expenses.push(e);
  log(`Pengeluaran ${e.category} ${formatRupiah(e.amount)} dicatat`);
  return clone(e);
}

async function deleteExpense(id: string): Promise<void> {
  await delay();
  const idx = db.expenses.findIndex((e) => e.id === id);
  if (idx < 0) notFound("Pengeluaran");
  const [e] = db.expenses.splice(idx, 1);
  log(`Pengeluaran ${e.category} ${formatRupiah(e.amount)} dihapus`);
}

async function getMonthlyReport(month: string): Promise<MonthlyReport> {
  await delay();
  const incomeOf = (m: string) =>
    db.payments
      .filter((p) => p.status === "verified" && p.verified_at && jakartaDate(p.verified_at).startsWith(m))
      .reduce((a, p) => a + p.amount, 0);
  const expenseOf = (m: string) =>
    db.expenses.filter((e) => e.date.startsWith(m)).reduce((a, e) => a + e.amount, 0);
  const cats: Record<string, number> = {};
  for (const e of db.expenses.filter((x) => x.date.startsWith(month)))
    cats[e.category] = (cats[e.category] ?? 0) + e.amount;
  const history: MonthlyReport["history"] = [];
  const [y, m] = month.split("-").map(Number);
  for (let k = 11; k >= 0; k--) {
    const d = new Date(Date.UTC(y, m - 1 - k, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    history.push({ month: key, income: incomeOf(key), expense: expenseOf(key) });
  }
  const income = incomeOf(month);
  const expense = expenseOf(month);
  return {
    month,
    income,
    expense,
    net: income - expense,
    receivables: db.invoices.filter(isOpen).reduce((a, i) => a + remain(i), 0),
    expense_by_category: Object.entries(cats)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount),
    history,
  };
}

async function listReceivables(): Promise<Invoice[]> {
  await delay();
  return db.invoices
    .filter(isOpen)
    .map(toInvoice)
    .sort((a, b) => b.days_overdue - a.days_overdue);
}

/* ---------- pengaturan ---------- */

async function getSettings(): Promise<Settings> {
  await delay();
  return clone(db.settings);
}

/** Kalimat pratinjau dampak pengaturan pemutusan (docs/10 A12). */
function cutoffPreviewFor(s: Pick<Settings, "cutoff_enabled" | "grace_days" | "cutoff_time">): string {
  if (!s.cutoff_enabled) return "Pemutusan otomatis nonaktif. Listrik hanya bisa diputus manual.";
  const list = db.invoices
    .filter((i) => isOpen(i) && !pendingOf(i.id))
    .map((i) => ({ i, l: leaseById(i.lease_id)!, d: addDays(i.due_date, s.grace_days + 1) }))
    .filter(({ l }) => powerOf(l.room_code).desired === "on")
    .map((x) => ({ ...x, d: x.d < today() ? today() : x.d }))
    .filter((x) => diffDays(x.d, today()) <= 7)
    .sort((a, b) => a.d.localeCompare(b.d));
  if (!list.length) return "Dengan pengaturan ini, tidak ada kamar yang akan diputus dalam 7 hari ke depan.";
  return `Dengan pengaturan ini: ${list
    .map(
      (x) =>
        `kamar ${x.l.room_code} diputus ${formatDayShort(x.d)}${holdActive(x.l) ? " (sedang ditunda)" : ""}`,
    )
    .join(", ")} pukul ${s.cutoff_time} bila belum bayar.`;
}

async function previewCutoff(
  s: Pick<Settings, "cutoff_enabled" | "grace_days" | "cutoff_time">,
): Promise<string> {
  await delay(100);
  return cutoffPreviewFor(s);
}

async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  await delay();
  if (patch.grace_days !== undefined && (patch.grace_days < 0 || patch.grace_days > 30)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Masa tenggang harus 0–30 hari.", {
      grace_days: "Isi 0–30.",
    });
  }
  if (
    patch.invoice_lead_days !== undefined &&
    (patch.invoice_lead_days < 1 || patch.invoice_lead_days > 20)
  ) {
    throw new ApiError(400, "VALIDATION_ERROR", "Tagihan terbit harus 1–20 hari sebelum jatuh tempo.", {
      invoice_lead_days: "Isi 1–20.",
    });
  }
  if (patch.name !== undefined && !patch.name.trim()) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nama kost wajib diisi.", { name: "Wajib diisi." });
  }
  Object.assign(db.settings, clone(patch));
  // Tanpa listrik digital, pemutusan otomatis tidak mungkin berjalan.
  if (!db.settings.devices.smart_power) db.settings.cutoff_enabled = false;
  log("Pengaturan diperbarui");
  return clone(db.settings);
}

export const mockApi = {
  login,
  listProperties,
  /** Kost aktif untuk panggilan berikutnya. Backend nyata: kirim header X-Property-Id. */
  selectProperty: (id: string) => selectDb(id),
  currentProperty: () => currentDbId(),
  getPortfolio,
  listStaff,
  createStaff,
  updateStaffAccess,
  deleteStaff,
  getBoard,
  getSummary,
  getActions,
  getActivity,
  listInvoices,
  getInvoice,
  createInvoice,
  addInvoiceItem,
  voidInvoice,
  listPayments,
  getPayment,
  verifyPayment,
  rejectPayment,
  recordCash,
  listTenants,
  getTenant,
  createTenant,
  createLease,
  checkoutPreview,
  checkout,
  setPowerHold,
  listRooms,
  updateRoom,
  updateTenantKtp,
  addOccupant,
  updateOccupant,
  removeOccupant,
  listPowerDevices,
  powerCommand,
  resendPowerCommand,
  setAutoCutoff,
  listPowerEvents,
  listDoors,
  unlockDoor,
  listAccessLogs,
  syncDoors,
  listTickets,
  createTicket,
  updateTicket,
  listExpenses,
  createExpense,
  deleteExpense,
  getMonthlyReport,
  listReceivables,
  getSettings,
  updateSettings,
  previewCutoff,
  /** Tanggal "hari ini" versi server (mock). */
  today: async () => today(),
};

export type SikostApi = typeof mockApi;
