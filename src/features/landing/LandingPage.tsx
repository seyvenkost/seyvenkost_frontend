import { Link } from "react-router";
import { ArrowRight, DoorOpen, Zap } from "lucide-react";
import { Badge, Sky } from "@/components/ui";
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
    <div className="w-[230px] overflow-hidden rounded-[20px] shadow-[var(--shadow-soft)]" aria-hidden>
      <div className="bg-[image:var(--gradient-ink)] px-4 py-3 text-[12px] font-semibold text-white">Kwitansi pembayaran</div>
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

/** Ubin ikon putih, sama dengan ubin di atas kartu login. */
function IconTile({ children, tone }: { children: React.ReactNode; tone?: "late" | "paid" }) {
  const color = tone === "late" ? "text-late-ink" : tone === "paid" ? "text-paid-ink" : "text-ink";
  return (
    <span className={`grid size-11 flex-none place-items-center rounded-[14px] bg-paper shadow-[var(--shadow-tile)] ${color}`}>
      {children}
    </span>
  );
}

function DemoDevices() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="card flex items-center gap-4">
        <IconTile tone="late">
          <Zap size={20} strokeWidth={1.75} />
        </IconTile>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Listrik kamar 02 ditahan</div>
          <div className="text-[13px] text-ink-2">Tagihan lewat tenggat. Menyala lagi setelah lunas.</div>
        </div>
      </div>
      <div className="card flex items-center gap-4">
        <IconTile tone="paid">
          <DoorOpen size={20} strokeWidth={1.75} />
        </IconTile>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Pintu kamar 07 dibuka</div>
          <div className="text-[13px] text-ink-2">Oleh Dimas lewat aplikasi, 21.14</div>
        </div>
      </div>
    </div>
  );
}

function Feature({ title, body, visual, flip }: { title: string; body: string; visual: React.ReactNode; flip?: boolean }) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={flip ? "md:order-2" : undefined}>
        <h3 className="font-display text-[26px] leading-[1.15] sm:text-[30px]">{title}</h3>
        <p className="mt-3 max-w-[440px] text-[15.5px] leading-7 text-ink-2">{body}</p>
      </div>
      <div className={flip ? "md:order-1" : undefined}>{visual}</div>
    </div>
  );
}

const STEPS = [
  { title: "Gambar denah kost", body: "Lantai, nomor kamar, dan harga sewa. Denah ini jadi halaman utama." },
  { title: "Daftarkan penghuni", body: "Satu kontrak per kamar. Tagihan bulanan terbit sesuai tanggal kontrak." },
  { title: "Pantau dari denah", body: "Warna kamar mengikuti status bayar. Yang perlu ditindak langsung kelihatan." },
];

const TENANT_ACTIONS = [
  { title: "Lihat tagihan", body: "Rincian sewa, listrik, dan denda bulan berjalan." },
  { title: "Unggah bukti bayar", body: "Foto struk transfer, menunggu dicek pemilik." },
  { title: "Buka pintu kamar", body: "Dari HP, tercatat di riwayat pintu." },
  { title: "Lapor kerusakan", body: "Dengan foto, statusnya bisa diikuti." },
];

export function LandingPage() {
  return (
    <div className="min-h-screen text-ink">
      {/* Langit pembuka */}
      <div className="relative">
        <Sky />
        <header className="relative mx-auto flex h-[72px] max-w-[1160px] items-center gap-6 px-5 sm:px-8">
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

        <section className="relative mx-auto max-w-[1160px] px-5 pt-10 pb-20 text-center sm:px-8 sm:pt-16 sm:pb-28">
          <h1 className="font-display mx-auto max-w-[820px] text-[40px] leading-[1.05] sm:text-[60px]">
            Kost rapi dari satu denah.
          </h1>
          <p className="mx-auto mt-5 max-w-[540px] text-[17px] leading-7 text-ink-2">
            Tagihan terbit sendiri tiap bulan, bukti transfer dicek sekali klik, listrik dan pintu kamar ikut status
            bayar penghuni.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="btn btn-primary btn-lg">
              Masuk ke dasbor <ArrowRight size={18} aria-hidden />
            </Link>
            <a href="#fitur" className="btn btn-lg">
              Lihat fitur
            </a>
          </div>

          <div className="mx-auto mt-14 max-w-[880px] rounded-[var(--radius-sheet)] border border-white/80 bg-paper p-4 text-left shadow-[var(--shadow-soft)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 px-1">
              <span className="font-display text-[19px]">Kost Melati</span>
              <span className="text-[13px] text-ink-2">5 dari 6 kamar terisi</span>
            </div>
            <DemoPlan />
          </div>
        </section>
      </div>

      {/* Lembar putih, sama dengan lembar konten di dasbor */}
      <main className="relative px-2 sm:px-3">
        <div className="mx-auto max-w-[1240px] rounded-[var(--radius-sheet)] border border-white/80 bg-paper shadow-[var(--shadow-soft)]">
          <section id="fitur" className="scroll-mt-6 px-5 py-16 sm:px-12 sm:py-24">
            <div className="mx-auto flex max-w-[1040px] flex-col gap-16 sm:gap-24">
              <h2 className="font-display max-w-[600px] text-[32px] leading-[1.1] sm:text-[42px]">
                Pekerjaan bulanan yang dulu dicatat di buku.
              </h2>
              <Feature
                title="Tagihan terbit sendiri"
                body="Setiap kontrak punya tanggal tagih. SiKost membuat tagihan tepat waktu, memberi nomor, dan menandai yang lewat tenggat."
                visual={<DemoInvoices />}
              />
              <Feature
                flip
                title="Bukti transfer, cek sekali klik"
                body="Penghuni mengunggah bukti dari aplikasi. Anda membandingkan nominal di satu layar lalu menyetujui. Kwitansi langsung tersedia."
                visual={
                  <div className="flex justify-center rounded-[var(--radius-card)] bg-field p-10 sm:p-14">
                    <DemoReceipt />
                  </div>
                }
              />
              <Feature
                title="Listrik dan pintu ikut status bayar"
                body="Listrik kamar yang telat bisa ditahan dari dasbor dan menyala lagi saat lunas. Setiap buka pintu tercatat, siapa dan jam berapa."
                visual={<DemoDevices />}
              />
            </div>
          </section>

          <section id="cara-kerja" className="scroll-mt-6 border-t border-rule px-5 py-16 sm:px-12 sm:py-20">
            <div className="mx-auto grid max-w-[1040px] gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
              <h2 className="font-display text-[32px] leading-[1.1] sm:text-[42px]">Mulai dalam tiga langkah.</h2>
              <ol className="divide-y divide-rule">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-5 py-5 first:pt-0 last:pb-0">
                    <span className="num w-6 flex-none pt-0.5 text-[15px] font-semibold text-ink-3">{i + 1}</span>
                    <div>
                      <h3 className="text-[17px] font-semibold">{s.title}</h3>
                      <p className="mt-1 leading-6 text-ink-2">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="penghuni" className="scroll-mt-6 border-t border-rule px-5 py-16 sm:px-12 sm:py-20">
            <div className="mx-auto grid max-w-[1040px] gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
              <div>
                <h2 className="font-display text-[32px] leading-[1.1] sm:text-[42px]">Penghuni cukup pegang HP.</h2>
                <p className="mt-4 max-w-[400px] leading-7 text-ink-2">
                  Aplikasi penghuni mengurangi pesan WhatsApp soal tagihan dan kunci.
                </p>
              </div>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {TENANT_ACTIONS.map((a) => (
                  <li key={a.title} className="border-t border-rule py-4">
                    <h3 className="text-[16px] font-semibold">{a.title}</h3>
                    <p className="mt-1 text-[14px] leading-6 text-ink-2">{a.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>

      {/* Langit penutup, sama dengan halaman login */}
      <section className="relative mt-[-28px] overflow-hidden pt-28 pb-36 text-center">
        <Sky />
        <div className="relative px-5">
          <h2 className="font-display mx-auto max-w-[600px] text-balance text-[32px] leading-[1.1] sm:text-[42px]">
            Lihat denah kost Anda hari ini.
          </h2>
          <p className="mx-auto mt-3 max-w-[420px] text-ink-2">Masuk dengan akun pemilik atau staf yang sudah didaftarkan.</p>
          <Link to="/login" className="btn btn-primary btn-lg mt-7">
            Masuk ke dasbor <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <footer className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-5 pb-6 text-[13px] text-ink-2 sm:px-8">
          <span className="font-display text-[16px] text-ink">SiKost</span>
          <span>Administrasi kost: tagihan, pembayaran, listrik, dan pintu.</span>
        </footer>
      </section>
    </div>
  );
}
