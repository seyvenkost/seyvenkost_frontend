import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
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
import { LineMark } from "./art";
import { useSmoothAnchors } from "./smoothScroll";

/**
 * Halaman depan untuk pengunjung yang belum masuk (path "/").
 * Gaya biru langit: seluruh halaman berada di satu lembar putih kebiruan bersudut bulat; beranda, multi-kost,
 * dan ajakan memakai latar biru bergradasi yang tenang, tanpa hiasan. Semua visual contoh statis, bukan data asli.
 */

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1180px] px-6 sm:px-10 ${className}`}>{children}</div>;
}

/** Jeda animasi (ms) untuk elemen yang muncul berurutan. */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Elemen ber-atribut data-reveal muncul perlahan saat masuk layar. */
function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => (el.dataset.shown = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.shown = "true";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref]);
}

/* ---------- Fitur ---------- */

const PHONE_ROWS = [
  { no: "04", name: "Dimas", note: "Lunas · 3 Des", tag: "Lunas", tone: "text-[#0b6a43]" },
  { no: "02", name: "Bayu", note: "Lewat tenggat 4 hari", tag: "Telat", tone: "text-[#c0352a]" },
  { no: "03", name: "Nadia", note: "Jatuh tempo 15 Des", tag: "Tempo", tone: "text-[#7a5200]" },
];

/** HP berisi layar papan SiKost, berdiri di depan lingkaran biru. */
function PhoneOnCircle() {
  return (
    <div className="relative mx-auto h-[540px] w-full max-w-[460px]" aria-hidden data-reveal style={d(120)}>
      <div className="absolute inset-x-0 bottom-0 mx-auto aspect-square w-full max-w-[440px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#9fd3fa,#74b8f0_55%,#5a9ee6)]" />
      <div className="lp-float absolute top-0 left-1/2 w-[300px] -translate-x-1/2 overflow-hidden rounded-[34px] bg-[linear-gradient(170deg,#3a6299,#5c90cc_45%,#8cc4f4)] p-4 pb-0 text-white shadow-[0_30px_60px_-28px_rgba(30,70,130,0.45)]">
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
        <div className="mt-2 flex items-center justify-between rounded-2xl bg-[#d6ebff] px-4 py-3 text-[14px] font-semibold text-[#0f2c52]">
          Papan kamar <ChevronRight size={16} />
        </div>
        <div className="mt-4 text-[11.5px] text-white/80">Perlu dicek</div>
        <div className="mt-2 rounded-2xl bg-white px-4 py-3 text-[#0f1e33]">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold">Sari · kamar 05</span>
            <ChevronRight size={16} className="text-[#93a1b3]" />
          </div>
          <p className="mt-0.5 text-[11.5px] text-[#55657a]">Bukti transfer Rp1.200.000 menunggu dicek</p>
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#55657a]">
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
    rot: "",
  },
  {
    icon: <Receipt size={30} strokeWidth={1.4} />,
    title: "Bukti transfer",
    body: "Penghuni mengunggah, Anda menyetujui. Kwitansi terbit.",
    rot: "",
  },
  {
    icon: <IdCard size={30} strokeWidth={1.4} />,
    title: "Data KTP penghuni",
    body: "Satu kamar 2–3 orang tetap tercatat lengkap.",
    rot: "",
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
    bg: "bg-[radial-gradient(circle_at_30%_25%,#8fcbf7,#4f97e2_70%)]",
  },
  {
    icon: <UserCog size={64} strokeWidth={1.1} />,
    chip: "Izin per kost",
    name: "Penjaga & staf",
    role: "Staf: hanya kost dan izin yang diberikan",
    bg: "bg-[radial-gradient(circle_at_30%_25%,#dcecfb,#8db7e0_75%)]",
  },
  {
    icon: <Smartphone size={64} strokeWidth={1.1} />,
    chip: "Aplikasi HP",
    name: "Penghuni",
    role: "Tagihan, bukti bayar, pintu, dan laporan",
    bg: "bg-[radial-gradient(circle_at_30%_25%,#9ccaf2,#4a88d6_80%)]",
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

/* ---------- halaman ---------- */

export function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useSmoothAnchors(root);
  return (
    <div className="lp" ref={root}>
      <LandingNav />

      <div className="lp-sheet">
        <main>
          {/* Beranda */}
          <section id="beranda" className="lp-hero scroll-mt-24">
            <div className="mx-auto flex max-w-[1180px] flex-col items-center px-6 pt-[150px] pb-[120px] text-center sm:px-10 lg:pt-[190px] lg:pb-[150px]">
              <h1
                style={d(80)}
                className="lp-in lp-display max-w-[820px] text-[38px] sm:text-[56px] lg:text-[64px]"
              >
                Administrasi kost, <span className="sm:block">rapi dari satu denah.</span>
              </h1>
              <p
                style={d(220)}
                className="lp-in mt-6 max-w-[560px] text-[17px] leading-[1.65] text-white sm:text-[18px]"
              >
                Tagihan, pembayaran, dan data penghuni dalam satu tempat. Untuk kost yang sudah digital maupun
                yang belum.
              </p>
              <div style={d(360)} className="lp-in mt-10 flex flex-wrap justify-center gap-3">
                <Link to="/login" className="lp-pill lp-pill-light">
                  Masuk ke SiKost <ArrowRight size={17} aria-hidden />
                </Link>
                <a href="#fitur" className="lp-pill lp-pill-ghost">
                  Lihat fitur
                </a>
              </div>
            </div>
          </section>

          {/* Pengantar */}
          <section className="py-20 lg:py-28">
            <Container className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
              <h2 data-reveal className="lp-display text-[34px] text-[#55657a] sm:text-[44px]">
                Aplikasi yang dibuat khusus, untuk urusan kost.
              </h2>
              <div data-reveal style={d(140)}>
                <p className="text-[21px] leading-[1.55] text-[#55657a] sm:text-[24px]">
                  Siapa yang sudah bayar, siapa yang telat, kamar mana yang kosong: semuanya terlihat dari
                  satu denah.
                </p>
                <p className="mt-5 text-[14px] text-[#93a1b3]">Prinsip SiKost</p>
              </div>
            </Container>
          </section>

          {/* Fitur */}
          <section id="fitur" className="scroll-mt-24 bg-white py-20 lg:py-28">
            <Container>
              <h2
                data-reveal
                className="lp-display mx-auto max-w-[900px] text-center text-[36px] sm:text-[52px] lg:text-[60px]"
              >
                Bagaimana SiKost membantu pemilik kost tiap bulan?
              </h2>

              <div className="mt-16 grid items-center gap-14 lg:grid-cols-[1fr_minmax(0,460px)_1fr] lg:gap-8">
                <div className="max-w-[340px]" data-reveal>
                  <span className="lp-ring size-16">
                    <Receipt size={28} strokeWidth={1.6} aria-hidden />
                  </span>
                  <h3 className="mt-6 text-[30px] font-semibold tracking-[-0.03em]">Papan kamar</h3>
                  <p className="mt-4 text-[16px] leading-[1.75] text-[#55657a]">
                    Setiap pagi Anda tahu yang perlu ditindak: bukti transfer yang menunggu, kamar yang lewat
                    tenggat, dan tagihan yang jatuh tempo. Dari HP maupun komputer.
                  </p>
                </div>

                <PhoneOnCircle />

                <ul className="flex flex-col items-center gap-0 lg:items-end">
                  {TILTS.map((t, i) => (
                    <li
                      key={t.title}
                      className={`lp-tilt w-full max-w-[300px] ${t.rot} ${i > 0 ? "mt-3" : ""}`}
                      data-reveal
                      style={{ zIndex: 3 - i, ...d(200 + i * 120) }}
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

              <ul className="mt-20 grid gap-8 border-t border-[#e3ebf4] pt-10 md:grid-cols-3">
                {MORE.map((m, i) => (
                  <li key={m.title} data-reveal style={d(i * 120)}>
                    <span className="lp-ring size-10" aria-hidden>
                      {m.icon}
                    </span>
                    <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.02em]">{m.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.7] text-[#55657a]">{m.body}</p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* Multi-kost */}
          <section id="multi-kost" className="lp-hero scroll-mt-24">
            <Container className="grid items-center gap-14 py-20 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-20 lg:py-28">
              <div className="order-2 lg:order-1" data-reveal style={d(160)}>
                <div className="lp-glass p-5" aria-hidden>
                  <div className="flex items-baseline justify-between px-1 text-[13px] font-semibold text-white/80">
                    <span>Semua kost</span>
                    <span>Desember</span>
                  </div>
                  <ul className="mt-3 flex flex-col gap-2">
                    {KOST.map((k) => (
                      <li key={k.name} className="rounded-2xl bg-white/90 px-4 py-3 text-[#0f1e33]">
                        <div className="flex items-center justify-between gap-3">
                          <span>
                            <span className="block text-[15px] font-semibold">{k.name}</span>
                            <span className="block text-[12px] text-[#55657a]">{k.kind}</span>
                          </span>
                          <span className="num text-[15px] font-bold">
                            {k.paid}
                            <span className="font-medium text-[#55657a]"> dari {k.total}</span>
                          </span>
                        </div>
                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#e2edf8]">
                          <div
                            className="lp-bar h-full rounded-full bg-[linear-gradient(90deg,#63aaf0,#3b7fd0)]"
                            style={{ "--w": `${(k.paid / k.total) * 100}%` } as CSSProperties}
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
              <div className="order-1 lg:order-2" data-reveal>
                <h2 className="lp-display text-[40px] sm:text-[54px] lg:text-[60px]">
                  Satu akun. <span className="block">Semua kost Anda.</span>{" "}
                  <span className="block text-[#cfe7ff]">Staf sesuai izin.</span>
                </h2>
                <p className="mt-7 max-w-[520px] text-[18px] leading-[1.65] text-white/90">
                  Admin melihat semua kost sekaligus. Staf hanya melihat kost yang ditugaskan, dengan izin
                  yang dipilih per kost: verifikasi bukti, catat tunai, buka pintu, atau listrik.
                </p>
              </div>
            </Container>
          </section>

          {/* Untuk siapa */}
          <section id="peran" className="scroll-mt-24 py-20 lg:py-28">
            <Container>
              <h2
                data-reveal
                className="lp-display mx-auto max-w-[760px] text-center text-[36px] sm:text-[50px] lg:text-[56px]"
              >
                Dipakai bersama oleh pemilik, staf, dan penghuni.
              </h2>
              <ul className="mt-16 grid gap-14 sm:grid-cols-3 sm:gap-8">
                {ROLES.map((r, i) => (
                  <li
                    key={r.name}
                    data-reveal
                    style={d(i * 140)}
                    className="group flex flex-col items-center text-center"
                  >
                    <div
                      className={`lp-orb relative grid size-[180px] place-items-center rounded-full text-white shadow-[0_24px_50px_-26px_rgba(40,100,180,0.45)] lg:size-[240px] ${r.bg}`}
                      aria-hidden
                    >
                      {r.icon}
                      <span className="absolute bottom-3 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0f1e33] shadow-[0_8px_20px_-10px_rgba(15,40,80,0.4)]">
                        {r.chip}
                      </span>
                    </div>
                    <h3 className="mt-7 text-[22px] font-semibold tracking-[-0.02em]">{r.name}</h3>
                    <p className="mt-1.5 max-w-[240px] text-[14.5px] leading-[1.55] text-[#55657a]">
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
              <div data-reveal>
                <h2 className="lp-display text-[36px] sm:text-[48px]">Pertanyaan yang sering muncul.</h2>
                <p className="mt-5 text-[16px] leading-[1.65] text-[#55657a]">
                  Dari pemilik kost sebelum mulai memakai SiKost.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {FAQ.map((f, i) => (
                  <details
                    key={f.q}
                    data-reveal
                    style={d(i * 90)}
                    className="group rounded-[22px] bg-[#eef4fa] px-5 sm:px-6"
                  >
                    <summary className="flex cursor-pointer list-none items-center gap-4 py-5 text-[16.5px] font-semibold [&::-webkit-details-marker]:hidden">
                      <span className="flex-1">{f.q}</span>
                      <span className="lp-ring size-9 flex-none transition-transform group-open:rotate-45">
                        <Plus size={17} aria-hidden />
                      </span>
                    </summary>
                    <p className="pb-6 text-[15px] leading-[1.7] text-[#55657a]">{f.a}</p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          {/* Ajakan + kaki halaman */}
          <section className="lp-hero">
            <div
              data-reveal
              className="relative mx-auto flex max-w-[640px] flex-col items-center px-6 pt-24 pb-16 text-center"
            >
              <LineMark size={48} />
              <h2 className="lp-display mt-8 text-[44px] sm:text-[60px]">
                Siap merapikan <span className="block text-[#cfe7ff]">kost Anda?</span>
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
