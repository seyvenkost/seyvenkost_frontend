import { Link } from "react-router";
import { ArrowRight, DoorOpen, Zap } from "lucide-react";
import { Badge } from "@/components/ui";
import type { BadgeTone } from "@/lib/status";

/**
 * Halaman depan untuk pengunjung yang belum masuk (path "/").
 * Semua visual di sini statis (contoh tampilan), bukan data asli.
 */

type Tone = "paid" | "due" | "late" | "pending" | "vacant" | "maint";
const STATUS: Record<Tone, string> = {
  paid: "Lunas",
  due: "Jatuh tempo",
  late: "Telat 4 hari",
  pending: "Cek bukti",
  vacant: "Kosong",
  maint: "Perbaikan",
};

const FLOORS: { label: string; rooms: { no: string; name?: string; tone: Tone }[] }[] = [
  {
    label: "Lantai 2",
    rooms: [
      { no: "07", name: "Dimas", tone: "paid" },
      { no: "08", name: "Sari", tone: "pending" },
      { no: "09", tone: "vacant" },
    ],
  },
  {
    label: "Lantai 1",
    rooms: [
      { no: "01", name: "Rina", tone: "paid" },
      { no: "02", name: "Bayu", tone: "late" },
      { no: "03", name: "Nadia", tone: "due" },
    ],
  },
];

function DemoPlan() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {FLOORS.map((f) => (
        <div key={f.label}>
          <div className="mb-1.5 px-1 text-[12px] font-semibold text-ink-2">{f.label}</div>
          <div className="plan">
            {f.rooms.map((r, i) => (
              <div
                key={r.no}
                className={`room tone-${r.tone} !h-[104px] cursor-default sm:!h-[118px]`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="plate plate-sm">{r.no}</span>
                {r.name ? <span className="room-name">{r.name}</span> : null}
                <span className="room-status">{STATUS[r.tone]}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DemoReceipt() {
  return (
    <div className="w-[230px] overflow-hidden rounded-[20px] shadow-[0_18px_40px_rgba(3,7,98,0.16)]" aria-hidden>
      <div className="bg-carbon px-4 py-3 text-[12px] font-semibold text-white">Kwitansi pembayaran</div>
      <div className="perforation" />
      <div className="receipt">
        <div className="text-[12px] text-ink-2">Kamar 01 · Desember</div>
        <div className="font-display text-[22px]">Rp1.350.000</div>
        <div className="mt-1 text-[12px] text-ink-2">Transfer BCA, dicek 10 Des</div>
        <div className="mt-3 flex justify-end">
          <span className="stamp !text-[15px]">LUNAS</span>
        </div>
      </div>
    </div>
  );
}

const INVOICES: { no: string; room: string; amount: string; tone: BadgeTone; status: string }[] = [
  { no: "INV/2026/12/0001", room: "01", amount: "Rp1.350.000", tone: "paid", status: "Lunas" },
  { no: "INV/2026/12/0002", room: "02", amount: "Rp1.200.000", tone: "late", status: "Telat" },
  { no: "INV/2026/12/0003", room: "03", amount: "Rp1.200.000", tone: "due", status: "Jatuh tempo" },
  { no: "INV/2026/12/0008", room: "08", amount: "Rp1.450.000", tone: "pending", status: "Cek bukti" },
];

function DemoInvoices() {
  return (
    <div className="card !p-0 overflow-hidden" aria-hidden>
      <div className="flex items-center justify-between border-b border-rule px-5 py-3.5">
        <span className="font-semibold">Tagihan Desember</span>
        <span className="text-[13px] text-ink-2">terbit 1 Des</span>
      </div>
      <ul>
        {INVOICES.map((r) => (
          <li key={r.no} className="flex items-center gap-3 border-b border-rule px-5 py-3 last:border-0">
            <span className="plate plate-sm">{r.room}</span>
            <span className="hidden flex-1 truncate text-[13px] text-ink-2 sm:block">{r.no}</span>
            <span className="num flex-1 text-right font-semibold sm:flex-none">{r.amount}</span>
            <span className="w-[108px] text-[13px]">
              <Badge tone={r.tone}>{r.status}</Badge>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoDevices() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="card flex items-center gap-4">
        <span className="grid size-11 flex-none place-items-center rounded-full bg-late-soft text-late-ink">
          <Zap size={20} strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Listrik kamar 02 ditahan</div>
          <div className="text-[13px] text-ink-2">Tagihan lewat tenggat. Menyala lagi setelah lunas.</div>
        </div>
      </div>
      <div className="card flex items-center gap-4">
        <span className="grid size-11 flex-none place-items-center rounded-full bg-paid-soft text-paid-ink">
          <DoorOpen size={20} strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Pintu kamar 07 dibuka</div>
          <div className="text-[13px] text-ink-2">Oleh Dimas lewat aplikasi, 21.14</div>
        </div>
      </div>
    </div>
  );
}

function Feature({
  title,
  body,
  visual,
  flip,
}: {
  title: string;
  body: string;
  visual: React.ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={flip ? "md:order-2" : undefined}>
        <h3 className="font-display text-[28px] leading-[1.15] sm:text-[34px]">{title}</h3>
        <p className="mt-4 max-w-[460px] text-[16px] leading-7 text-ink-2">{body}</p>
      </div>
      <div className={flip ? "md:order-1" : undefined}>{visual}</div>
    </div>
  );
}

const STEPS = [
  { title: "Gambar denah kost", body: "Masukkan lantai, nomor kamar, dan harga sewa. Denah ini jadi halaman utama Anda." },
  { title: "Daftarkan penghuni", body: "Buat kontrak per kamar. Tagihan bulanan terbit sendiri sesuai tanggal kontrak." },
  { title: "Pantau dari satu layar", body: "Warna kamar berubah mengikuti status bayar. Yang perlu ditindak langsung kelihatan." },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-wall text-ink">
      <header className="mx-auto flex h-[72px] max-w-[1160px] items-center gap-6 px-5 sm:px-8">
        <Link to="/" className="font-display text-[22px] text-ink no-underline">
          SiKost
        </Link>
        <nav aria-label="Halaman depan" className="ml-auto hidden items-center gap-7 text-[14px] font-medium sm:flex">
          <a href="#fitur" className="text-ink no-underline hover:text-carbon">
            Fitur
          </a>
          <a href="#cara-kerja" className="text-ink no-underline hover:text-carbon">
            Cara kerja
          </a>
          <a href="#penghuni" className="text-ink no-underline hover:text-carbon">
            Aplikasi penghuni
          </a>
        </nav>
        <Link to="/login" className="btn btn-primary ml-auto sm:ml-0">
          Masuk
        </Link>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1160px] px-5 pt-10 pb-16 text-center sm:px-8 sm:pt-16">
          <h1 className="font-display mx-auto max-w-[860px] text-[40px] leading-[1.05] sm:text-[64px]">
            Kost rapi dari satu denah.
          </h1>
          <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-7 text-ink-2">
            Tagihan terbit sendiri tiap bulan, bukti transfer dicek sekali klik, listrik dan pintu kamar ikut status
            bayar penghuni.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="btn btn-primary btn-lg">
              Masuk ke dasbor <ArrowRight size={18} aria-hidden />
            </Link>
            <a href="#cara-kerja" className="btn btn-lg">
              Lihat cara kerja
            </a>
          </div>

          <div className="relative mx-auto mt-14 max-w-[900px] text-left">
            <div className="rounded-[32px] bg-paper p-4 shadow-[0_30px_80px_rgba(3,7,98,0.10)] sm:p-7">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 px-1">
                <span className="font-display text-[20px]">Kost Melati</span>
                <span className="text-[13px] text-ink-2">5 dari 6 kamar terisi</span>
              </div>
              <DemoPlan />
            </div>
            <div className="absolute -right-6 -bottom-10 hidden lg:block">
              <DemoReceipt />
            </div>
          </div>
        </section>

        {/* Fitur */}
        <section id="fitur" className="scroll-mt-6 bg-paper py-20 sm:py-28">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-20 px-5 sm:gap-28 sm:px-8">
            <div className="max-w-[640px]">
              <h2 className="font-display text-[34px] leading-[1.1] sm:text-[46px]">
                Pekerjaan bulanan yang dulu dicatat di buku.
              </h2>
            </div>
            <Feature
              title="Tagihan terbit sendiri"
              body="Setiap kontrak punya tanggal tagih. SiKost membuat tagihan tepat waktu, memberi nomor, dan menandai yang lewat tenggat. Anda tinggal melihat siapa yang belum bayar."
              visual={<DemoInvoices />}
            />
            <Feature
              flip
              title="Bukti transfer, cek sekali klik"
              body="Penghuni mengunggah bukti dari aplikasi. Anda membandingkan nominal di satu layar, lalu menyetujui. Kwitansi langsung tersedia untuk penghuni."
              visual={
                <div className="flex justify-center rounded-[28px] bg-wall p-10 sm:p-14">
                  <DemoReceipt />
                </div>
              }
            />
            <Feature
              title="Listrik dan pintu ikut status bayar"
              body="Kamar dengan tagihan telat bisa ditahan listriknya dari dasbor, dan otomatis menyala lagi saat lunas. Setiap buka pintu tercatat, siapa dan jam berapa."
              visual={<DemoDevices />}
            />
          </div>
        </section>

        {/* Cara kerja */}
        <section id="cara-kerja" className="scroll-mt-6 py-20 sm:py-28">
          <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
            <h2 className="font-display text-[34px] leading-[1.1] sm:text-[46px]">Mulai dalam tiga langkah.</h2>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-[28px] bg-paper p-7">
                  <span className="font-display grid size-11 place-items-center rounded-full bg-carbon-wash text-[18px] text-carbon">
                    {i + 1}
                  </span>
                  <h3 className="mt-6 text-[19px] font-bold">{s.title}</h3>
                  <p className="mt-2 leading-6 text-ink-2">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Aplikasi penghuni */}
        <section id="penghuni" className="scroll-mt-6 pb-20 sm:pb-28">
          <div className="mx-auto grid max-w-[1080px] items-center gap-10 px-5 sm:px-8 md:grid-cols-[1fr_auto] md:gap-16">
            <div>
              <h2 className="font-display text-[34px] leading-[1.1] sm:text-[46px]">Penghuni cukup pegang HP.</h2>
              <p className="mt-5 max-w-[500px] text-[16px] leading-7 text-ink-2">
                Lewat aplikasi penghuni, mereka melihat tagihan, mengunggah bukti bayar, membuka pintu kamar, dan
                melaporkan kerusakan. Pesan WhatsApp untuk menagih jadi jauh lebih sedikit.
              </p>
            </div>
            <div
              className="mx-auto w-[260px] rounded-[40px] bg-ink p-2.5 shadow-[0_30px_60px_rgba(3,7,98,0.22)]"
              aria-hidden
            >
              <div className="flex flex-col gap-3 rounded-[32px] bg-wall p-4 pt-6">
                <div className="text-[13px] text-ink-2">Halo, Rina</div>
                <div className="rounded-[20px] bg-paper p-4">
                  <div className="text-[12px] text-ink-2">Tagihan Januari</div>
                  <div className="font-display text-[22px]">Rp1.350.000</div>
                  <div className="mt-0.5 text-[12px] text-ink-2">Jatuh tempo 5 Jan</div>
                  <div className="btn btn-primary btn-sm mt-3 w-full">Unggah bukti</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[18px] bg-paper p-3 text-[13px] font-semibold">
                    <DoorOpen size={18} strokeWidth={1.75} className="mb-2 text-carbon" />
                    Buka pintu
                  </div>
                  <div className="rounded-[18px] bg-paper p-3 text-[13px] font-semibold">
                    <Zap size={18} strokeWidth={1.75} className="mb-2 text-carbon" />
                    Listrik nyala
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ajakan akhir */}
        <section className="px-5 pb-16 sm:px-8">
          <div className="mx-auto max-w-[1160px] rounded-[36px] bg-carbon px-6 py-16 text-center text-white sm:py-20">
            <h2 className="font-display mx-auto max-w-[640px] text-[32px] leading-[1.1] sm:text-[46px]">
              Lihat denah kost Anda hari ini.
            </h2>
            <p className="mx-auto mt-4 max-w-[440px] text-white/75">
              Masuk dengan akun pemilik atau staf yang sudah didaftarkan.
            </p>
            <Link
              to="/login"
              className="btn btn-lg mt-8 !bg-white !text-carbon hover:!bg-carbon-wash"
            >
              Masuk ke dasbor <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-5 pb-10 text-[13px] text-ink-2 sm:px-8">
        <span className="font-display text-[16px] text-ink">SiKost</span>
        <span>Administrasi kost: tagihan, pembayaran, listrik, dan pintu.</span>
      </footer>
    </div>
  );
}
