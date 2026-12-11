import { useState, type CSSProperties, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ArrowLeft, Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { USE_MOCK } from "@/api/client";
import { errorMessage } from "@/api/errors";
import { LineMark } from "@/features/landing/art";
import { useAuth } from "./AuthProvider";

/** Akun contoh mode dummy: klik untuk mengisi form. Sandi semuanya "password". */
const DEMO_ACCOUNTS = [
  { email: "owner@sikost.test", name: "Lavinia", role: "Admin", scope: "Semua kost" },
  { email: "staff@sikost.test", name: "Pak Darto", role: "Staf", scope: "Lavinia & Melati" },
  { email: "sari@sikost.test", name: "Sari", role: "Staf", scope: "Kenanga" },
];

/**
 * Halaman masuk admin dan staf, pas satu layar (tidak bisa digulir). Gayanya mengikuti halaman depan:
 * lembar putih bersudut bulat di atas latar biru muda; di desktop, panel kanan bergradasi biru berisi denah kost
 * bergaris putih dengan warna kamar sesuai status bayar.
 */
export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const [identifier, setIdentifier] = useState(USE_MOCK ? DEMO_ACCOUNTS[0].email : "");
  const [password, setPassword] = useState(USE_MOCK ? "password" : "");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Isi email dan kata sandi.");
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await login(identifier, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="lp h-dvh !min-h-0 overflow-hidden p-2.5 sm:p-4 lg:p-6">
      <div className="lp-sheet-fit flex h-full text-[#0f1e33]">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col px-6 py-6 sm:px-12 lg:max-w-[540px] lg:px-14 lg:py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 self-start text-[18px] font-bold tracking-[-0.03em] text-[#0f1e33] no-underline"
            aria-label="SiKost, halaman depan"
          >
            <LineMark size={28} />
            SiKost
          </Link>

          <main className="flex min-h-0 flex-1 items-center py-4">
            <div className="login-enter w-full max-w-[380px]">
              <h1 className="text-[28px] leading-tight font-bold tracking-[-0.025em]">Masuk ke SiKost</h1>
              <p className="mt-2 text-[15px] leading-6 text-[#55657a] [@media(max-height:820px)]:hidden">
                Gunakan akun admin atau staf yang didaftarkan pemilik kost.
              </p>

              <form
                onSubmit={submit}
                noValidate
                className="mt-7 flex flex-col gap-4 [@media(max-height:820px)]:mt-5"
              >
                {error ? (
                  <div
                    role="alert"
                    className="rounded-[10px] border border-[#f5c9c4] bg-[#fdf1ef] px-3.5 py-2.5 text-[14px] text-[#b4352a]"
                  >
                    {error}
                  </div>
                ) : null}
                <div>
                  <label htmlFor="login-email" className="lp-label">
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    className="lp-input"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
                <div>
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="login-password" className="lp-label">
                      Kata sandi
                    </label>
                    <button
                      type="button"
                      className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-[#3b7fd0] hover:underline"
                      onClick={() => setError("Minta admin kost mengatur ulang kata sandi Anda.")}
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="lp-input !pr-11"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-[#93a1b3] hover:text-[#0f1e33]"
                    >
                      {showPassword ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  aria-busy={busy || undefined}
                  className="login-btn mt-2"
                >
                  {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : null}
                  Masuk
                </button>
              </form>

              {USE_MOCK ? (
                <section className="mt-8 [@media(max-height:820px)]:mt-6" aria-labelledby="demo-title">
                  <div className="flex items-center gap-3 text-[12.5px] text-[#93a1b3]">
                    <h2 id="demo-title" className="font-semibold text-[#55657a]">
                      Akun contoh
                    </h2>
                    <span className="h-px flex-1 bg-[#e6ecf3]" />
                    <span>sandi: password</span>
                  </div>
                  <ul className="mt-3 divide-y divide-[#eef2f7] overflow-hidden rounded-xl border border-[#e3ebf4]">
                    {DEMO_ACCOUNTS.map((a) => {
                      const picked = identifier === a.email;
                      return (
                        <li key={a.email}>
                          <button
                            type="button"
                            aria-pressed={picked}
                            onClick={() => {
                              setIdentifier(a.email);
                              setPassword("password");
                              setError(undefined);
                            }}
                            className={`flex w-full cursor-pointer items-center gap-3 border-0 px-3.5 py-2.5 text-left transition-colors ${
                              picked ? "bg-[#f3f8fd]" : "bg-white hover:bg-[#f8fafc]"
                            }`}
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-semibold">
                                {a.name}
                                <span className="ml-2 text-[12px] font-medium text-[#93a1b3]">
                                  {a.role} · {a.scope}
                                </span>
                              </span>
                              <span className="block truncate text-[12.5px] text-[#55657a] [@media(max-height:720px)]:hidden">
                                {a.email}
                              </span>
                            </span>
                            <span
                              className={`grid size-5 flex-none place-items-center rounded-full transition-colors ${
                                picked ? "bg-[#3b7fd0] text-white" : "border border-[#d5dfea]"
                              }`}
                            >
                              {picked ? <Check size={12} strokeWidth={3} aria-hidden /> : null}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ) : null}
            </div>
          </main>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#93a1b3]">
            <span>Penghuni masuk lewat aplikasi SiKost di HP.</span>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[#55657a] no-underline hover:text-[#0f1e33]"
            >
              <ArrowLeft size={14} aria-hidden /> Halaman depan
            </Link>
          </div>
        </div>

        <PlanPanel />
      </div>
    </div>
  );
}

/* ---------- Panel denah (desktop) ---------- */

type Status = "paid" | "due" | "late" | "pending" | "vacant";
const FILL: Record<Status, string> = {
  paid: "#e3f4ec",
  due: "#fdf1d6",
  late: "#fbe3e0",
  pending: "#e4ecfb",
  vacant: "#f4f8fd",
};
const INK: Record<Status, string> = {
  paid: "#1f7a54",
  due: "#8a6210",
  late: "#b4352a",
  pending: "#2f5fb5",
  vacant: "#7d8ea5",
};

const W = 160; // lebar kamar
const TOP = { y: 20, h: 150 };
const BOTTOM = { y: 230, h: 150 };
const ROOMS: {
  no: string;
  name?: string;
  status: Status;
  label: string;
  row: "top" | "bottom";
  col: number;
}[] = [
  { no: "A1", name: "Andi", status: "paid", label: "Lunas", row: "top", col: 0 },
  { no: "A2", name: "Putri", status: "paid", label: "Lunas", row: "top", col: 1 },
  { no: "A3", name: "Rizky", status: "late", label: "Telat 7 hari", row: "top", col: 2 },
  { no: "B1", name: "Ayu", status: "due", label: "Tempo 15 Des", row: "bottom", col: 0 },
  { no: "B2", name: "Bima", status: "pending", label: "Cek bukti", row: "bottom", col: 1 },
  { no: "B3", status: "vacant", label: "Kosong", row: "bottom", col: 2 },
];

const delay = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;

/** Denah satu lantai: dinding garis, pintu berayun, jendela, tangga, dan warna kamar sesuai status bayar. */
function FloorPlan() {
  const wall = "#ffffff";
  // celah pintu di dinding koridor (atas: y=170, bawah: y=230)
  const topDoors = [0, 1, 2].map((c) => 20 + c * W + 100);
  const bottomDoors = [0, 1, 2].map((c) => 20 + c * W + 100);
  const segments = (y: number, doors: number[]) => {
    const xs = [20, ...doors.flatMap((x) => [x, x + 36]), 500];
    const out: string[] = [];
    for (let i = 0; i < xs.length; i += 2) out.push(`M${xs[i]} ${y}H${xs[i + 1]}`);
    return out.join("");
  };

  return (
    <svg
      viewBox="0 0 520 400"
      className="h-auto w-full"
      role="img"
      aria-label="Contoh denah Kost Melati lantai 1"
    >
      {/* isi kamar */}
      {ROOMS.map((r, i) => {
        const x = 20 + r.col * W;
        const { y, h } = r.row === "top" ? TOP : BOTTOM;
        return (
          <g key={r.no} className="plan-room" style={delay(250 + i * 90)}>
            <rect x={x} y={y} width={W} height={h} fill={FILL[r.status]} />
            {r.status === "late" ? (
              <rect x={x} y={y} width={W} height={h} fill="url(#hatch)" opacity="0.55" />
            ) : null}
            <text x={x + 16} y={y + 30} fontSize="13" fontWeight="700" fill="#0f1e33">
              {r.no}
            </text>
            {r.name ? (
              <text x={x + 16} y={y + 49} fontSize="12.5" fill="#55657a">
                {r.name}
              </text>
            ) : null}
            <text
              x={x + 16}
              y={r.row === "top" ? y + h - 46 : y + h - 18}
              fontSize="12"
              fontWeight="600"
              fill={INK[r.status]}
            >
              {r.label}
            </text>
          </g>
        );
      })}

      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#f3b9b2" strokeWidth="3" />
        </pattern>
      </defs>

      {/* koridor */}
      <text x="40" y="205" fontSize="11" letterSpacing="2" fill="rgb(255 255 255 / 0.8)">
        KORIDOR
      </text>

      <g fill="none" stroke={wall} strokeLinecap="round">
        {/* dinding luar, dengan celah pintu masuk di kiri koridor */}
        <path d="M20 185V20H500V380H20V215" strokeWidth="3" />
        {/* dinding pemisah kamar */}
        <path d="M180 20V170M340 20V170M180 230V380M340 230V380" strokeWidth="2" />
        {/* dinding koridor dengan celah pintu */}
        <path d={segments(170, topDoors)} strokeWidth="2" />
        <path d={segments(230, bottomDoors)} strokeWidth="2" />
        {/* daun pintu & ayunannya */}
        <g strokeWidth="1.2">
          {topDoors.map((x) => (
            <path key={x} d={`M${x} 170V134M${x} 134A36 36 0 0 1 ${x + 36} 170`} strokeDasharray="0" />
          ))}
          {bottomDoors.map((x) => (
            <path key={x} d={`M${x + 36} 230V266M${x + 36} 266A36 36 0 0 1 ${x} 230`} />
          ))}
        </g>
        {/* jendela di dinding atas dan bawah */}
        <g strokeWidth="1.2">
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <rect x={20 + c * W + 50} y="17" width="60" height="6" fill="#6aa8e8" />
              <rect x={20 + c * W + 50} y="377" width="60" height="6" fill="#6aa8e8" />
            </g>
          ))}
        </g>
        {/* tangga di ujung koridor */}
        <g strokeWidth="1" stroke="rgb(255 255 255 / 0.7)">
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${452 + i * 8} 176V224`} />
          ))}
        </g>
      </g>
      {/* penanda pintu masuk */}
      <path
        d="M4 200H16M12 196L16 200L12 204"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const LEGEND: { s: Status; label: string }[] = [
  { s: "paid", label: "Lunas" },
  { s: "due", label: "Jatuh tempo" },
  { s: "late", label: "Telat" },
  { s: "pending", label: "Cek bukti" },
  { s: "vacant", label: "Kosong" },
];

function PlanPanel() {
  return (
    <aside aria-hidden className="lp-hero hidden min-h-0 flex-1 flex-col p-10 lg:flex xl:p-12">
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="font-semibold text-white">Kost Melati · Lantai 1</span>
        <span className="text-white/80">Desember 2026</span>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center py-6">
        <div className="w-full max-w-[600px] [@media(max-height:760px)]:max-w-[480px]">
          <FloorPlan />
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[12.5px] text-white/85">
            {LEGEND.map((l) => (
              <li key={l.s} className="flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[3px] ring-1 ring-white/50"
                  style={{ background: FILL[l.s] }}
                />
                {l.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="max-w-[440px] text-[14px] leading-6 text-white/85">
        Setelah masuk, denah seperti ini menjadi halaman utama: warna setiap kamar mengikuti status bayar
        penghuninya.
      </p>
    </aside>
  );
}
