import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  FileText,
  IdCard,
  Plus,
  Receipt,
  ShieldCheck,
  Smartphone,
  UserCog,
  Wrench,
  Zap,
} from "lucide-react";
import { LandingNav, SECTIONS } from "./LandingNav";
import { CurvedText, LineMark, Petals } from "./art";

/**
 * Halaman depan untuk pengunjung yang belum masuk (path "/").
 * Gaya hangat: seluruh halaman berada di satu lembar krem bersudut bulat; beranda, multi-kost, dan ajakan
 * memakai latar oranye bergradasi dengan kelopak garis tipis. Semua visual contoh statis, bukan data asli.
 */

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1180px] px-6 sm:px-10 ${className}`}>{children}</div>;
}

/* ---------- Beranda ---------- */

function HeroNotice() {
  return (
    <div className="lp-glass w-[270px] -rotate-6 p-4" aria-hidden>
      <div className="flex items-center gap-2 text-[12px] font-semibold text-white/80">
        <Receipt size={14} /> Bukti transfer masuk
      </div>
      <p className="mt-2 text-[16px] font-semibold">Sari · kamar 05</p>
      <p className="num text-[13px] text-white/75">Rp1.200.000 · BCA · 09.12</p>
      <div className="mt-3 grid h-9 place-items-center rounded-full bg-white text-[13px] font-bold text-[#d9600f]">
        Setujui pembayaran
      </div>
    </div>
  );
}

const MINI_ROOMS: { no: string; s: "paid" | "late" | "due" | "empty" }[] = [
  { no: "04", s: "paid" },
  { no: "05", s: "due" },
  { no: "06", s: "empty" },
  { no: "01", s: "paid" },
  { no: "02", s: "late" },
  { no: "03", s: "paid" },
];
const MINI_TONE = {
  paid: "bg-white/85 text-[#0b6a43]",
  due: "bg-[#ffe7b8] text-[#7a5200]",
  late: "bg-[#ffd2c9] text-[#c0352a]",
  empty: "bg-white/15 text-white/80 ring-1 ring-white/40",
};

function HeroBoard() {
  return (
    <div className="lp-glass w-[260px] rotate-6 p-4" aria-hidden>
      <div className="flex items-center justify-between text-[12px] font-semibold text-white/80">
        <span>Kost Melati</span>
        <span>Desember</span>
      </div>
      <p className="mt-2 text-[16px] font-semibold">3 dari 5 sudah lunas</p>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {MINI_ROOMS.map((r) => (
          <div
            key={r.no}
            className={`num grid h-12 place-items-center rounded-xl text-[13px] font-bold ${MINI_TONE[r.s]}`}
          >
            {r.no}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Fitur ---------- */

const PHONE_ROWS = [
  { no: "04", name: "Dimas", note: "Lunas · 3 Des", tag: "Lunas", tone: "text-[#0b6a43]" },
  { no: "02", name: "Bayu", note: "Lewat tenggat 4 hari", tag: "Telat", tone: "text-[#c0352a]" },
  { no: "03", name: "Nadia", note: "Jatuh tempo 15 Des", tag: "Tempo", tone: "text-[#7a5200]" },
];

/** HP berisi layar papan SiKost, berdiri di depan lingkaran oranye. */
function PhoneOnCircle() {
  return (
    <div className="relative mx-auto h-[540px] w-full max-w-[460px]" aria-hidden>
      <div className="absolute inset-x-0 bottom-0 mx-auto aspect-square w-full max-w-[440px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#f7b26a,#ee8a2a_55%,#e2701c)]" />
      <div className="absolute top-0 left-1/2 w-[300px] -translate-x-1/2 overflow-hidden rounded-[34px] bg-[linear-gradient(170deg,#6c5244,#9a8f8c_45%,#d98a47)] p-4 pb-0 text-white shadow-[0_30px_60px_-28px_rgba(80,30,0,0.6)]">
        <div className="flex items-center justify-between">
          <ChevronLeft size={18} className="text-white/80" />
          <span className="text-[17px] font-semibold">Kost Melati</span>
          <span className="w-[18px]" />
        </div>
        <div className="mt-4 flex items-center justify-between text-[11.5px] text-white/80">
          <span className="flex items-center gap-1.5">
            <span className="grid size-4 place-items-center rounded-full bg-white/30 text-[9px]">✓</span>
            Tagihan Desember
          </span>
          <span>Terbit 1 Des</span>
        </div>
        <div className="mt-2 flex items-center justify-between rounded-2xl bg-[#ffd3a1] px-4 py-3 text-[14px] font-semibold text-[#3a2410]">
          Papan kamar <ChevronRight size={16} />
        </div>
        <div className="mt-4 text-[11.5px] text-white/80">Perlu dicek</div>
        <div className="mt-2 rounded-2xl bg-white px-4 py-3 text-[#17120d]">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold">Sari · kamar 05</span>
            <ChevronRight size={16} className="text-[#a3978b]" />
          </div>
          <p className="mt-0.5 text-[11.5px] text-[#6a5f55]">Bukti transfer Rp1.200.000 menunggu dicek</p>
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#6a5f55]">
            <Receipt size={13} /> Bukti bayar
          </p>
        </div>
        <ul className="mt-2 flex flex-col gap-2 pb-4">
          {PHONE_ROWS.map((r) => (
            <li key={r.no} className="rounded-2xl bg-white/20 px-4 py-3 ring-1 ring-white/25 backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold">
                  {r.name} · kamar {r.no}
                </span>
                <span className={`rounded-full bg-white px-2 py-0.5 text-[10.5px] font-bold ${r.tone}`}>
                  {r.tag}
                </span>
              </div>
              <p className="mt-0.5 text-[11.5px] text-white/80">{r.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const TILTS = [
  {
    icon: <FileText size={30} strokeWidth={1.4} />,
    title: "Tagihan terbit sendiri",
    body: "Bernomor, tepat tanggal tagih, denda dihitung otomatis.",
    rot: "-rotate-[10deg]",
  },
  {
    icon: <Receipt size={30} strokeWidth={1.4} />,
    title: "Bukti transfer",
    body: "Penghuni mengunggah, Anda menyetujui. Kwitansi terbit.",
    rot: "-rotate-[2deg]",
  },
  {
    icon: <IdCard size={30} strokeWidth={1.4} />,
    title: "Data KTP penghuni",
    body: "Satu kamar 2–3 orang tetap tercatat lengkap.",
    rot: "rotate-[8deg]",
  },
];

const MORE = [
  {
    icon: <Zap size={18} />,
    title: "Listrik & pintu digital",
    body: "Opsional per kost. Listrik kamar yang telat bisa ditahan, menyala lagi setelah lunas.",
  },
  {
    icon: <Wrench size={18} />,
    title: "Laporan kerusakan",
    body: "Penghuni melapor dengan foto, Anda menugaskan staf dan mengikuti statusnya.",
  },
  {
    icon: <BarChart3 size={18} />,
    title: "Keuangan bulanan",
    body: "Pemasukan, tunggakan, dan pengeluaran tiap kost, siap diekspor.",
  },
];

/* ---------- Multi-kost ---------- */

const KOST = [
  { name: "Kost Lavinia", kind: "Pintu & listrik digital", paid: 4, total: 8 },
  { name: "Kost Melati", kind: "Administrasi", paid: 6, total: 9 },
  { name: "Kost Kenanga", kind: "Administrasi", paid: 8, total: 10 },
];

/* ---------- Untuk siapa ---------- */

const ROLES = [
  {
    icon: <ShieldCheck size={64} strokeWidth={1.1} />,
    chip: "Semua kost",
    name: "Pemilik kost",
    role: "Admin: keuangan, staf, dan pengaturan",
    bg: "bg-[radial-gradient(circle_at_30%_25%,#f9b56d,#ee7d19_70%)]",
  },
  {
    icon: <UserCog size={64} strokeWidth={1.1} />,
    chip: "Izin per kost",
    name: "Penjaga & staf",
    role: "Staf: hanya kost dan izin yang diberikan",
    bg: "bg-[radial-gradient(circle_at_30%_25%,#f3d9bd,#d9a77a_75%)]",
  },
  {
    icon: <Smartphone size={64} strokeWidth={1.1} />,
    chip: "Aplikasi HP",
    name: "Penghuni",
    role: "Tagihan, bukti bayar, pintu, dan laporan",
    bg: "bg-[radial-gradient(circle_at_30%_25%,#f6c08a,#c9561a_80%)]",
  },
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

/* ---------- Ajakan ---------- */

function TiltedScreenLeft() {
  return (
    <div
      className="absolute top-[40px] -left-[60px] hidden w-[300px] -rotate-[32deg] flex-col gap-4 lg:flex"
      aria-hidden
    >
      <div className="lp-glass p-6">
        <div className="text-[22px] leading-tight font-bold tracking-[0.04em]">SIKOST</div>
        <CurvedText text="SELAMAT DATANG" width={150} />
        <div className="mt-6 rounded-2xl bg-white/90 p-4 text-[#17120d]">
          <div className="text-[12px] font-semibold text-[#6a5f55]">Tagihan Januari</div>
          <div className="num text-[22px] font-bold">Rp1.450.000</div>
          <div className="text-[12px] text-[#6a5f55]">Jatuh tempo 1 Jan 2027</div>
        </div>
      </div>
    </div>
  );
}

function TiltedScreenRight() {
  return (
    <div
      className="absolute top-[30px] -right-[70px] hidden w-[300px] rotate-[32deg] flex-col gap-4 lg:flex"
      aria-hidden
    >
      <div className="lp-glass p-6">
        <div className="text-[13px] font-semibold text-white/80">Kwitansi · kamar 01</div>
        <div className="num mt-1 text-[26px] font-bold">Rp1.350.000</div>
        <div className="mt-3 inline-block -rotate-6 rounded-lg border-2 border-white px-3 py-1 text-[15px] font-bold tracking-[0.18em]">
          LUNAS
        </div>
      </div>
      <div className="lp-glass flex items-center gap-4 p-5">
        <span className="grid size-12 place-items-center rounded-full bg-white/90 text-[#d9600f]">
          <DoorOpen size={22} />
        </span>
        <span>
          <span className="block text-[15px] font-semibold">Buka pintu</span>
          <span className="block text-[12px] text-white/75">Kamar 04 · tercatat 21.14</span>
        </span>
      </div>
    </div>
  );
}

/* ---------- halaman ---------- */

export function LandingPage() {
  return (
    <div className="lp">
      <LandingNav />

      <div className="lp-sheet">
        <main>
          {/* Beranda */}
          <section id="beranda" className="lp-glow scroll-mt-24">
            <Petals />
            <div className="relative mx-auto flex min-h-[720px] max-w-[1180px] flex-col items-center px-6 pt-[104px] pb-20 text-center sm:px-10 lg:min-h-[760px]">
              <div className="text-[24px] leading-[1.05] font-bold tracking-[0.04em]">SIKOST</div>
              <CurvedText text="SELAMAT DATANG" />

              <h1 className="lp-display mt-14 max-w-[720px] text-[38px] sm:text-[60px] lg:text-[68px]">
                Tagihan terbit sendiri. <span className="block">Penghuni tercatat rapi.</span>{" "}
                <span className="block">Kost tenang tiap bulan.</span>
              </h1>
              <p className="mt-6 max-w-[520px] text-[17px] leading-[1.6] text-white/85">
                Administrasi kost dari satu denah, untuk kost yang sudah digital maupun yang belum.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Link to="/login" className="lp-pill lp-pill-light">
                  Masuk ke SiKost <ArrowRight size={17} aria-hidden />
                </Link>
                <a href="#fitur" className="lp-pill lp-pill-ghost">
                  Lihat fitur
                </a>
              </div>
            </div>
            {/* Kartu melayang di tepi kiri dan kanan, hanya di layar lebar agar tidak menutupi judul */}
            <div className="absolute top-[440px] left-[3%] hidden min-[1360px]:block">
              <HeroNotice />
            </div>
            <div className="absolute top-[400px] right-[3%] hidden min-[1360px]:block">
              <HeroBoard />
            </div>
          </section>

          {/* Pengantar */}
          <section className="py-20 lg:py-28">
            <Container className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
              <h2 className="lp-display text-[34px] text-[#6a5f55] sm:text-[44px]">
                Aplikasi yang dibuat khusus, untuk urusan kost.
              </h2>
              <div>
                <p className="text-[21px] leading-[1.55] text-[#6a5f55] sm:text-[24px]">
                  Siapa yang sudah bayar, siapa yang telat, kamar mana yang kosong: semuanya terlihat dari
                  satu denah.
                </p>
                <p className="mt-5 text-[14px] text-[#a3978b]">Prinsip SiKost</p>
              </div>
            </Container>
          </section>

          {/* Fitur */}
          <section id="fitur" className="scroll-mt-24 bg-white py-20 lg:py-28">
            <Container>
              <h2 className="lp-display mx-auto max-w-[900px] text-center text-[36px] sm:text-[52px] lg:text-[60px]">
                Bagaimana SiKost membantu pemilik kost tiap bulan?
              </h2>

              <div className="mt-16 grid items-center gap-14 lg:grid-cols-[1fr_minmax(0,460px)_1fr] lg:gap-8">
                <div className="max-w-[340px]">
                  <span className="lp-ring size-16">
                    <Receipt size={28} strokeWidth={1.6} aria-hidden />
                  </span>
                  <h3 className="mt-6 text-[30px] font-semibold tracking-[-0.03em]">Papan kamar</h3>
                  <p className="mt-4 text-[16px] leading-[1.75] text-[#6a5f55]">
                    Setiap pagi Anda tahu yang perlu ditindak: bukti transfer yang menunggu, kamar yang lewat
                    tenggat, dan tagihan yang jatuh tempo. Dari HP maupun komputer.
                  </p>
                </div>

                <PhoneOnCircle />

                <ul className="flex flex-col items-center gap-0 lg:items-end">
                  {TILTS.map((t, i) => (
                    <li
                      key={t.title}
                      className={`lp-tilt w-full max-w-[300px] ${t.rot} ${i > 0 ? "-mt-3" : ""}`}
                      style={{ zIndex: 3 - i }}
                    >
                      <span className="flex-none text-white/90" aria-hidden>
                        {t.icon}
                      </span>
                      <span>
                        <span className="block text-[17px] font-semibold">{t.title}</span>
                        <span className="mt-1 block text-[13px] leading-snug text-white/85">{t.body}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <ul className="mt-20 grid gap-8 border-t border-[#efe3d3] pt-10 md:grid-cols-3">
                {MORE.map((m) => (
                  <li key={m.title}>
                    <span className="lp-ring size-10" aria-hidden>
                      {m.icon}
                    </span>
                    <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.02em]">{m.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.7] text-[#6a5f55]">{m.body}</p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* Multi-kost */}
          <section id="multi-kost" className="lp-glow scroll-mt-24">
            <Petals />
            <Container className="grid items-center gap-14 py-20 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-20 lg:py-28">
              <div className="order-2 lg:order-1">
                <div className="lp-glass p-5" aria-hidden>
                  <div className="flex items-baseline justify-between px-1 text-[13px] font-semibold text-white/80">
                    <span>Semua kost</span>
                    <span>Desember</span>
                  </div>
                  <ul className="mt-3 flex flex-col gap-2">
                    {KOST.map((k) => (
                      <li key={k.name} className="rounded-2xl bg-white/90 px-4 py-3 text-[#17120d]">
                        <div className="flex items-center justify-between gap-3">
                          <span>
                            <span className="block text-[15px] font-semibold">{k.name}</span>
                            <span className="block text-[12px] text-[#6a5f55]">{k.kind}</span>
                          </span>
                          <span className="num text-[15px] font-bold">
                            {k.paid}
                            <span className="font-medium text-[#6a5f55]"> dari {k.total}</span>
                          </span>
                        </div>
                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#f3e6d6]">
                          <div
                            className="h-full rounded-full bg-[linear-gradient(90deg,#f28a26,#d9600f)]"
                            style={{ width: `${(k.paid / k.total) * 100}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-5 max-w-[360px] text-[13px] leading-[1.6] text-white/75">
                  Kost berpintu digital dan kost administrasi saja tampil berdampingan di dasbor yang sama.
                </p>
              </div>
              <div className="order-1 lg:order-2">
                <h2 className="lp-display text-[40px] sm:text-[54px] lg:text-[60px]">
                  Satu akun. <span className="block">Semua kost Anda.</span>{" "}
                  <span className="block text-[#ffd8a6]">Staf sesuai izin.</span>
                </h2>
                <p className="mt-7 max-w-[520px] text-[18px] leading-[1.65] text-white/90">
                  Admin melihat semua kost sekaligus. Staf hanya melihat kost yang ditugaskan, dengan izin
                  yang dipilih per kost: verifikasi bukti, catat tunai, buka pintu, atau listrik.
                </p>
              </div>
            </Container>
          </section>

          {/* Untuk siapa */}
          <section id="peran" className="relative isolate scroll-mt-24 overflow-hidden py-20 lg:py-28">
            <Petals tone="warm" />
            <Container>
              <h2 className="lp-display mx-auto max-w-[760px] text-center text-[36px] sm:text-[50px] lg:text-[56px]">
                Dipakai bersama oleh pemilik, staf, dan penghuni.
              </h2>
              <ul className="mt-16 grid gap-14 sm:grid-cols-3 sm:gap-8">
                {ROLES.map((r) => (
                  <li key={r.name} className="flex flex-col items-center text-center">
                    <div
                      className={`relative grid size-[180px] place-items-center rounded-full text-white shadow-[0_24px_50px_-26px_rgba(150,70,10,0.6)] lg:size-[240px] ${r.bg}`}
                      aria-hidden
                    >
                      {r.icon}
                      <span className="absolute bottom-3 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#17120d] shadow-[0_8px_20px_-10px_rgba(90,40,0,0.4)]">
                        {r.chip}
                      </span>
                    </div>
                    <h3 className="mt-7 text-[22px] font-semibold tracking-[-0.02em]">{r.name}</h3>
                    <p className="mt-1.5 max-w-[240px] text-[14.5px] leading-[1.55] text-[#6a5f55]">
                      {r.role}
                    </p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* Tanya jawab */}
          <section id="tanya-jawab" className="scroll-mt-24 bg-white py-20 lg:py-28">
            <Container className="grid gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
              <div>
                <h2 className="lp-display text-[36px] sm:text-[48px]">Pertanyaan yang sering muncul.</h2>
                <p className="mt-5 text-[16px] leading-[1.65] text-[#6a5f55]">
                  Dari pemilik kost sebelum mulai memakai SiKost.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {FAQ.map((f) => (
                  <details key={f.q} className="group rounded-[22px] bg-[#f8ece0] px-5 sm:px-6">
                    <summary className="flex cursor-pointer list-none items-center gap-4 py-5 text-[16.5px] font-semibold [&::-webkit-details-marker]:hidden">
                      <span className="flex-1">{f.q}</span>
                      <span className="lp-ring size-9 flex-none transition-transform group-open:rotate-45">
                        <Plus size={17} aria-hidden />
                      </span>
                    </summary>
                    <p className="pb-6 text-[15px] leading-[1.7] text-[#6a5f55]">{f.a}</p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          {/* Ajakan + kaki halaman */}
          <section className="lp-glow overflow-hidden">
            <Petals />
            <TiltedScreenLeft />
            <TiltedScreenRight />
            <div className="relative mx-auto flex max-w-[640px] flex-col items-center px-6 pt-24 pb-16 text-center">
              <LineMark size={48} />
              <div className="mt-4 text-[24px] leading-[1.05] font-bold tracking-[0.04em]">SIKOST</div>
              <CurvedText text="SELAMAT DATANG" />
              <h2 className="lp-display mt-10 text-[44px] sm:text-[60px]">
                Siap merapikan <span className="block text-[#ffd8a6]">kost Anda?</span>
              </h2>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Link to="/login" className="lp-pill lp-pill-light">
                  Masuk ke SiKost <ArrowRight size={17} aria-hidden />
                </Link>
                <a href="#tanya-jawab" className="lp-pill lp-pill-ghost">
                  Tanya jawab
                </a>
              </div>

              <footer className="mt-20 w-full">
                <nav aria-label="Bagian halaman (kaki)">
                  <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px]">
                    {SECTIONS.slice(1).map((s) => (
                      <li key={s.id}>
                        <a href={`#${s.id}`} className="text-white/80 no-underline hover:text-white">
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <p className="mt-6 text-[13px] text-white/70">
                  © 2026 SiKost. Dibuat untuk pemilik dan pengelola kost.
                </p>
              </footer>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
