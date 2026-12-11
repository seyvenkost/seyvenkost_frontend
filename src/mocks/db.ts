/**
 * Database dummy di memori untuk mode VITE_MOCK=1.
 * Skenario mengikuti docs/13-TESTING.md §4 dan prototipe docs/design/SiKost.html:
 * 01–03 lunas · 04 terlambat 5 hari & listrik diputus · 05 jatuh tempo 12 Des · 06 bukti menunggu ·
 * 07 lunas, relay offline · 08 kosong · 09 terlambat 2 hari · 10 perbaikan.
 * Ada 4 kost: Kost Lavinia (pintu & listrik digital, skenario di atas) dan 3 kost administrasi
 * (Melati, Kenanga, Anggrek) tanpa perangkat. `db` selalu menunjuk kost yang sedang dipilih.
 * Data hilang saat halaman dimuat ulang (sengaja; tidak ada penyimpanan).
 */
import type {
  AccessMethod,
  BankAccount,
  FloorPlanFloor,
  Gender,
  IdentityCard,
  InvoiceItem,
  InvoiceStatus,
  LeaseCharge,
  LeaseStatus,
  Occupant,
  OccupantRelation,
  PaymentMethod,
  PaymentStatus,
  Permission,
  PropertyAccess,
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
  capacity: number;
}
export interface DbTenant {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  occupation: string;
  emergency_contact: string;
  ktp: IdentityCard | null;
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
  occupants: Occupant[];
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
  {
    floor: 2,
    top: ["06", "07", "08"],
    bottom: ["09", "10"],
    utility: "Jemuran dan dapur bersama",
    stairs: "Tangga turun",
  },
];

const BANK: BankAccount = { bank: "BCA", number: "1234567890", holder: "Lavinia" };

/** Gambar bukti transfer palsu (SVG) untuk antrean verifikasi. */
export function proofImage(name: string, amount: string, bank: string, when: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="#F4F6F8"/><rect width="360" height="90" fill="#2F5DA8"/><text x="24" y="54" font-family="sans-serif" font-size="20" fill="#fff" font-weight="700">${bank} mobile</text><text x="180" y="150" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#3B8B5A" font-weight="700">Transfer berhasil</text><text x="180" y="200" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#1F2A28" font-weight="700">${amount}</text><g font-family="sans-serif" font-size="14" fill="#55606A"><text x="28" y="270">Dari</text><text x="332" y="270" text-anchor="end" fill="#1F2A28">${name}</text><text x="28" y="310">Ke</text><text x="332" y="310" text-anchor="end" fill="#1F2A28">${BANK.bank} ${BANK.number}</text><text x="28" y="350">Penerima</text><text x="332" y="350" text-anchor="end" fill="#1F2A28">${BANK.holder.toUpperCase()}</text><text x="28" y="390">Waktu</text><text x="332" y="390" text-anchor="end" fill="#1F2A28">${when}</text></g><text x="180" y="600" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#9AA39F">Contoh data dummy</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** Kamar besar muat 3 orang, kamar standar 2. */
const capacityOf = (type: string) => (/besar|keluarga/i.test(type) ? 3 : 2);

/* ---------- data KTP dummy ---------- */

const FEMALE = new Set(
  "Dewi Sinta Rina Nadia Laras Putri Maya Ayu Citra Intan Kirana Mega Nanda Rara Tia Vina Alya Lina Hana Sari".split(
    " ",
  ),
);
const PLACES = [
  "Jakarta",
  "Bandung",
  "Bogor",
  "Semarang",
  "Surabaya",
  "Medan",
  "Yogyakarta",
  "Palembang",
  "Makassar",
  "Malang",
];
const STREETS = [
  "Jl. Kemuning",
  "Jl. Cempaka",
  "Jl. Flamboyan",
  "Jl. Mawar",
  "Jl. Dahlia",
  "Jl. Teratai",
  "Jl. Seroja",
];

/** Gambar kartu identitas palsu (SVG), jelas bertanda contoh. */
export function idCardImage(name: string, nik: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="428" height="270" viewBox="0 0 428 270"><rect width="428" height="270" rx="16" fill="#dfe8f3"/><rect width="428" height="44" rx="16" fill="#9bb6d6"/><rect y="28" width="428" height="16" fill="#9bb6d6"/><text x="20" y="29" font-family="sans-serif" font-size="14" font-weight="700" fill="#15213b">KARTU IDENTITAS · CONTOH DATA DUMMY</text><g font-family="monospace" font-size="15" fill="#15213b"><text x="20" y="80">NIK  ${nik}</text></g><g font-family="sans-serif" font-size="13" fill="#2b3a55"><text x="20" y="112">Nama</text><text x="96" y="112" font-weight="700">${name.toUpperCase()}</text><text x="20" y="138">Status</text><text x="96" y="138">Bukan dokumen asli</text></g><rect x="318" y="66" width="88" height="112" rx="8" fill="#c3d2e6"/><circle cx="362" cy="106" r="20" fill="#9bb6d6"/><rect x="334" y="134" width="56" height="34" rx="17" fill="#9bb6d6"/><text x="214" y="246" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#5b6475">Contoh untuk mode dummy SiKost</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** NIK dummy yang lolos validasi: wilayah + DDMMYY (perempuan DD+40) + nomor urut. */
function dummyNik(region: string, birth: string, gender: Gender, n: number): string {
  const [y, m, d] = birth.split("-");
  const dd = Number(d) + (gender === "P" ? 40 : 0);
  return `${region}${pad(dd)}${m}${y.slice(2)}${pad(n, 4)}`;
}

function dummyKtp(
  name: string,
  region: string,
  i: number,
  opts: { birth?: string; gender?: Gender; photo?: boolean } = {},
): IdentityCard {
  const gender = opts.gender ?? (FEMALE.has(name.split(" ")[0]) ? "P" : "L");
  const birth =
    opts.birth ?? `${1994 + ((i * 3) % 11)}-${pad(1 + ((i * 5) % 12))}-${pad(1 + ((i * 7) % 27))}`;
  const nik = dummyNik(region, birth, gender, 1 + i);
  return {
    nik,
    full_name: name.toUpperCase(),
    birth_place: PLACES[i % PLACES.length],
    birth_date: birth,
    gender,
    address: `${STREETS[i % STREETS.length]} No. ${3 + ((i * 4) % 40)}, RT 0${1 + (i % 9)}/RW 0${1 + (i % 5)}, ${PLACES[(i + 3) % PLACES.length]}`,
    photo_url: opts.photo === false ? null : idCardImage(name, nik),
  };
}

interface ExtraOccupant {
  room: string;
  name: string;
  relation: OccupantRelation;
  phone?: string;
  birth?: string;
  gender?: Gender;
  photo?: boolean;
}

/**
 * Lengkapi kost dengan data KTP penghuni dan orang sekamar.
 * `missingKtp`: penghuni lama yang KTP-nya belum diinput (supaya terlihat di daftar).
 */
function withIdentity(d: Db, region: string, extras: ExtraOccupant[], missingKtp: string[] = []): Db {
  d.tenants.forEach((t, i) => {
    t.ktp = missingKtp.includes(t.id) ? null : dummyKtp(t.name, region, i);
  });
  extras.forEach((x, j) => {
    const l = d.leases.find((le) => le.room_code === x.room && le.status === "active");
    if (!l) return;
    l.occupants.push({
      id: newId("oc"),
      name: x.name,
      phone: x.phone ?? null,
      relation: x.relation,
      ktp: dummyKtp(x.name, region, 50 + j, { birth: x.birth, gender: x.gender, photo: x.photo }),
    });
  });
  return d;
}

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
    capacity: capacityOf(type_name),
  }));

  const T = (id: string, name: string, phone: string, occupation: string, emergency = ""): DbTenant => ({
    id,
    name,
    phone,
    email: null,
    occupation,
    emergency_contact: emergency,
    ktp: null,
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
    occupants: [],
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
        ...l.charges.map((c) => ({
          id: newId("it"),
          kind: "fixed" as const,
          label: c.label,
          amount: c.amount,
        })),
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
  const dec = (room: string, due: string, extra: InvoiceItem[] = [], paid = false): DbInvoice => {
    const l = leases.find((x) => x.room_code === room)!;
    const items: InvoiceItem[] = [
      { id: newId("it"), kind: "rent", label: "Sewa kamar Desember", amount: l.monthly_rent },
      ...l.charges.map((c) => ({
        id: newId("it"),
        kind: "fixed" as const,
        label: c.label,
        amount: c.amount,
      })),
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
  P(i02, "cash", 1200000, "2026-12-04", "16:30", null, "Fajar Nugroho", "verified", {
    verified_by: "Pak Darto",
  });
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
    {
      id: "dfront",
      name: "Pintu depan",
      room_code: null,
      external_lock_id: "32497300",
      online: true,
      battery_percent: 78,
    },
    ...rooms.map((r, i) => ({
      id: `d${r.code}`,
      name: `Kamar ${r.code}`,
      room_code: r.code,
      external_lock_id: String(32497310 + i),
      online: r.code !== "10",
      battery_percent: r.code === "05" ? 15 : 60 + ((i * 7) % 35),
    })),
  ];

  const A = (
    door: string,
    actor: string,
    method: AccessMethod,
    date: string,
    time: string,
    source: "sikost" | "seyven_sync" = "seyven_sync",
    success = true,
  ): DbAccessLog => ({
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
      comments: [
        {
          id: "c1",
          author: "Pak Darto",
          body: "Saya cek besok pagi.",
          created_at: wib("2026-12-08", "20:00"),
        },
      ],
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
      comments: [
        { id: "c2", author: "Lavinia", body: "Lampu sudah diganti.", created_at: wib("2026-12-04", "10:00") },
      ],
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
    {
      id: newId("ac"),
      text: "Nadia (06) mengirim bukti transfer Rp1.100.000",
      at: wib("2026-12-10", "08:05"),
    },
    { id: newId("ac"), text: "Sinta (03) melaporkan: AC menetes ke kasur", at: wib("2026-12-10", "07:30") },
    {
      id: newId("ac"),
      text: "Sistem memutus listrik kamar 04 (terlambat 4 hari)",
      at: wib("2026-12-09", "10:00"),
    },
    { id: newId("ac"), text: "Peringatan pemutusan terkirim ke Kevin (09)", at: wib("2026-12-09", "08:00") },
    {
      id: newId("ac"),
      text: "Bukti transfer Rina (04) ditolak: dana belum masuk",
      at: wib("2026-12-08", "07:50"),
    },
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
    devices: { smart_door: true, smart_power: true },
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

/* ---------- kost administrasi (tanpa pintu & listrik digital) ---------- */

type RoomState = "paid" | "cash" | "due" | "late" | "pending" | "vacant" | "maint";

interface AdminKostConfig {
  name: string;
  address: string;
  bank: BankAccount;
  floors: {
    floor: number;
    rooms: [code: string, type: string, price: number, state: RoomState][];
    utility: string;
    stairs: string;
  }[];
  tenants: [name: string, occupation: string][];
  ticket?: { room: string; title: string; category: string; urgent?: boolean };
}

const DEC_DUE: Record<"paid" | "cash" | "due" | "late" | "pending", number> = {
  paid: 5,
  cash: 5,
  due: 15,
  late: 3,
  pending: 10,
};
const HISTORY: [string, string][] = [
  ["09", "September"],
  ["10", "Oktober"],
  ["11", "November"],
];

/** Kost administrasi: kamar, penghuni, kontrak, tagihan, pembayaran, kerusakan, pengeluaran. Tanpa perangkat. */
function seedAdminKost(cfg: AdminKostConfig): Db {
  const seq: Record<string, number> = {};
  const number = (kind: "INV" | "KW", date: string) => {
    const key = `${kind}-${date.slice(0, 7)}`;
    seq[key] = (seq[key] ?? 0) + 1;
    const [y, m] = date.split("-");
    return `${kind}/${y}/${m}/${pad(seq[key], 4)}`;
  };

  const rooms: DbRoom[] = [];
  const tenants: DbTenant[] = [];
  const leases: DbLease[] = [];
  const invoices: DbInvoice[] = [];
  const payments: DbPayment[] = [];
  let ti = 0;

  for (const f of cfg.floors) {
    for (const [code, type_name, monthly_price, state] of f.rooms) {
      rooms.push({
        id: `r${code}`,
        code,
        floor: f.floor,
        type_name,
        monthly_price,
        status: state === "vacant" ? "vacant" : state === "maint" ? "maintenance" : "occupied",
        capacity: capacityOf(type_name),
      });
      if (state === "vacant" || state === "maint") continue;
      const [name, occupation] = cfg.tenants[ti % cfg.tenants.length];
      const tid = `t${code}`;
      tenants.push({
        id: tid,
        name,
        phone: `+62812${pad(3300 + ti, 4)}${pad((ti * 37) % 10000, 4)}`,
        email: null,
        occupation,
        emergency_contact: "",
        ktp: null,
      });
      ti++;
      const dueDay = DEC_DUE[state];
      const lease: DbLease = {
        id: `l${code}`,
        room_code: code,
        tenant_id: tid,
        start_date: `2026-0${(ti % 5) + 1}-${pad(dueDay)}`,
        end_date: null,
        monthly_rent: monthly_price,
        deposit: 500000,
        due_day: dueDay,
        status: "active",
        charges: [],
        hold: null,
        occupants: [],
      };
      leases.push(lease);

      // Riwayat Sep–Nov: lunas
      for (const [month, label] of HISTORY) {
        const due = `2026-${month}-${pad(dueDay)}`;
        const items: InvoiceItem[] = [
          { id: newId("it"), kind: "rent", label: `Sewa kamar ${label}`, amount: monthly_price },
        ];
        const inv: DbInvoice = {
          id: newId("i"),
          number: number("INV", `2026-${month}-01`),
          lease_id: lease.id,
          period: `2026-${month}-01`,
          issue_date: addDays(due, -7),
          due_date: due,
          items,
          paid_amount: monthly_price,
          status: "paid",
          paid_at: due,
          void_reason: null,
        };
        invoices.push(inv);
        const cash = state === "cash";
        payments.push({
          id: newId("p"),
          invoice_id: inv.id,
          method: cash ? "cash" : "transfer",
          amount: monthly_price,
          paid_at: wib(due, "09:00"),
          sender_bank: cash ? null : cfg.bank.bank,
          sender_name: cash ? name : name.toUpperCase(),
          status: "verified",
          proof_url: null,
          reject_reason: null,
          receipt_number: number("KW", due),
          verified_at: wib(due, "10:00"),
          verified_by: "Lavinia",
        });
      }

      // Desember
      const due = `2026-12-${pad(dueDay)}`;
      const items: InvoiceItem[] = [
        { id: newId("it"), kind: "rent", label: "Sewa kamar Desember", amount: monthly_price },
      ];
      if (state === "late")
        items.push({ id: newId("it"), kind: "late_fee", label: "Denda keterlambatan", amount: 70000 });
      const totalDec = items.reduce((a, b) => a + b.amount, 0);
      const paid = state === "paid" || state === "cash";
      const inv: DbInvoice = {
        id: `i${code}`,
        number: number("INV", "2026-12-01"),
        lease_id: lease.id,
        period: "2026-12-01",
        issue_date: addDays(due, -7),
        due_date: due,
        items,
        paid_amount: paid ? totalDec : 0,
        status: paid ? "paid" : "unpaid",
        paid_at: paid ? due : null,
        void_reason: null,
      };
      invoices.push(inv);
      if (paid) {
        payments.push({
          id: newId("p"),
          invoice_id: inv.id,
          method: state === "cash" ? "cash" : "transfer",
          amount: totalDec,
          paid_at: wib(due, "11:20"),
          sender_bank: state === "cash" ? null : cfg.bank.bank,
          sender_name: state === "cash" ? name : name.toUpperCase(),
          status: "verified",
          proof_url: null,
          reject_reason: null,
          receipt_number: number("KW", due),
          verified_at: wib(due, "12:00"),
          verified_by: state === "cash" ? "Penjaga kost" : "Lavinia",
        });
      } else if (state === "pending") {
        payments.push({
          id: `p-${code}`,
          invoice_id: inv.id,
          method: "transfer",
          amount: totalDec,
          paid_at: wib(MOCK_TODAY, "07:48"),
          sender_bank: cfg.bank.bank,
          sender_name: name.toUpperCase(),
          status: "pending",
          proof_url: proofImage(name.toUpperCase(), formatRp(totalDec), cfg.bank.bank, "10 Des 2026 07:48"),
          reject_reason: null,
          receipt_number: null,
          verified_at: null,
          verified_by: null,
        });
      }
    }
  }

  const floor_plan: FloorPlanFloor[] = cfg.floors.map((f) => {
    const codes = f.rooms.map((r) => r[0]);
    const bottom = codes.slice(3, 6);
    return {
      floor: f.floor,
      top: codes.slice(0, 3),
      bottom,
      utility: bottom.length < 3 ? f.utility : "",
      stairs: f.stairs,
    };
  });

  const tickets: DbTicket[] = cfg.ticket
    ? [
        {
          id: "k1",
          room_code: cfg.ticket.room,
          tenant_id: `t${cfg.ticket.room}`,
          category: cfg.ticket.category,
          title: cfg.ticket.title,
          description: "",
          priority: cfg.ticket.urgent ? "urgent" : "normal",
          status: "new",
          created_at: wib("2026-12-09", "19:40"),
          comments: [],
          cost: null,
          cost_to: null,
        },
      ]
    : [];

  const E = (category: string, amount: number, date: string, note: string): DbExpense => ({
    id: newId("e"),
    category,
    amount,
    date,
    note,
  });
  const expenses: DbExpense[] = [];
  for (const m of ["09", "10", "11", "12"]) {
    expenses.push(E("Kebersihan", 600000, `2026-${m}-01`, "Gaji kebersihan"));
    expenses.push(E("Listrik PLN", 400000 + Number(m) * 10000, `2026-${m}-03`, "Token listrik area bersama"));
    if (m !== "12") expenses.push(E("Air", 200000, `2026-${m}-10`, "Tagihan PDAM"));
  }

  const late = leases.filter((l) => DEC_DUE.late === l.due_day);
  const activity: DbActivity[] = [
    ...payments
      .filter((p) => p.status === "pending")
      .map((p) => ({
        id: newId("ac"),
        text: `${p.sender_name} mengirim bukti transfer ${formatRp(p.amount)}`,
        at: p.paid_at,
      })),
    ...late.map((l) => ({
      id: newId("ac"),
      text: `Pengingat tagihan terkirim ke kamar ${l.room_code}`,
      at: wib("2026-12-09", "08:00"),
    })),
  ];

  return {
    rooms,
    tenants,
    leases,
    invoices,
    payments,
    // Kost tanpa listrik digital: baris power tetap ada (status "on") supaya bentuk data sama, tetapi UI menyembunyikannya.
    power: rooms.map((r) => ({
      room_code: r.code,
      device_key: "",
      desired: "on",
      reported: "on",
      online: true,
      auto: false,
      since: null,
      last_seen_at: wib(MOCK_TODAY, "00:00"),
    })),
    powerEvents: [],
    doors: [],
    accessLogs: [],
    tickets,
    expenses,
    activity,
    settings: {
      name: cfg.name,
      address: cfg.address,
      default_due_day: 5,
      invoice_lead_days: 7,
      grace_days: 3,
      cutoff_enabled: false,
      cutoff_time: "10:00",
      late_fee: { mode: "per_day", amount: 10000, max: 100000 },
      reminders_days: [-3, -1, 0, 1],
      bank_accounts: [cfg.bank],
      floor_plan,
      devices: { smart_door: false, smart_power: false },
    },
    seq,
  };
}

const formatRp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

/* ---------- daftar kost & pengguna web ---------- */

export const PROPERTY_IDS = ["prop-1", "prop-2", "prop-3", "prop-4"] as const;

function seedAll(): Record<string, Db> {
  return {
    "prop-1": withIdentity(
      seed(),
      "317305",
      [
        { room: "02", name: "Andi Nugroho", relation: "saudara", phone: "+6281211120002" },
        { room: "03", name: "Bayu Purnama", relation: "pasangan", phone: "+6281211120003" },
        // Anak: NIK dari Kartu Keluarga, belum punya KTP sendiri.
        {
          room: "03",
          name: "Alya Purnama",
          relation: "anak",
          birth: "2019-06-05",
          gender: "P",
          photo: false,
        },
      ],
      ["t9"],
    ),
    "prop-2": withIdentity(
      seedAdminKost({
        name: "Kost Melati",
        address: "Jl. Anggrek Cendrawasih 7, Palmerah",
        bank: { bank: "BCA", number: "1234567891", holder: "Lavinia" },
        floors: [
          {
            floor: 1,
            rooms: [
              ["A1", "Standar kipas", 950000, "paid"],
              ["A2", "Standar kipas", 950000, "paid"],
              ["A3", "Standar AC", 1100000, "late"],
              ["A4", "Standar AC", 1100000, "cash"],
              ["A5", "Standar kipas", 950000, "pending"],
            ],
            utility: "Kamar mandi bersama",
            stairs: "Tangga ke lantai 2",
          },
          {
            floor: 2,
            rooms: [
              ["B1", "Standar AC", 1100000, "paid"],
              ["B2", "Standar AC", 1100000, "due"],
              ["B3", "Standar kipas", 950000, "vacant"],
              ["B4", "Standar AC", 1100000, "paid"],
              ["B5", "Standar AC", 1100000, "paid"],
            ],
            utility: "Jemuran",
            stairs: "Tangga turun",
          },
        ],
        tenants: [
          ["Andi Wijaya", "Mahasiswa"],
          ["Putri Lestari", "Mahasiswi"],
          ["Rizky Ramadhan", "Karyawan swasta"],
          ["Maya Sari", "Kasir"],
          ["Hendra Gunawan", "Ojek daring"],
          ["Ayu Kartika", "Mahasiswi"],
          ["Bima Prakoso", "Karyawan swasta"],
          ["Citra Dewi", "Guru les"],
        ],
        ticket: { room: "A3", title: "Pintu lemari lepas", category: "Perabot" },
      }),
      "317306",
      [{ room: "B4", name: "Lina Kartika", relation: "teman", phone: "+6281233410004" }],
      ["tA5"],
    ),
    "prop-3": withIdentity(
      seedAdminKost({
        name: "Kost Kenanga",
        address: "Jl. Kebon Jeruk Indah 21, Kebon Jeruk",
        bank: { bank: "Mandiri", number: "1370012345678", holder: "Lavinia" },
        floors: [
          {
            floor: 1,
            rooms: [
              ["01", "Standar AC", 1300000, "paid"],
              ["02", "Standar AC", 1300000, "paid"],
              ["03", "Besar, KM dalam", 1600000, "paid"],
              ["04", "Standar AC", 1300000, "due"],
              ["05", "Standar AC", 1300000, "paid"],
              ["06", "Besar, KM dalam", 1600000, "late"],
            ],
            utility: "",
            stairs: "Tangga ke lantai 2",
          },
          {
            floor: 2,
            rooms: [
              ["07", "Standar AC", 1300000, "paid"],
              ["08", "Standar AC", 1300000, "maint"],
              ["09", "Standar AC", 1300000, "paid"],
              ["10", "Standar AC", 1300000, "paid"],
              ["11", "Standar AC", 1300000, "cash"],
            ],
            utility: "Dapur bersama",
            stairs: "Tangga turun",
          },
        ],
        tenants: [
          ["Galih Saputra", "Karyawan bank"],
          ["Intan Permata", "Perawat"],
          ["Joko Santoso", "Karyawan swasta"],
          ["Kirana Ayu", "Desainer"],
          ["Lukman Hakim", "Programmer"],
          ["Mega Utami", "Akuntan"],
          ["Nanda Pratiwi", "Mahasiswi S2"],
          ["Oki Firmansyah", "Karyawan swasta"],
          ["Rara Anindya", "Apoteker"],
        ],
        ticket: { room: "06", title: "Air kamar mandi tidak mengalir", category: "Air", urgent: true },
      }),
      "317307",
      [{ room: "03", name: "Hana Santoso", relation: "pasangan", phone: "+6281233420003" }],
    ),
    "prop-4": withIdentity(
      seedAdminKost({
        name: "Kost Anggrek",
        address: "Jl. Rawa Belong 3, Kemanggisan",
        bank: { bank: "BRI", number: "034501000123456", holder: "Lavinia" },
        floors: [
          {
            floor: 1,
            rooms: [
              ["1", "Standar kipas", 850000, "paid"],
              ["2", "Standar kipas", 850000, "paid"],
              ["3", "Standar kipas", 850000, "vacant"],
              ["4", "Standar kipas", 850000, "pending"],
              ["5", "Standar kipas", 850000, "late"],
              ["6", "Standar kipas", 850000, "paid"],
            ],
            utility: "",
            stairs: "Tangga ke dak jemuran",
          },
        ],
        tenants: [
          ["Satria Nugraha", "Mahasiswa"],
          ["Tia Rahmawati", "Mahasiswi"],
          ["Umar Faruq", "Mahasiswa"],
          ["Vina Melati", "Mahasiswi"],
          ["Wahyu Adi", "Mahasiswa"],
        ],
      }),
      "317308",
      [],
    ),
  };
}

export let dbs: Record<string, Db> = seedAll();
export let db: Db = dbs["prop-1"];
let currentPropertyId = "prop-1";

/** Pilih kost aktif untuk semua fungsi API dummy (backend nyata: header X-Property-Id). */
export function selectDb(propertyId: string): void {
  if (!dbs[propertyId]) return;
  currentPropertyId = propertyId;
  db = dbs[propertyId];
}

export function currentDbId(): string {
  return currentPropertyId;
}

/** Jalankan fungsi dengan kost tertentu sebagai kost aktif sementara (untuk ringkasan semua kost). */
export function withDb<T>(propertyId: string, fn: () => T): T {
  const prev = currentPropertyId;
  selectDb(propertyId);
  try {
    return fn();
  } finally {
    selectDb(prev);
  }
}

/** Pengguna web: 1 admin (semua kost) + staf dengan izin per kost. Sandi semua "password". */
export interface DbUser {
  id: string;
  name: string;
  email: string;
  role: "owner" | "staff";
  property_id: string;
  access: PropertyAccess[];
}

const ADMINISTRASI: Permission[] = [
  "payments.verify",
  "cash.record",
  "invoices.manage",
  "tenants.manage",
  "rooms.manage",
  "tickets.manage",
];

function seedUsers(): DbUser[] {
  return [
    {
      id: "u-owner",
      name: "Lavinia",
      email: "owner@sikost.test",
      role: "owner",
      property_id: "prop-1",
      access: [],
    },
    {
      id: "u-staff",
      name: "Pak Darto",
      email: "staff@sikost.test",
      role: "staff",
      property_id: "prop-1",
      access: [
        { property_id: "prop-1", permissions: [...ADMINISTRASI, "door.unlock"] },
        { property_id: "prop-2", permissions: [...ADMINISTRASI] },
      ],
    },
    {
      id: "u-sari",
      name: "Sari",
      email: "sari@sikost.test",
      role: "staff",
      property_id: "prop-3",
      access: [
        {
          property_id: "prop-3",
          permissions: ["payments.verify", "cash.record", "tenants.manage", "tickets.manage"],
        },
      ],
    },
  ];
}

export let users: DbUser[] = seedUsers();

/** Kembalikan data dummy ke awal (dipakai test). */
export function resetDb(): void {
  dbs = seedAll();
  users = seedUsers();
  selectDb("prop-1");
}

export function nextNumber(kind: "INV" | "KW", isoDate: string): string {
  const key = `${kind}-${isoDate.slice(0, 7)}`;
  db.seq[key] = (db.seq[key] ?? 0) + 1;
  const [y, m] = isoDate.split("-");
  return `${kind}/${y}/${m}/${pad(db.seq[key], 4)}`;
}
