import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, ChevronRight, DoorOpen, Minus, Plus, Receipt, Wrench, Zap } from "lucide-react";
import { Badge } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import type { BadgeTone } from "@/lib/status";
import { LandingNav, SECTIONS } from "./LandingNav";

/**
 * Halaman depan untuk pengunjung yang belum masuk (path "/").
 * Satu sistem untuk semua bagian: wadah 1200px, jarak bagian sama, judul bagian (eyebrow + judul + pengantar),
 * kartu putih di atas latar krem. Semua visual contoh statis, bukan data asli.
 */

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

function SectionHead({
  eyebrow,
  title,
  lead,
  invert = false,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  invert?: boolean;
}) {
  return (
    <div className="max-w-[640px]">
      <span className={`eyebrow ${invert ? "!text-[#9fb0ff]" : ""}`}>{eyebrow}</span>
      <h2
        className={`mt-3 text-[34px] leading-[1.08] font-bold tracking-[-0.035em] sm:text-[46px] ${invert ? "text-white" : ""}`}
      >
        {title}
      </h2>
      {lead ? (
        <p className={`mt-4 text-[16.5px] leading-[1.65] ${invert ? "text-white/65" : "text-ink-2"}`}>
          {lead}
        </p>
      ) : null}
    </div>
  );
}

function Dots({ on, total }: { on: number; total: number }) {
  return (
    <span className="dots">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} style={i < on ? { background: "var(--color-paid)" } : undefined} />
      ))}
    </span>
  );
}

/* ---------- contoh tampilan ---------- */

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

function HeroVisual() {
  return (
    <div className="relative" aria-hidden>
      <div className="card p-5 sm:p-6">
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
                  <div key={r.no} className={`room tone-${r.tone} !h-[88px] cursor-default sm:!h-[100px]`}>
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
      {/* Notifikasi melayang, seperti gelembung di NALAR */}
      <div className="absolute -top-6 -left-4 hidden w-[260px] rounded-[20px] bg-paper p-4 shadow-[0_18px_40px_-14px_rgba(21,33,59,0.28),0_0_0_1px_rgba(21,33,59,0.05)] sm:block lg:-left-10">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-carbon">
          <Receipt size={14} aria-hidden /> Bukti transfer masuk
        </div>
        <p className="mt-1.5 text-[14px] leading-snug font-semibold">Sari, kamar 05</p>
        <p className="num text-[13px] text-ink-2">Rp1.200.000 · BCA · 09.12</p>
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
      className="mx-auto w-full max-w-[250px] overflow-hidden rounded-[20px] bg-paper shadow-[var(--shadow-soft)] ring-1 ring-rule"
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

const DEVICE_LOG = [
  {
    icon: <Zap size={17} />,
    color: "text-late-ink",
    title: "Listrik kamar 02 ditahan",
    note: "Lewat tenggat 3 hari. Menyala lagi setelah lunas.",
  },
  {
    icon: <Zap size={17} />,
    color: "text-paid-ink",
    title: "Listrik kamar 01 menyala",
    note: "Pembayaran diverifikasi, 10 Des 09.30",
  },
  {
    icon: <DoorOpen size={17} />,
    color: "text-carbon",
    title: "Pintu kamar 04 dibuka",
    note: "Oleh Dimas lewat aplikasi, 21.14",
  },
];

function DemoDevices() {
  return (
    <ul className="flex flex-col gap-1.5" aria-hidden>
      {DEVICE_LOG.map((d) => (
        <li key={d.title} className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3.5 py-3">
          <span
            className={`grid size-8 flex-none place-items-center rounded-xl bg-paper shadow-[var(--shadow-tile)] ${d.color}`}
          >
            {d.icon}
          </span>
          <span className="min-w-0">
            <span className="block text-[13.5px] font-semibold">{d.title}</span>
            <span className="block truncate text-[12px] text-ink-2">{d.note}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Tile({
  title,
  body,
  tag,
  children,
  className = "",
}: {
  title: string;
  body: string;
  tag?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={`card flex flex-col gap-6 p-6 sm:p-7 ${className}`}>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[20px] leading-snug font-bold tracking-[-0.02em]">{title}</h3>
          {tag ? <span className="chip-note">{tag}</span> : null}
        </div>
        <p className="mt-2 max-w-[480px] text-[14.5px] leading-6 text-ink-2">{body}</p>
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
  ["Kelola tagihan", false],
  ["Putus / nyalakan listrik", false],
];

const STEPS = [
  {
    title: "Gambar denah kost",
    body: "Lantai, nomor kamar, kapasitas, dan harga sewa. Denah ini jadi halaman utama.",
  },
  {
    title: "Daftarkan penghuni",
    body: "Isi data dan KTP setiap orang, lalu buat kontrak. Tagihan pertama langsung terbit.",
  },
  {
    title: "Pantau dari denah",
    body: "Warna kamar mengikuti status bayar. Yang perlu ditindak langsung kelihatan.",
  },
];

const TENANT_ACTIONS = [
  { title: "Lihat tagihan", body: "Rincian sewa, biaya tetap, dan denda bulan berjalan." },
  { title: "Unggah bukti bayar", body: "Foto struk transfer, lalu tunggu dicek pengelola." },
  { title: "Buka pintu kamar", body: "Dari HP, tercatat di riwayat. Untuk kost berpintu digital." },
  { title: "Lapor kerusakan", body: "Dengan foto, statusnya bisa diikuti." },
];

const FAQ = [
  {
    q: "Kost saya belum pakai pintu atau listrik digital. Bisa pakai SiKost?",
    a: "Bisa. Kost tanpa perangkat tetap memakai tagihan, pembayaran, data penghuni, dan laporan keuangan. Menu pintu dan listrik hanya muncul di kost yang memasangnya, dan bisa dinyalakan kapan saja dari Pengaturan.",
  },
  {
    q: "Bagaimana membatasi apa yang bisa dilakukan staf?",
    a: "Admin menugaskan staf ke kost tertentu dan memilih izinnya per kost: verifikasi bukti, catat tunai, kelola tagihan, penghuni, kamar, kerusakan, buka pintu, atau listrik. Staf tidak bisa melihat Keuangan, Staf, dan Pengaturan.",
  },
  {
    q: "Satu kamar ditempati 2–3 orang. Siapa yang ditagih?",
    a: "Satu orang menjadi penanggung jawab dan menerima tagihan. Orang lain di kamar itu tetap dicatat lengkap dengan KTP-nya, dibatasi kapasitas kamar.",
  },
  {
    q: "Apakah data KTP penghuni aman?",
    a: "NIK selalu disamarkan di layar dan baru dibuka bila ditekan. Hanya admin dan staf berizin yang bisa melihat foto KTP. Penghuni menyetujui penyimpanan data saat didaftarkan (UU PDP).",
  },
  {
    q: "Apakah penghuni wajib memakai aplikasi?",
    a: "Tidak. Pembayaran tunai bisa dicatat dari dasbor dan kwitansi tetap terbit. Aplikasi memudahkan penghuni melihat tagihan dan mengirim bukti transfer.",
  },
];

/* ---------- halaman ---------- */

export function LandingPage() {
  return (
    <div className="min-h-screen bg-wall text-ink">
      <LandingNav />

      <main>
        {/* Beranda */}
        <section id="beranda" className="scroll-mt-28">
          <Container className="grid items-center gap-14 pt-[120px] pb-20 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-16 lg:pt-[156px] lg:pb-28">
            <div>
              <h1 className="text-[46px] leading-[1.02] font-bold tracking-[-0.045em] sm:text-[62px] lg:text-[70px]">
                Kost rapi dari satu <span className="mark">denah</span>.
              </h1>
              <p className="mt-6 max-w-[520px] text-[17.5px] leading-[1.65] text-ink-2">
                Tagihan terbit sendiri, bukti transfer dicek sekali klik, data penghuni dan KTP tersimpan
                rapi. Satu akun untuk semua kost Anda, termasuk yang belum memakai perangkat digital.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link to="/login" className="btn btn-primary btn-lg !rounded-[14px] !px-6">
                  Masuk ke SiKost <ArrowRight size={17} aria-hidden />
                </Link>
                <a
                  href="#cara-kerja"
                  className="inline-flex items-center gap-1 text-[15.5px] font-semibold text-ink no-underline hover:text-carbon"
                >
                  Lihat cara kerja <ChevronRight size={16} aria-hidden />
                </a>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-ink-2">
                {["Kost digital & administrasi", "Admin dan staf", "Data KTP penghuni"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check size={15} className="text-paid" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <HeroVisual />
          </Container>
        </section>

        {/* Fitur */}
        <section id="fitur" className="scroll-mt-28 border-t border-rule py-20 lg:py-28">
          <Container>
            <SectionHead
              eyebrow="Fitur"
              title="Pekerjaan bulanan yang dulu dicatat di buku."
              lead="Semua yang biasanya ditulis tangan dan ditanyakan lewat WhatsApp, sekarang ada di satu tempat."
            />
            <div className="mt-12 grid gap-4 lg:grid-cols-12">
              <Tile
                className="lg:col-span-7"
                title="Tagihan terbit sendiri"
                body="Setiap kontrak punya tanggal tagih. SiKost membuat tagihan tepat waktu, memberi nomor, menghitung denda, dan menandai yang lewat tenggat."
              >
                <DemoInvoices />
              </Tile>
              <Tile
                className="lg:col-span-5"
                title="Bukti transfer, cek sekali klik"
                body="Penghuni mengunggah bukti, Anda menyetujui. Kwitansi langsung terbit."
              >
                <DemoReceipt />
              </Tile>
              <Tile
                className="lg:col-span-5"
                title="Data penghuni dan KTP"
                body="Satu kamar bisa 2–3 orang. Semuanya tercatat dengan KTP, NIK disamarkan, foto bisa dicek kapan saja."
              >
                <DemoRoommates />
              </Tile>
              <Tile
                className="lg:col-span-7"
                title="Listrik dan pintu ikut status bayar"
                tag="Opsional"
                body="Untuk kost yang memasang perangkat. Listrik kamar yang telat bisa ditahan dan menyala lagi otomatis setelah lunas. Setiap buka pintu tercatat."
              >
                <DemoDevices />
              </Tile>
            </div>
          </Container>
        </section>

        {/* Multi-kost */}
        <section id="multi-kost" className="scroll-mt-28 pb-20 lg:pb-28">
          <Container>
            <div className="rounded-[32px] bg-ink px-6 py-14 sm:px-12 lg:px-14 lg:py-16">
              <div className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-16">
                <div>
                  <SectionHead
                    invert
                    eyebrow="Multi-kost"
                    title="Satu akun untuk semua kost."
                    lead="Kelola kost yang sudah digital dan yang masih administrasi saja dari dasbor yang sama."
                  />
                  <ul className="mt-8 flex flex-col gap-4 text-[15px] leading-6 text-white/70">
                    <li className="flex gap-3">
                      <Check size={18} className="mt-0.5 flex-none text-[#9fb0ff]" aria-hidden />
                      <span>
                        <b className="text-white">Admin</b> melihat semua kost sekaligus: siapa yang telat dan
                        berapa pemasukan bulan ini.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <Check size={18} className="mt-0.5 flex-none text-[#9fb0ff]" aria-hidden />
                      <span>
                        <b className="text-white">Staf</b> hanya melihat kost yang ditugaskan, dengan izin
                        yang Anda pilih per kost.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <Check size={18} className="mt-0.5 flex-none text-[#9fb0ff]" aria-hidden />
                      <span>
                        <b className="text-white">Perangkat per kost</b>: nyalakan pintu atau listrik digital
                        hanya di kost yang memasangnya.
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-col gap-3" aria-hidden>
                  <div className="rounded-[22px] bg-paper p-4 sm:p-5">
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
                          <span className="flex flex-col items-end gap-1">
                            <span className="num text-[14px] font-bold">
                              {k.paid}
                              <span className="font-medium text-ink-2"> dari {k.total}</span>
                            </span>
                            <Dots on={k.paid} total={k.total} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[22px] bg-paper p-4 sm:p-5">
                    <div className="flex items-baseline justify-between px-1">
                      <span className="text-[13px] font-semibold">Pak Darto · Staf</span>
                      <span className="text-[12.5px] text-ink-2">Izin di Kost Lavinia</span>
                    </div>
                    <ul className="mt-3 grid gap-x-4 gap-y-2 px-1 sm:grid-cols-2">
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
          </Container>
        </section>

        {/* Cara kerja */}
        <section id="cara-kerja" className="scroll-mt-28 border-t border-rule py-20 lg:py-28">
          <Container>
            <SectionHead
              eyebrow="Cara kerja"
              title="Mulai dalam tiga langkah."
              lead="Tidak perlu memindahkan buku lama sekaligus. Mulai dari denah dan penghuni yang ada sekarang."
            />
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="card relative p-6 sm:p-7">
                  <span className="num text-[40px] leading-none font-bold tracking-[-0.04em] text-carbon/20">
                    0{i + 1}
                  </span>
                  <h3 className="mt-4 text-[19px] font-bold tracking-[-0.02em]">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-6 text-ink-2">{s.body}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* Aplikasi penghuni */}
        <section id="penghuni" className="scroll-mt-28 border-t border-rule py-20 lg:py-28">
          <Container className="grid items-center gap-14 lg:grid-cols-[1fr_minmax(0,440px)] lg:gap-20">
            <div>
              <SectionHead
                eyebrow="Aplikasi penghuni"
                title="Penghuni cukup pegang HP."
                lead="Mengurangi pesan WhatsApp soal tagihan, bukti bayar, dan kunci. Pembayaran tunai tetap bisa dicatat dari dasbor."
              />
              <ul className="mt-10 grid gap-x-8 sm:grid-cols-2">
                {TENANT_ACTIONS.map((a) => (
                  <li key={a.title} className="border-t border-rule py-5">
                    <h3 className="text-[16px] font-bold">{a.title}</h3>
                    <p className="mt-1 text-[14.5px] leading-6 text-ink-2">{a.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <PhoneMock />
          </Container>
        </section>

        {/* Tanya jawab */}
        <section id="tanya-jawab" className="scroll-mt-28 border-t border-rule py-20 lg:py-28">
          <Container className="grid gap-12 lg:grid-cols-[minmax(0,400px)_1fr] lg:gap-20">
            <SectionHead
              eyebrow="Tanya jawab"
              title="Yang sering ditanyakan."
              lead="Pertanyaan dari pemilik kost sebelum mulai memakai SiKost."
            />
            <div className="flex flex-col gap-2.5">
              {FAQ.map((f) => (
                <details key={f.q} className="faq group card !rounded-[18px] px-5 py-1 sm:px-6">
                  <summary className="flex cursor-pointer list-none items-center gap-4 py-4 text-[16px] font-semibold [&::-webkit-details-marker]:hidden">
                    <span className="flex-1">{f.q}</span>
                    <span className="grid size-8 flex-none place-items-center rounded-full bg-surface-2 text-ink-2 transition-transform group-open:rotate-45">
                      <Plus size={16} aria-hidden />
                    </span>
                  </summary>
                  <p className="pb-5 text-[15px] leading-[1.65] text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        {/* Ajakan */}
        <section className="pb-20 lg:pb-28">
          <Container>
            <div className="flex flex-col items-start gap-8 rounded-[32px] bg-paper p-8 shadow-[var(--shadow-soft)] sm:p-12 lg:flex-row lg:items-center lg:p-14">
              <div className="flex-1">
                <h2 className="text-[30px] leading-[1.1] font-bold tracking-[-0.035em] sm:text-[40px]">
                  Lihat denah kost Anda hari ini.
                </h2>
                <p className="mt-3 text-[16px] text-ink-2">
                  Masuk dengan akun admin atau staf yang sudah didaftarkan.
                </p>
              </div>
              <Link to="/login" className="btn btn-primary btn-lg !rounded-[14px] !px-6">
                Masuk ke SiKost <ArrowRight size={17} aria-hidden />
              </Link>
            </div>
          </Container>
        </section>
      </main>

      <footer className="border-t border-rule">
        <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[320px] text-[14px] leading-6 text-ink-2">
              Administrasi kost dari satu denah: tagihan, pembayaran, penghuni, listrik, dan pintu.
            </p>
          </div>
          <nav aria-label="Bagian halaman (footer)">
            <h2 className="text-[13px] font-semibold text-ink">Halaman</h2>
            <ul className="mt-3 flex flex-col gap-2 text-[14px]">
              {SECTIONS.slice(1).map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-ink-2 no-underline hover:text-carbon">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-[13px] font-semibold text-ink">Akun</h2>
            <ul className="mt-3 flex flex-col gap-2 text-[14px]">
              <li>
                <Link to="/login" className="text-ink-2 no-underline hover:text-carbon">
                  Masuk untuk admin dan staf
                </Link>
              </li>
              <li className="text-ink-3">Penghuni: aplikasi SiKost di HP</li>
            </ul>
          </div>
        </Container>
        <Container className="flex flex-col gap-2 border-t border-rule py-6 text-[13px] text-ink-3 sm:flex-row sm:justify-between">
          <span>© 2026 SiKost</span>
          <span>Dibuat untuk pemilik dan pengelola kost.</span>
        </Container>
      </footer>
    </div>
  );
}

/** HP berisi layar aplikasi penghuni (contoh). */
function PhoneMock() {
  return (
    <div className="mx-auto w-full max-w-[300px]" aria-hidden>
      <div className="rounded-[44px] bg-ink p-2.5 shadow-[0_30px_60px_-24px_rgba(21,33,59,0.5)]">
        <div className="overflow-hidden rounded-[36px] bg-wall px-4 pt-4 pb-5">
          <div className="mx-auto mb-4 h-[22px] w-[92px] rounded-full bg-ink" />
          <p className="text-[12px] text-ink-2">Kamar 03 · Kost Lavinia</p>
          <p className="text-[19px] font-bold tracking-[-0.02em]">Halo, Sinta</p>
          <div className="mt-4 rounded-[18px] bg-paper p-4 shadow-[var(--shadow-tile)]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-ink-2">Tagihan Januari</span>
              <Badge tone="due">Belum bayar</Badge>
            </div>
            <p className="num mt-2 text-[24px] font-bold tracking-[-0.02em]">Rp1.450.000</p>
            <p className="text-[12px] text-ink-2">Jatuh tempo 1 Jan 2027</p>
            <div className="mt-3 grid h-10 place-items-center rounded-xl bg-carbon text-[13px] font-semibold text-white">
              Unggah bukti bayar
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-[16px] bg-paper p-3 shadow-[var(--shadow-tile)]">
              <DoorOpen size={18} className="text-carbon" />
              <p className="mt-2 text-[12.5px] font-semibold">Buka pintu</p>
            </div>
            <div className="rounded-[16px] bg-paper p-3 shadow-[var(--shadow-tile)]">
              <Wrench size={18} className="text-carbon" />
              <p className="mt-2 text-[12.5px] font-semibold">Lapor kerusakan</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
