/**
 * Tipe data API (snake_case, sesuai docs/05-API.md).
 *
 * SEMENTARA: openapi.yaml belum ada di repo backend, jadi tipe ditulis manual di sini.
 * Setelah P0-API selesai, ganti dengan tipe hasil `pnpm gen:api` (src/api/schema.d.ts)
 * dan hapus file ini. Jangan menambah tipe API di tempat lain.
 */

/** Rupiah utuh (int). Tidak pernah desimal. */
export type Money = number;
/** Tanggal tanpa jam: YYYY-MM-DD */
export type ISODate = string;
/** Waktu ISO-8601 UTC */
export type ISODateTime = string;

/** owner = "Admin" di UI web (pemilik usaha, akses semua kost). staff = "Staf" (akses per kost). */
export type Role = "owner" | "staff" | "tenant";

/** Izin staf per kost. Admin (owner) selalu punya semua izin di semua kost. */
export type Permission =
  | "payments.verify"
  | "cash.record"
  | "invoices.manage"
  | "tenants.manage"
  | "rooms.manage"
  | "tickets.manage"
  | "door.unlock"
  | "power.control";

/** Kost yang boleh dibuka seorang staf beserta izinnya (tabel user_properties). */
export interface PropertyAccess {
  property_id: string;
  permissions: Permission[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Kost utama/awal. */
  property_id: string;
  /** Staf: daftar kost + izin. Admin: kosong (semua kost). */
  access?: PropertyAccess[];
}

/** Perangkat digital yang terpasang di sebuah kost. Kost tanpa perangkat = administrasi saja. */
export interface DeviceFeatures {
  smart_door: boolean;
  smart_power: boolean;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  devices: DeviceFeatures;
  total_rooms: number;
}

/** Baris ringkasan "Semua kost" (khusus admin). */
export interface PortfolioRow {
  property: Property;
  summary: DashboardSummary;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  access: PropertyAccess[];
}

export interface LoginResponse {
  access_token: string;
  expires_in: number;
  user: User;
}

export type RoomStatus = "vacant" | "occupied" | "maintenance";
export type PowerState = "on" | "off" | "unknown";

export interface BoardInvoice {
  id: string;
  number: string;
  due_date: ISODate;
  outstanding: Money;
  is_overdue: boolean;
  days_overdue: number;
  cutoff_date: ISODate | null;
}

export interface BoardItem {
  room_id: string;
  code: string;
  floor: number;
  room_status: RoomStatus;
  type_name: string;
  monthly_price: Money;
  tenant: { id: string; name: string; phone: string; occupation: string } | null;
  /** Penghuni lain sekamar (tanpa data KTP). */
  occupants: { name: string; relation: OccupantRelation }[];
  lease_id: string | null;
  invoice: BoardInvoice | null;
  has_pending_payment: boolean;
  pending_payment_id: string | null;
  power: { state: PowerState; desired: "on" | "off"; online: boolean; since: ISODateTime | null };
  power_hold: { until_date: ISODate; reason: string } | null;
  door: { id: string; online: boolean } | null;
}

export type RoomTone = "paid" | "due" | "late" | "pending" | "vacant" | "maint";

export interface FloorPlanFloor {
  floor: number;
  top: string[];
  bottom: string[];
  utility: string;
  stairs: string;
}

export interface DashboardSummary {
  month: string; // YYYY-MM
  total_rooms: number;
  occupied: number;
  paid_count: number;
  outstanding: Money;
  outstanding_rooms: number;
  income: Money;
  expense: Money;
  pending_payments: number;
  late_invoices: number;
  new_tickets: number;
  power_notes: string[];
}

export type ActionKind =
  "payment_pending" | "cutoff_soon" | "ticket_urgent" | "ticket_new" | "device_offline";

export interface ActionItem {
  kind: ActionKind;
  room_code: string;
  text: string;
  ref_id: string;
}

export interface Activity {
  id: string;
  text: string;
  at: ISODateTime;
}

export type InvoiceStatus = "draft" | "unpaid" | "partial" | "paid" | "void";
export type InvoiceItemKind = "rent" | "fixed" | "late_fee" | "other";

export interface InvoiceItem {
  id: string;
  kind: InvoiceItemKind;
  label: string;
  amount: Money;
}

export interface Invoice {
  id: string;
  number: string;
  lease_id: string;
  room_code: string;
  tenant_id: string;
  tenant_name: string;
  period: ISODate; // tanggal 1 bulan periode
  issue_date: ISODate;
  due_date: ISODate;
  items: InvoiceItem[];
  total: Money;
  paid_amount: Money;
  status: InvoiceStatus;
  is_overdue: boolean;
  days_overdue: number;
  has_pending_payment: boolean;
  power_off: boolean;
  paid_at: ISODate | null;
  void_reason: string | null;
}

export type PaymentMethod = "transfer" | "cash";
export type PaymentStatus = "pending" | "verified" | "rejected";

export interface Payment {
  id: string;
  invoice_id: string;
  invoice_number: string;
  room_code: string;
  tenant_name: string;
  method: PaymentMethod;
  amount: Money;
  paid_at: ISODateTime;
  sender_bank: string | null;
  sender_name: string | null;
  status: PaymentStatus;
  proof_url: string | null;
  reject_reason: string | null;
  receipt_number: string | null;
  verified_at: ISODateTime | null;
  verified_by: string | null;
  /** Sisa tagihan saat ini (untuk antrean verifikasi). */
  invoice_outstanding: Money;
  invoice_due_date: ISODate;
}

export interface LeaseCharge {
  label: string;
  amount: Money;
}

export type LeaseStatus = "pending" | "active" | "ended";

export type Gender = "L" | "P";

/**
 * Data KTP (untuk anak: NIK dari Kartu Keluarga). Data pribadi sensitif (UU PDP):
 * backend menyimpan NIK terenkripsi dan foto di storage privat; web hanya menerima URL bertanda tangan.
 */
export interface IdentityCard {
  nik: string;
  full_name: string;
  birth_place: string;
  birth_date: ISODate | null;
  gender: Gender | null;
  address: string;
  photo_url: string | null;
}

export type OccupantRelation = "pasangan" | "anak" | "saudara" | "orang_tua" | "teman" | "lainnya";

/** Orang lain yang tinggal sekamar dengan penanggung jawab kontrak (penghuni yang ditagih). */
export interface Occupant {
  id: string;
  name: string;
  phone: string | null;
  relation: OccupantRelation;
  ktp: IdentityCard;
}

export interface OccupantInput {
  name: string;
  phone?: string | null;
  relation: OccupantRelation;
  ktp: IdentityCard;
}

export interface Lease {
  id: string;
  room_id: string;
  room_code: string;
  tenant_id: string;
  tenant_name: string;
  start_date: ISODate;
  end_date: ISODate | null;
  monthly_rent: Money;
  deposit: Money;
  due_day: number;
  status: LeaseStatus;
  charges: LeaseCharge[];
  /** Penghuni lain di kamar ini, selain penanggung jawab. */
  occupants: Occupant[];
  /** Kapasitas kamar (orang), termasuk penanggung jawab. */
  room_capacity: number;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  occupation: string;
  emergency_contact: string;
  ktp: IdentityCard | null;
  active_lease: Lease | null;
  arrears: Money;
}

export interface Room {
  id: string;
  code: string;
  floor: number;
  type_name: string;
  monthly_price: Money;
  status: RoomStatus;
  /** Maksimal orang di kamar ini. */
  capacity: number;
  /** Jumlah orang yang tinggal sekarang (penanggung jawab + penghuni lain). */
  occupant_count: number;
  tenant_name: string | null;
  device_key: string;
  power_online: boolean;
}

export interface PowerDevice {
  id: string;
  room_code: string;
  device_key: string;
  desired_state: "on" | "off";
  reported_state: "on" | "off";
  online: boolean;
  last_seen_at: ISODateTime;
  auto_cutoff: boolean;
}

export interface PowerEvent {
  id: string;
  room_code: string;
  state: "on" | "off";
  reason: string;
  actor: string;
  created_at: ISODateTime;
  queued: boolean;
}

export interface Door {
  id: string;
  name: string;
  room_code: string | null;
  external_lock_id: string;
  online: boolean;
  battery_percent: number | null;
}

export type AccessMethod = "app" | "card" | "pin" | "fingerprint" | "unknown";

export interface AccessLog {
  id: string;
  door_id: string;
  door_name: string;
  actor_name: string;
  method: AccessMethod;
  success: boolean;
  source: "sikost" | "seyven_sync";
  occurred_at: ISODateTime;
}

export type TicketStatus = "new" | "in_progress" | "done" | "rejected";
export type TicketPriority = "normal" | "urgent";

export interface TicketComment {
  id: string;
  author: string;
  body: string;
  created_at: ISODateTime;
}

export interface Ticket {
  id: string;
  room_code: string;
  tenant_name: string | null;
  category: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  created_at: ISODateTime;
  comments: TicketComment[];
  cost: Money | null;
  cost_to: "property" | "tenant" | null;
}

export interface Expense {
  id: string;
  category: string;
  amount: Money;
  date: ISODate;
  note: string;
}

export interface MonthlyReport {
  month: string;
  income: Money;
  expense: Money;
  net: Money;
  receivables: Money;
  expense_by_category: { category: string; amount: Money }[];
  history: { month: string; income: Money; expense: Money }[];
}

export interface BankAccount {
  bank: string;
  number: string;
  holder: string;
}

export interface Settings {
  name: string;
  address: string;
  default_due_day: number;
  invoice_lead_days: number;
  grace_days: number;
  cutoff_enabled: boolean;
  cutoff_time: string; // HH:mm
  late_fee: { mode: "per_day"; amount: Money; max: Money };
  reminders_days: number[];
  bank_accounts: BankAccount[];
  floor_plan: FloorPlanFloor[];
  devices: DeviceFeatures;
}

export interface ApiErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}
