import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, DoorOpen, Minus, Zap } from "lucide-react";
import { Badge } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import type { BadgeTone } from "@/lib/status";

/**
 * Halaman depan untuk pengunjung yang belum masuk (path "/").
 * Gayanya sama dengan dasbor (krem, navy, kobalt). Semua visual di sini contoh statis, bukan data asli.
 */

type Tone = "paid" | "due" | "late" | "pending" | "vacant";

const FLOORS: { label: string; rooms: { no: string; name?: string; tone: Tone; status: string }[] }[] = [
  {
    label: "Lantai 2",
    rooms: [
      { no: "04", name: "Dimas", tone: "paid", status: "Lunas" },
      { no: "05", name: "Sari", tone: "pending", status: "Cek bukti" },
      { no: "06", tone: "vacant", status: "Kosong" },
    ],
  },
  {
    label: "Lantai 1",
    rooms: [
      { no: "01", name: "Rina", tone: "paid", status: "Lunas" },
      { no: "02", name: "Bayu", tone: "late", status: "Telat 4 hari" },
      { no: "03", name: "Nadia", tone: "due", status: "Tempo 15 Des" },
    ],
  },
];

function Dots({
  on,
  total,
  tone = "paid",
}: {
  on: number;
  total: number;
  tone?: "paid" | "late" | "pending";
}) {
  const color =
    tone === "paid" ? "var(--color-paid)" : tone === "late" ? "var(--color-late)" : "var(--color-carbon)";
  return (
    <span className="dots">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} style={i < on ? { background: color } : undefined} />
      ))}
    </span>
  );
}

/** Potongan papan: kalimat ringkasan + denah, sama seperti halaman Papan setelah masuk. */
function DemoBoard() {
  return (
    <div className="card p-5 sm:p-6" aria-hidden>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-ink-2">Papan · Kost Melati · Desember</span>
        <span className="chip-note">Contoh</span>
      </div>
      <p className="mt-3 text-[26px] leading-[1.15] font-bold tracking-[-0.03em] sm:text-[30px]">
        <span className="num-u">2</span> dari <span className="num-u">5</span> penghuni sudah lunas.
      </p>
      <div className="mt-3">
        <Dots on={2} total={5} />
      </div>
      <div className="mt-5 flex flex-col gap-3">
        {FLOORS.map((f) => (
          <div key={f.label}>
            <div className="mb-1.5 px-1 text-[12px] font-semibold text-ink-2">{f.label}</div>
            <div className="plan">
              {f.rooms.map((r) => (
                <div key={r.no} className={`room tone-${r.tone} !h-[92px] cursor-default sm:!h-[104px]`}>
                  <span className="plate plate-sm">{r.no}</span>
                  {r.name ? <span className="room-name">{r.name}</span> : null}
                  <span className="room-status">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const INVOICES: { no: string; room: string; amount: string; tone: BadgeTone; status: string }[] = [
  { no: "INV/2026/12/0001", room: "01", amount: "Rp1.350.000", tone: "paid", status: "Lunas" },
  { no: "INV/2026/12/0002", room: "02", amount: "Rp1.200.000", tone: "late", status: "Telat" },
  { no: "INV/2026/12/0003", room: "03", amount: "Rp1.200.000", tone: "due", status: "Jatuh tempo" },
  { no: "INV/2026/12/0005", room: "05", amount: "Rp1.450.000", tone: "pending", status: "Cek bukti" },
];

function DemoInvoices() {
  return (
    <ul className="overflow-hidden rounded-2xl bg-surface-2" aria-hidden>
      {INVOICES.map((r) => (
        <li key={r.no} className="flex items-center gap-3 border-b border-rule px-4 py-3 last:border-0">
          <span className="plate plate-sm">{r.room}</span>
          <span className="hidden flex-1 truncate text-[13px] text-ink-2 sm:block">{r.no}</span>
          <span className="num flex-1 text-right text-[14px] font-semibold sm:flex-none">{r.amount}</span>
          <span className="w-[104px] text-[13px]">
            <Badge tone={r.tone}>{r.status}</Badge>
          </span>
        </li>
      ))}
    </ul>
  );
}

function DemoReceipt() {
  return (
    <div
      className="mx-auto w-full max-w-[240px] overflow-hidden rounded-[20px] bg-paper shadow-[var(--shadow-soft)]"
      aria-hidden
    >
      <div className="bg-ink px-4 py-3 text-[12px] font-semibold text-white">Kwitansi pembayaran</div>
      <div className="px-4 pt-3 pb-4">
        <div className="text-[12px] text-ink-2">Kamar 01 · Desember</div>
        <div className="num text-[22px] font-bold tracking-[-0.02em]">Rp1.350.000</div>
        <div className="mt-1 text-[12px] text-ink-2">Transfer BCA, dicek 10 Des</div>
        <div className="mt-3 flex justify-end">
          <span className="stamp !text-[15px]">LUNAS</span>
        </div>
      </div>
    </div>
  );
}

const ROOMMATES = [
  { name: "Sinta Purnama", role: "Penanggung jawab", nik: "3173 •••• •••• 0003" },
  { name: "Bayu Purnama", role: "Pasangan", nik: "3173 •••• •••• 0051" },
  { name: "Alya Purnama", role: "Anak · NIK dari KK", nik: "3173 •••• •••• 0053" },
];

function DemoRoommates() {
  return (
    <div aria-hidden>
      <div className="flex items-baseline justify-between px-1">
        <span className="text-[13px] font-semibold">Penghuni kamar 03</span>
        <span className="num text-[12.5px] text-ink-2">3 dari 3 orang</span>
      </div>
      <ul className="mt-2 flex flex-col gap-1.5">
        {ROOMMATES.map((p) => (
          <li key={p.name} className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5">
            <span className="grid h-[28px] w-[42px] flex-none place-items-center rounded-md bg-[#dfe8f3] shadow-[var(--shadow-tile)]">
              <span className="h-[3px] w-6 rounded bg-[#9bb6d6]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-semibold">{p.name}</span>
              <span className="block truncate text-[12px] text-ink-2">
                {p.role} · <span className="num">{p.nik}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoDevices() {
  return (
    <ul className="flex flex-col gap-2" aria-hidden>
      <li className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3.5 py-3">
        <Zap size={18} className="flex-none text-late-ink" aria-hidden />
        <span className="min-w-0">
          <span className="block text-[13.5px] font-semibold">Listrik kamar 02 ditahan</span>
          <span className="block text-[12px] text-ink-2">Menyala lagi otomatis setelah lunas.</span>
        </span>
      </li>
      <li className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3.5 py-3">
        <DoorOpen size={18} className="flex-none text-paid-ink" aria-hidden />
        <span className="min-w-0">
          <span className="block text-[13.5px] font-semibold">Pintu kamar 04 dibuka</span>
          <span className="block text-[12px] text-ink-2">Oleh Dimas lewat aplikasi, 21.14</span>
        </span>
      </li>
    </ul>
  );
}

function Tile({
  title,
  body,
  children,
  className = "",
}: {
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={`card flex flex-col gap-5 p-6 sm:p-7 ${className}`}>
      <div>
        <h3 className="text-[19px] leading-snug font-bold tracking-[-0.02em]">{title}</h3>
        <p className="mt-1.5 max-w-[460px] text-[14.5px] leading-6 text-ink-2">{body}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

const KOST = [
  { name: "Kost Lavinia", kind: "Pintu & listrik digital", paid: 4, total: 8 },
  { name: "Kost Melati", kind: "Administrasi", paid: 6, total: 9 },
  { name: "Kost Kenanga", kind: "Administrasi", paid: 8, total: 10 },
];

const PERMS: [string, boolean][] = [
  ["Verifikasi bukti transfer", true],
  ["Catat bayar tunai", true],
  ["Penghuni & kontrak", true],
  ["Buka pintu", true],
  ["Putus / nyalakan listrik", false],
];

const STEPS = [
  {
    title: "Gambar denah kost",
    body: "Lantai, nomor kamar, kapasitas, dan harga sewa. Denah ini jadi halaman utama.",
  },
  {
    title: "Daftarkan penghuni",
    body: "Isi data dan KTP, lalu buat kontrak. Tagihan bulanan terbit sesuai tanggal kontrak.",
  },
  {
    title: "Pantau dari denah",
    body: "Warna kamar mengikuti status bayar. Yang perlu ditindak langsung kelihatan.",
  },
];

const TENANT_ACTIONS = [
  { title: "Lihat tagihan", body: "Rincian sewa, biaya tetap, dan denda bulan berjalan." },
  { title: "Unggah bukti bayar", body: "Foto struk transfer, lalu tunggu dicek pengelola." },
  { title: "Buka pintu kamar", body: "Dari HP, tercatat di riwayat pintu. Untuk kost berpintu digital." },
  { title: "Lapor kerusakan", body: "Dengan foto, statusnya bisa diikuti." },
];

const NAV = [
  ["#fitur", "Fitur"],
  ["#multi-kost", "Multi-kost"],
  ["#cara-kerja", "Cara kerja"],
  ["#penghuni", "Aplikasi penghuni"],
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-wall text-ink">
      <header className="sticky top-0 z-30 border-b border-transparent bg-wall/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-6 px-5 sm:px-8">
          <Link to="/" className="no-underline" aria-label="SiKost">
            <Logo />
          </Link>
          <nav aria-label="Bagian halaman" className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-2 text-[14px] font-medium text-ink-2 no-underline hover:bg-[rgba(21,33,59,0.05)] hover:text-ink"
              >
                {label}
              </a>
            ))}
          </nav>
          <Link to="/login" className="btn btn-primary ml-auto md:ml-2">
            Masuk
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-16 lg:pt-16 lg:pb-24">
          <div>
            <span className="chip-note">Untuk pemilik dan pengelola kost</span>
            <h1 className="mt-5 text-[44px] leading-[1.02] font-bold tracking-[-0.045em] sm:text-[60px] lg:text-[68px]">
              Kost rapi dari{" "}
              <br />
              satu denah.
            </h1>
            <p className="mt-5 max-w-[500px] text-[17px] leading-[1.65] text-ink-2">
              Tagihan terbit sendiri, bukti transfer dicek sekali klik, data penghuni dan KTP tersimpan rapi.
              Satu akun untuk semua kost Anda, termasuk yang belum memakai perangkat digital.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="btn btn-primary btn-lg">
                Masuk ke dasbor <ArrowRight size={17} aria-hidden />
              </Link>
              <a href="#fitur" className="btn btn-lg">
                Lihat fitur
              </a>
            </div>
          </div>
          <DemoBoard />
        </section>

        {/* Fitur */}
        <section id="fitur" className="scroll-mt-20 border-t border-rule">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-24">
            <h2 className="max-w-[620px] text-[34px] leading-[1.1] font-bold tracking-[-0.035em] sm:text-[44px]">
              Pekerjaan bulanan yang dulu dicatat di buku.
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-6">
              <Tile
                className="md:col-span-4"
                title="Tagihan terbit sendiri"
                body="Setiap kontrak punya tanggal tagih. SiKost membuat tagihan tepat waktu, memberi nomor, menghitung denda, dan menandai yang lewat tenggat."
              >
                <DemoInvoices />
              </Tile>
              <Tile
                className="md:col-span-2"
                title="Bukti transfer, cek sekali klik"
                body="Penghuni mengunggah bukti, Anda menyetujui. Kwitansi langsung terbit."
              >
                <DemoReceipt />
              </Tile>
              <Tile
                className="md:col-span-3"
                title="Data penghuni dan KTP"
                body="Satu kamar bisa 2–3 orang. Semuanya tercatat dengan KTP, NIK disamarkan, foto bisa dicek kapan saja."
              >
                <DemoRoommates />
              </Tile>
              <Tile
                className="md:col-span-3"
                title="Listrik dan pintu ikut status bayar"
                body="Untuk kost yang memasang perangkat. Listrik kamar yang telat bisa ditahan, setiap buka pintu tercatat."
              >
                <DemoDevices />
              </Tile>
            </div>
          </div>
        </section>

        {/* Multi-kost */}
        <section id="multi-kost" className="scroll-mt-20 px-3 sm:px-5">
          <div className="mx-auto max-w-[1220px] rounded-[32px] bg-ink px-6 py-14 text-white sm:px-12 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,540px)] lg:gap-16">
              <div>
                <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-0.035em] sm:text-[44px]">
                  Satu akun untuk semua kost.
                </h2>
                <ul className="mt-7 flex flex-col gap-4 text-[15.5px] leading-6 text-white/70">
                  <li>
                    <b className="text-white">Admin</b> melihat semua kost sekaligus: siapa yang telat, berapa
                    pemasukan bulan ini.
                  </li>
                  <li>
                    <b className="text-white">Staf</b> hanya melihat kost yang ditugaskan, dengan izin yang
                    Anda pilih per kost.
                  </li>
                  <li>
                    <b className="text-white">Kost tanpa perangkat</b> tetap bisa dipakai untuk tagihan,
                    pembayaran, dan data penghuni.
                  </li>
                </ul>
              </div>
              <div className="flex flex-col gap-3" aria-hidden>
                <div className="rounded-[22px] bg-paper p-4 text-ink sm:p-5">
                  <div className="flex items-baseline justify-between px-1">
                    <span className="text-[13px] font-semibold">Semua kost</span>
                    <span className="text-[12.5px] text-ink-2">Desember</span>
                  </div>
                  <ul className="mt-2.5 flex flex-col gap-1.5">
                    {KOST.map((k) => (
                      <li
                        key={k.name}
                        className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3.5 py-3"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold">{k.name}</span>
                          <span className="block text-[12px] text-ink-2">{k.kind}</span>
                        </span>
                        <span className="text-right">
                          <span className="num block text-[14px] font-bold">
                            {k.paid}
                            <span className="font-medium text-ink-2"> dari {k.total}</span>
                          </span>
                          <Dots on={k.paid} total={k.total} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[22px] bg-paper p-4 text-ink sm:p-5">
                  <div className="flex items-baseline justify-between px-1">
                    <span className="text-[13px] font-semibold">Pak Darto · Staf</span>
                    <span className="text-[12.5px] text-ink-2">Kost Lavinia</span>
                  </div>
                  <ul className="mt-2.5 grid gap-x-4 gap-y-2 px-1 sm:grid-cols-2">
                    {PERMS.map(([label, on]) => (
                      <li
                        key={label}
                        className={`flex items-center gap-2 text-[13px] ${on ? "" : "text-ink-3"}`}
                      >
                        <span
                          className={`grid size-[18px] flex-none place-items-center rounded-[5px] ${on ? "bg-carbon text-white" : "bg-[#e8e5de]"}`}
                        >
                          {on ? <Check size={12} strokeWidth={3} /> : <Minus size={12} strokeWidth={3} />}
                        </span>
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cara kerja */}
        <section id="cara-kerja" className="scroll-mt-20">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-24">
            <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-0.035em] sm:text-[44px]">
              Mulai dalam tiga langkah.
            </h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="card p-6 sm:p-7">
                  <span className="num grid size-9 place-items-center rounded-full bg-ink text-[14px] font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-[18px] font-bold tracking-[-0.02em]">{s.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-6 text-ink-2">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Aplikasi penghuni */}
        <section id="penghuni" className="scroll-mt-20 border-t border-rule">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16 lg:py-24">
            <div>
              <h2 className="text-[34px] leading-[1.1] font-bold tracking-[-0.035em] sm:text-[44px]">
                Penghuni cukup pegang HP.
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-ink-2">
                Aplikasi penghuni mengurangi pesan WhatsApp soal tagihan, bukti bayar, dan kunci.
              </p>
            </div>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {TENANT_ACTIONS.map((a) => (
                <li key={a.title} className="border-t border-rule py-5">
                  <h3 className="text-[16px] font-bold">{a.title}</h3>
                  <p className="mt-1 text-[14.5px] leading-6 text-ink-2">{a.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Ajakan */}
        <section className="px-5 pb-16 sm:px-8">
          <div className="mx-auto flex max-w-[1180px] flex-col items-start gap-6 rounded-[28px] bg-paper p-8 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:p-12">
            <div className="flex-1">
              <h2 className="text-[28px] leading-[1.15] font-bold tracking-[-0.03em] sm:text-[34px]">
                Lihat denah kost Anda hari ini.
              </h2>
              <p className="mt-2 text-[15px] text-ink-2">
                Masuk dengan akun admin atau staf yang sudah didaftarkan.
              </p>
            </div>
            <Link to="/login" className="btn btn-primary btn-lg">
              Masuk ke dasbor <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-3 px-5 py-8 text-[13px] text-ink-2 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo size={24} />
          <span>Administrasi kost: tagihan, pembayaran, penghuni, listrik, dan pintu.</span>
        </div>
      </footer>
    </div>
  );
}
