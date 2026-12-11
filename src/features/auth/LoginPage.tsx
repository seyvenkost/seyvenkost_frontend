import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { USE_MOCK } from "@/api/client";
import { errorMessage } from "@/api/errors";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "./AuthProvider";

/** Akun contoh mode dummy: klik untuk mengisi form. Sandi semuanya "password". */
const DEMO_ACCOUNTS = [
  { email: "owner@sikost.test", name: "Lavinia", role: "Admin", scope: "Semua kost" },
  { email: "staff@sikost.test", name: "Pak Darto", role: "Staf", scope: "Lavinia & Melati" },
  { email: "sari@sikost.test", name: "Sari", role: "Staf", scope: "Kenanga" },
];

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
    <div className="flex min-h-screen bg-wall">
      <div className="flex min-w-0 flex-1 flex-col px-6 py-6 sm:px-12 lg:max-w-[600px]">
        <Link to="/" className="self-start no-underline" aria-label="SiKost, halaman depan">
          <Logo />
        </Link>

        <main className="flex flex-1 items-center py-10">
          <div className="w-full max-w-[380px]">
            <h1 className="font-display text-[34px] leading-[1.1] tracking-[-0.03em]">Masuk</h1>
            <p className="mt-2 text-[15px] text-ink-2">Untuk admin dan staf kost.</p>

            <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-4">
              {error ? (
                <div
                  role="alert"
                  className="rounded-xl bg-late-soft px-3.5 py-3 text-[14px] font-semibold text-late-ink"
                >
                  {error}
                </div>
              ) : null}
              <div>
                <label htmlFor="login-email" className="field-label">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  className="input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor="login-password" className="field-label">
                    Kata sandi
                  </label>
                  <button
                    type="button"
                    className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-carbon hover:underline"
                    onClick={() => setError("Minta admin kost mengatur ulang kata sandi Anda.")}
                  >
                    Lupa?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="input !pr-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink-3 hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                aria-busy={busy || undefined}
                className="btn btn-primary mt-2 h-12 w-full text-[15px]"
              >
                {busy ? <LoaderCircle size={17} className="animate-spin" aria-hidden /> : null}
                Masuk
                {busy ? null : <ArrowRight size={17} aria-hidden />}
              </button>
            </form>

            {USE_MOCK ? (
              <section className="mt-9" aria-labelledby="demo-title">
                <div className="flex items-baseline justify-between">
                  <h2 id="demo-title" className="text-[13px] font-semibold text-ink">
                    Akun contoh
                  </h2>
                  <span className="text-[12.5px] text-ink-3">sandi: password</span>
                </div>
                <ul className="mt-2.5 flex flex-col gap-1.5">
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
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 px-3 py-2.5 text-left transition-[background-color,box-shadow] ${
                            picked
                              ? "bg-paper shadow-[var(--shadow-tile)]"
                              : "bg-transparent hover:bg-[rgba(21,33,59,0.045)]"
                          }`}
                        >
                          <span
                            className={`grid size-8 flex-none place-items-center rounded-full text-[13px] font-bold ${
                              picked ? "bg-ink text-white" : "bg-[#e8e5de] text-ink-2"
                            }`}
                          >
                            {a.name[0]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[14px] font-semibold text-ink">{a.name}</span>
                            <span className="block truncate text-[12.5px] text-ink-2">{a.email}</span>
                          </span>
                          <span className="text-right text-[12px] leading-4 text-ink-2">
                            <span className="block font-semibold text-ink">{a.role}</span>
                            {a.scope}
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

        <p className="text-[13px] text-ink-3">Penghuni masuk lewat aplikasi SiKost di HP.</p>
      </div>

      <LoginShowcase />
    </div>
  );
}

type Tone = "paid" | "due" | "late" | "pending" | "vacant";
const ROOMS: { no: string; name?: string; tone: Tone; status: string }[][] = [
  [
    { no: "A1", name: "Andi", tone: "paid", status: "Lunas" },
    { no: "A2", name: "Putri", tone: "paid", status: "Lunas" },
    { no: "A3", name: "Rizky", tone: "late", status: "Telat 7 hari" },
  ],
  [
    { no: "B1", name: "Ayu", tone: "paid", status: "Lunas" },
    { no: "B2", name: "Bima", tone: "pending", status: "Cek bukti" },
    { no: "B3", tone: "vacant", status: "Kosong" },
  ],
];

/** Panel kanan (desktop): contoh papan kost, sama dengan yang dilihat setelah masuk. */
function LoginShowcase() {
  return (
    <aside
      aria-hidden
      className="relative m-3 hidden flex-1 flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-10 text-white lg:flex xl:p-14"
    >
      <span className="self-start rounded-lg bg-white/10 px-2.5 py-1 text-[12px] font-semibold text-white/75">
        Contoh tampilan
      </span>

      <div className="mx-auto w-full max-w-[540px] py-8">
        <p className="text-[13px] font-semibold text-white/55">Papan · Kost Melati · Desember</p>
        <p className="mt-2 text-[34px] leading-[1.12] font-bold tracking-[-0.03em] xl:text-[40px]">
          <span className="underline decoration-white/35 decoration-2 underline-offset-[6px]">3</span> dari{" "}
          <span className="underline decoration-white/35 decoration-2 underline-offset-[6px]">5</span>{" "}
          penghuni sudah lunas bulan ini.
        </p>
        <div className="mt-8 flex flex-col gap-3 rounded-[22px] bg-white/[0.06] p-4">
          {ROOMS.map((row, i) => (
            <div key={i} className="plan">
              {row.map((r) => (
                <div key={r.no} className={`room tone-${r.tone} !h-[96px] cursor-default`}>
                  <span className="plate plate-sm">{r.no}</span>
                  {r.name ? <span className="room-name">{r.name}</span> : null}
                  <span className="room-status">{r.status}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-[13px]">
        <li>
          <b className="block text-white">Satu akun</b>
          <span className="text-white/55">untuk semua kost</span>
        </li>
        <li>
          <b className="block text-white">Izin per kost</b>
          <span className="text-white/55">untuk setiap staf</span>
        </li>
        <li>
          <b className="block text-white">Data KTP</b>
          <span className="text-white/55">semua penghuni kamar</span>
        </li>
      </ul>
    </aside>
  );
}
