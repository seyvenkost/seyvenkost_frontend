/**
 * Database dummy di memori untuk mode VITE_MOCK=1.
 * Skenario mengikuti docs/13-TESTING.md §4 dan prototipe docs/design/SiKost.html:
 * 01–03 lunas · 04 terlambat 5 hari & listrik diputus · 05 jatuh tempo 12 Des · 06 bukti menunggu ·
 * 07 lunas, relay offline · 08 kosong · 09 terlambat 2 hari · 10 perbaikan.
 * Data hilang saat halaman dimuat ulang (sengaja; tidak ada penyimpanan).
 */
import type {
  AccessMethod,
  BankAccount,
  FloorPlanFloor,
  InvoiceItem,
  InvoiceStatus,
  LeaseCharge,
  LeaseStatus,
  PaymentMethod,
  PaymentStatus,
  RoomStatus,
  Settings,
  TicketComment,
  TicketPriority,
  TicketStatus,
} from "@/api/types";
import { addDays } from "@/lib/date";

/** Tanggal simulasi. Semua "hari ini" di mode mock memakai tanggal ini. */
export const MOCK_TODAY = "2026-12-10";

/** "2026-12-10", "08:05" (WIB) → "2026-12-10T01:05:00.000Z" */
export function wib(date: string, time = "00:00"): string {
  return new Date(`${date}T${time}:00+07:00`).toISOString();
}

export interface DbRoom {
  id: string;
  code: string;
  floor: number;
  type_name: string;
  monthly_price: number;
  status: RoomStatus;
}
export interface DbTenant {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  occupation: string;
  emergency_contact: string;
}
export interface DbLease {
  id: string;
  room_code: string;
  tenant_id: string;
  start_date: string;
  end_date: string | null;
  monthly_rent: number;
  deposit: number;
  due_day: number;
  status: LeaseStatus;
  charges: LeaseCharge[];
  hold: { until_date: string; reason: string } | null;
}
export interface DbInvoice {
  id: string;
  number: string;
  lease_id: string;
  period: string;
  issue_date: string;
  due_date: string;
  items: InvoiceItem[];
  paid_amount: number;
  status: InvoiceStatus;
  paid_at: string | null;
  void_reason: string | null;
}
export interface DbPayment {
  id: string;
  invoice_id: string;
  method: PaymentMethod;
  amount: number;
  paid_at: string;
  sender_bank: string | null;
  sender_name: string | null;
  status: PaymentStatus;
  proof_url: string | null;
  reject_reason: string | null;
  receipt_number: string | null;
  verified_at: string | null;
  verified_by: string | null;
}
export interface DbPower {
  room_code: string;
  device_key: string;
  desired: "on" | "off";
  reported: "on" | "off";
  online: boolean;
  auto: boolean;
  since: string | null;
  last_seen_at: string;
}
export interface DbPowerEvent {
  id: string;
  room_code: string;
  state: "on" | "off";
  reason: string;
  actor: string;
  created_at: string;
  queued: boolean;
}
export interface DbDoor {
  id: string;
  name: string;
  room_code: string | null;
  external_lock_id: string;
  online: boolean;
  battery_percent: number | null;
}
export interface DbAccessLog {
  id: string;
  door_id: string;
  actor_name: string;
  method: AccessMethod;
  success: boolean;
  source: "sikost" | "seyven_sync";
  occurred_at: string;
}
export interface DbTicket {
  id: string;
  room_code: string;
  tenant_id: string | null;
  category: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  created_at: string;
  comments: TicketComment[];
  cost: number | null;
  cost_to: "property" | "tenant" | null;
}
export interface DbExpense {
  id: string;
  category: string;
  amount: number;
  date: string;
  note: string;
}
export interface DbActivity {
  id: string;
  text: string;
  at: string;
}

export interface Db {
  rooms: DbRoom[];
  tenants: DbTenant[];
  leases: DbLease[];
  invoices: DbInvoice[];
  payments: DbPayment[];
  power: DbPower[];
  powerEvents: DbPowerEvent[];
  doors: DbDoor[];
  accessLogs: DbAccessLog[];
  tickets: DbTicket[];
  expenses: DbExpense[];
  activity: DbActivity[];
  settings: Settings;
  seq: Record<string, number>;
}

let counter = 1000;
export const newId = (prefix: string) => `${prefix}${++counter}`;

const FLOOR_PLAN: FloorPlanFloor[] = [
  {
    floor: 1,
    top: ["01", "02", "03"],
    bottom: ["04", "05"],
    utility: "Kamar mandi bersama dan ruang penjaga",
    stairs: "Tangga ke lantai 2",
  },
  { floor: 2, top: ["06", "07", "08"], bottom: ["09", "10"], utility: "Jemuran dan dapur bersama", stairs: "Tangga turun" },
];

const BANK: BankAccount = { bank: "BCA", number: "1234567890", holder: "Lavinia" };

/** Gambar bukti transfer palsu (SVG) untuk antrean verifikasi. */
export function proofImage(name: string, amount: string, bank: string, when: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="#F4F6F8"/><rect width="360" height="90" fill="#2F5DA8"/><text x="24" y="54" font-family="sans-serif" font-size="20" fill="#fff" font-weight="700">${bank} mobile</text><text x="180" y="150" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#3B8B5A" font-weight="700">Transfer berhasil</text><text x="180" y="200" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#1F2A28" font-weight="700">${amount}</text><g font-family="sans-serif" font-size="14" fill="#55606A"><text x="28" y="270">Dari</text><text x="332" y="270" text-anchor="end" fill="#1F2A28">${name}</text><text x="28" y="310">Ke</text><text x="332" y="310" text-anchor="end" fill="#1F2A28">${BANK.bank} ${BANK.number}</text><text x="28" y="350">Penerima</text><text x="332" y="350" text-anchor="end" fill="#1F2A28">${BANK.holder.toUpperCase()}</text><text x="28" y="390">Waktu</text><text x="332" y="390" text-anchor="end" fill="#1F2A28">${when}</text></g><text x="180" y="600" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#9AA39F">Contoh data dummy</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

function seed(): Db {
  const rooms: DbRoom[] = (
    [
      ["01", 1, "Standar AC", 1200000],
      ["02", 1, "Standar AC", 1200000],
      ["03", 1, "Besar, KM dalam", 1450000],
      ["04", 1, "Standar AC", 1200000],
      ["05", 1, "Standar AC", 1200000],
      ["06", 2, "Standar kipas", 1100000],
      ["07", 2, "Standar AC", 1200000],
      ["08", 2, "Standar AC", 1200000],
      ["09", 2, "Standar AC", 1150000],
      ["10", 2, "Besar, KM dalam", 1450000],
    ] as const
  ).map(([code, floor, type_name, monthly_price]) => ({
    id: `r${code}`,
    code,
    floor,
    type_name,
    monthly_price,
    status: "vacant" as RoomStatus,
  }));

  const T = (id: string, name: string, phone: string, occupation: string, emergency = ""): DbTenant => ({
    id,
    name,
    phone,
    email: null,
    occupation,
    emergency_contact: emergency,
  });
  const tenants = [
    T("t1", "Dewi Anggraini", "+6281211110001", "Mahasiswi BINUS", "Ibu Ratna, +628129990001"),
    T("t2", "Fajar Nugroho", "+6281211110002", "Karyawan swasta"),
    T("t3", "Sinta Purnama", "+6281211110003", "Perawat"),
    T("t4", "Rina Maharani", "+6281211110004", "Mahasiswi", "Bapak Hendra, +628129990004"),
    T("t5", "Bagas Pratama", "+6281211110005", "Mahasiswa"),
    T("t6", "Nadia Putri", "+6281211110006", "Desainer"),
    T("t7", "Yoga Saputra", "+6281211110007", "Karyawan swasta"),
    T("t9", "Kevin Halim", "+6281211110009", "Mahasiswa"),
    T("t10", "Laras Wening", "+6281211110010", "Karyawan swasta"),
  ];

  const L = (
    id: string,
    room: string,
    tid: string,
    start: string,
    rent: number,
    dueDay: number,
    deposit: number,
    charges: LeaseCharge[] = [],
  ): DbLease => ({
    id,
    room_code: room,
    tenant_id: tid,
    start_date: start,
    end_date: null,
    monthly_rent: rent,
    deposit,
    due_day: dueDay,
    status: "active",
    charges,
    hold: null,
  });
  const leases = [
    L("l1", "01", "t1", "2025-08-01", 1200000, 1, 500000),
    L("l2", "02", "t2", "2026-03-03", 1200000, 3, 500000),
    L("l3", "03", "t3", "2025-01-01", 1450000, 1, 600000),
    L("l4", "04", "t4", "2026-06-05", 1200000, 5, 500000, [{ label: "Listrik flat", amount: 100000 }]),
    L("l5", "05", "t5", "2026-09-12", 1200000, 12, 500000),
    L("l6", "06", "t6", "2026-02-10", 1100000, 10, 500000),
    L("l7", "07", "t7", "2026-05-05", 1200000, 5, 500000),
    L("l9", "09", "t9", "2026-10-08", 1150000, 8, 500000, [{ label: "Listrik flat", amount: 80000 }]),
  ];
  for (const l of leases) rooms.find((r) => r.code === l.room_code)!.status = "occupied";
  rooms.find((r) => r.code === "10")!.status = "maintenance";

  const seq: Record<string, number> = {};
  const nextNumber = (kind: "INV" | "KW", period: string) => {
    const key = `${kind}-${period.slice(0, 7)}`;
    seq[key] = (seq[key] ?? 0) + 1;
    const [y, m] = period.split("-");
    return `${kind}/${y}/${m}/${pad(seq[key], 4)}`;
  };

  const invoices: DbInvoice[] = [];
  const payments: DbPayment[] = [];
  const monthName = ["", "", "", "", "", "", "", "", "September", "Oktober", "November", "Desember"];

  // Riwayat 3 bulan terakhir (Sep–Nov): lunas tepat waktu
  for (const [month, label] of [
    ["09", monthName[8]],
    ["10", monthName[9]],
    ["11", monthName[10]],
  ] as const) {
    for (const l of leases) {
      const due = `2026-${month}-${pad(l.due_day)}`;
      if (due < l.start_date) continue;
      const items: InvoiceItem[] = [
        { id: newId("it"), kind: "rent", label: `Sewa kamar ${label}`, amount: l.monthly_rent },
        ...l.charges.map((c) => ({ id: newId("it"), kind: "fixed" as const, label: c.label, amount: c.amount })),
      ];
      const total = items.reduce((a, b) => a + b.amount, 0);
      const inv: DbInvoice = {
        id: newId("i"),
        number: nextNumber("INV", `2026-${month}-01`),
        lease_id: l.id,
        period: `2026-${month}-01`,
        issue_date: `2026-${month}-01`,
        due_date: due,
        items,
        paid_amount: total,
        status: "paid",
        paid_at: due,
        void_reason: null,
      };
      invoices.push(inv);
      const tenant = tenants.find((t) => t.id === l.tenant_id)!;
      payments.push({
        id: newId("p"),
        invoice_id: inv.id,
        method: l.room_code === "02" ? "cash" : "transfer",
        amount: total,
        paid_at: wib(due, "09:00"),
        sender_bank: l.room_code === "02" ? null : "BCA",
        sender_name: tenant.name.toUpperCase(),
        status: "verified",
        proof_url: null,
        reject_reason: null,
        receipt_number: nextNumber("KW", due),
        verified_at: wib(due, "10:00"),
        verified_by: "Lavinia",
      });
    }
  }

  // Desember (skenario utama)
  const dec = (
    room: string,
    due: string,
    extra: InvoiceItem[] = [],
    paid = false,
  ): DbInvoice => {
    const l = leases.find((x) => x.room_code === room)!;
    const items: InvoiceItem[] = [
      { id: newId("it"), kind: "rent", label: "Sewa kamar Desember", amount: l.monthly_rent },
      ...l.charges.map((c) => ({ id: newId("it"), kind: "fixed" as const, label: c.label, amount: c.amount })),
      ...extra,
    ];
    const total = items.reduce((a, b) => a + b.amount, 0);
    const inv: DbInvoice = {
      id: `i${room}`,
      number: nextNumber("INV", "2026-12-01"),
      lease_id: l.id,
      period: "2026-12-01",
      issue_date: addDays(due, -7),
      due_date: due,
      items,
      paid_amount: paid ? total : 0,
      status: paid ? "paid" : "unpaid",
      paid_at: null,
      void_reason: null,
    };
    invoices.push(inv);
    return inv;
  };
  const lateFee = (amount: number): InvoiceItem => ({
    id: newId("it"),
    kind: "late_fee",
    label: "Denda keterlambatan",
    amount,
  });

  const i01 = dec("01", "2026-12-01", [], true);
  const i02 = dec("02", "2026-12-03", [], true);
  const i03 = dec("03", "2026-12-01", [], true);
  const i04 = dec("04", "2026-12-05", [lateFee(50000)]);
  dec("05", "2026-12-12");
  const i06 = dec("06", "2026-12-10");
  const i07 = dec("07", "2026-12-05", [], true);
  dec("09", "2026-12-08", [lateFee(20000)]);

  const P = (
    inv: DbInvoice,
    method: PaymentMethod,
    amount: number,
    date: string,
    time: string,
    bank: string | null,
    sender: string,
    status: PaymentStatus,
    extra: Partial<DbPayment> = {},
  ): DbPayment => {
    const p: DbPayment = {
      id: newId("p"),
      invoice_id: inv.id,
      method,
      amount,
      paid_at: wib(date, time),
      sender_bank: bank,
      sender_name: sender,
      status,
      proof_url: null,
      reject_reason: null,
      receipt_number: status === "verified" ? nextNumber("KW", date) : null,
      verified_at: status === "verified" ? wib(date, time) : null,
      verified_by: status === "verified" ? "Lavinia" : null,
      ...extra,
    };
    if (status === "verified") inv.paid_at = date;
    payments.push(p);
    return p;
  };
  P(i03, "transfer", 1450000, "2026-12-01", "19:20", "Mandiri", "SINTA PURNAMA", "verified");
  P(i01, "transfer", 1200000, "2026-12-02", "08:02", "BCA", "DEWI ANGGRAINI", "verified");
  P(i02, "cash", 1200000, "2026-12-04", "16:30", null, "Fajar Nugroho", "verified", { verified_by: "Pak Darto" });
  P(i07, "transfer", 1200000, "2026-12-05", "12:11", "BRI", "YOGA SAPUTRA", "verified");
  P(i04, "transfer", 1350000, "2026-12-07", "21:40", "BCA", "RINA MAHARANI", "rejected", {
    reject_reason: "Dana belum masuk ke rekening.",
  });
  P(i06, "transfer", 1100000, "2026-12-10", "08:05", "BCA", "NADIA PUTRI A", "pending", {
    id: "p-nadia",
    proof_url: proofImage("NADIA PUTRI A", "Rp1.100.000", "BCA", "10 Des 2026 08:05"),
  });

  const power: DbPower[] = rooms.map((r) => ({
    room_code: r.code,
    device_key: `relay-${r.code}`,
    desired: "on",
    reported: "on",
    online: true,
    auto: true,
    since: null,
    last_seen_at: wib(MOCK_TODAY, "09:58"),
  }));
  const pw = (c: string) => power.find((p) => p.room_code === c)!;
  Object.assign(pw("04"), { desired: "off", reported: "off", since: wib("2026-12-09", "10:00") });
  Object.assign(pw("07"), { online: false, last_seen_at: wib("2026-12-09", "22:14") });
  Object.assign(pw("08"), { desired: "off", reported: "off", since: wib("2026-11-02", "09:00") });
  Object.assign(pw("10"), { desired: "off", reported: "off", since: wib("2026-11-28", "09:00") });

  const doors: DbDoor[] = [
    { id: "dfront", name: "Pintu depan", room_code: null, external_lock_id: "32497300", online: true, battery_percent: 78 },
    ...rooms.map((r, i) => ({
      id: `d${r.code}`,
      name: `Kamar ${r.code}`,
      room_code: r.code,
      external_lock_id: String(32497310 + i),
      online: r.code !== "10",
      battery_percent: r.code === "05" ? 15 : 60 + ((i * 7) % 35),
    })),
  ];

  const A = (door: string, actor: string, method: AccessMethod, date: string, time: string, source: "sikost" | "seyven_sync" = "seyven_sync", success = true): DbAccessLog => ({
    id: newId("a"),
    door_id: door,
    actor_name: actor,
    method,
    success,
    source,
    occurred_at: wib(date, time),
  });
  const accessLogs: DbAccessLog[] = [
    A("d04", "Rina Maharani", "app", "2026-12-10", "07:42", "sikost"),
    A("dfront", "Rina Maharani", "app", "2026-12-10", "07:40", "sikost"),
    A("d06", "Nadia Putri", "pin", "2026-12-10", "07:15"),
    A("dfront", "Kevin Halim", "card", "2026-12-09", "23:05"),
    A("d09", "Kevin Halim", "card", "2026-12-09", "23:06"),
    A("d04", "Rina Maharani", "app", "2026-12-09", "18:30", "sikost"),
    A("d03", "Tidak dikenal", "pin", "2026-12-09", "14:12", "seyven_sync", false),
    A("d01", "Dewi Anggraini", "fingerprint", "2026-12-09", "08:01"),
  ];

  const tickets: DbTicket[] = [
    {
      id: "k1",
      room_code: "03",
      tenant_id: "t3",
      category: "AC",
      title: "AC menetes ke kasur",
      description: "Air menetes dari unit AC sejak tadi pagi.",
      priority: "urgent",
      status: "new",
      created_at: wib("2026-12-10", "07:30"),
      comments: [],
      cost: null,
      cost_to: null,
    },
    {
      id: "k3",
      room_code: "09",
      tenant_id: "t9",
      category: "Air",
      title: "Kran wastafel menetes",
      description: "Menetes terus walau sudah ditutup rapat.",
      priority: "normal",
      status: "in_progress",
      created_at: wib("2026-12-08", "19:10"),
      comments: [{ id: "c1", author: "Pak Darto", body: "Saya cek besok pagi.", created_at: wib("2026-12-08", "20:00") }],
      cost: null,
      cost_to: null,
    },
    {
      id: "k2",
      room_code: "05",
      tenant_id: "t5",
      category: "Listrik",
      title: "Lampu kamar mandi mati",
      description: "",
      priority: "normal",
      status: "done",
      created_at: wib("2026-12-03", "18:00"),
      comments: [{ id: "c2", author: "Lavinia", body: "Lampu sudah diganti.", created_at: wib("2026-12-04", "10:00") }],
      cost: 35000,
      cost_to: "property",
    },
  ];

  const E = (category: string, amount: number, date: string, note: string): DbExpense => ({
    id: newId("e"),
    category,
    amount,
    date,
    note,
  });
  const expenses = [
    E("Kebersihan", 250000, "2026-12-01", "Gaji kebersihan mingguan"),
    E("Listrik PLN", 750000, "2026-12-03", "Token listrik area bersama"),
    E("Perbaikan", 150000, "2026-12-06", "Ganti kran wastafel"),
    E("Kebersihan", 1000000, "2026-11-30", "Gaji kebersihan November"),
    E("Listrik PLN", 820000, "2026-11-03", "Token listrik area bersama"),
    E("Internet", 450000, "2026-11-05", "Wi-Fi bulanan"),
    E("Air", 300000, "2026-11-10", "Tagihan PDAM"),
    E("Kebersihan", 1000000, "2026-10-31", "Gaji kebersihan Oktober"),
    E("Listrik PLN", 790000, "2026-10-03", "Token listrik area bersama"),
    E("Internet", 450000, "2026-10-05", "Wi-Fi bulanan"),
    E("Perbaikan", 600000, "2026-10-18", "Servis pompa air"),
    E("Kebersihan", 1000000, "2026-09-30", "Gaji kebersihan September"),
    E("Internet", 450000, "2026-09-05", "Wi-Fi bulanan"),
  ];

  const powerEvents: DbPowerEvent[] = [
    {
      id: newId("pe"),
      room_code: "04",
      state: "off",
      reason: "Terlambat lewat masa tenggang",
      actor: "Sistem",
      created_at: wib("2026-12-09", "10:00"),
      queued: false,
    },
  ];

  const activity: DbActivity[] = [
    { id: newId("ac"), text: "Nadia (06) mengirim bukti transfer Rp1.100.000", at: wib("2026-12-10", "08:05") },
    { id: newId("ac"), text: "Sinta (03) melaporkan: AC menetes ke kasur", at: wib("2026-12-10", "07:30") },
    { id: newId("ac"), text: "Sistem memutus listrik kamar 04 (terlambat 4 hari)", at: wib("2026-12-09", "10:00") },
    { id: newId("ac"), text: "Peringatan pemutusan terkirim ke Kevin (09)", at: wib("2026-12-09", "08:00") },
    { id: newId("ac"), text: "Bukti transfer Rina (04) ditolak: dana belum masuk", at: wib("2026-12-08", "07:50") },
  ];

  const settings: Settings = {
    name: "Kost Lavinia",
    address: "Jl. Kemanggisan Raya 12, Jakarta Barat",
    default_due_day: 5,
    invoice_lead_days: 7,
    grace_days: 3,
    cutoff_enabled: true,
    cutoff_time: "10:00",
    late_fee: { mode: "per_day", amount: 10000, max: 100000 },
    reminders_days: [-3, -1, 0, 1],
    bank_accounts: [BANK],
    floor_plan: FLOOR_PLAN,
  };

  return {
    rooms,
    tenants,
    leases,
    invoices,
    payments,
    power,
    powerEvents,
    doors,
    accessLogs,
    tickets,
    expenses,
    activity,
    settings,
    seq,
  };
}

export let db: Db = seed();

/** Kembalikan data dummy ke awal (dipakai test). */
export function resetDb(): void {
  db = seed();
}

export function nextNumber(kind: "INV" | "KW", isoDate: string): string {
  const key = `${kind}-${isoDate.slice(0, 7)}`;
  db.seq[key] = (db.seq[key] ?? 0) + 1;
  const [y, m] = isoDate.split("-");
  return `${kind}/${y}/${m}/${pad(db.seq[key], 4)}`;
}
