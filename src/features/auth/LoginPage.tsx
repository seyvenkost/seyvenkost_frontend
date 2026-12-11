import { useState, type CSSProperties, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, Receipt } from "lucide-react";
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

/** Jeda animasi masuk (ms). */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Halaman masuk admin dan staf. Gayanya mengikuti halaman depan: latar biru lembut, sudut bulat besar,
 * tombol pil biru, dan panel contoh tampilan berlatar gradasi biru di desktop.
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
    <div className="lp">
      <div className="flex min-h-screen gap-6 p-3 sm:p-4 lg:p-6">
        <div className="flex min-w-0 flex-1 flex-col px-3 py-3 sm:px-8 lg:max-w-[560px] lg:px-10">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.03em] text-[#0f1e33] no-underline"
              aria-label="SiKost, halaman depan"
            >
              <LineMark size={30} />
              SiKost
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13.5px] font-semibold text-[#55657a] no-underline transition-colors hover:bg-white hover:text-[#0f1e33]"
            >
              <ArrowLeft size={15} aria-hidden /> Halaman depan
            </Link>
          </div>

          <main className="flex flex-1 items-center py-10">
            <div className="w-full max-w-[400px]">
              <h1 style={d(60)} className="lp-in lp-display text-[40px] text-[#0f1e33] sm:text-[44px]">
                Masuk
              </h1>
              <p style={d(140)} className="lp-in mt-3 text-[16px] text-[#55657a]">
                Untuk admin dan staf kost.
              </p>

              <form onSubmit={submit} noValidate style={d(220)} className="lp-in mt-9 flex flex-col gap-5">
                {error ? (
                  <div
                    role="alert"
                    className="rounded-2xl bg-[#fdecea] px-4 py-3 text-[14px] font-semibold text-[#c0352a]"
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
                      className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-[#3b7fd0] hover:underline"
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
                      className="lp-input !pr-12"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[#93a1b3] hover:text-[#0f1e33]"
                    >
                      {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  aria-busy={busy || undefined}
                  className="lp-pill lp-pill-primary mt-1 w-full cursor-pointer border-0"
                >
                  {busy ? <LoaderCircle size={17} className="animate-spin" aria-hidden /> : null}
                  Masuk
                  {busy ? null : <ArrowRight size={17} aria-hidden />}
                </button>
              </form>

              {USE_MOCK ? (
                <section style={d(320)} className="lp-in mt-10" aria-labelledby="demo-title">
                  <div className="flex items-baseline justify-between px-1">
                    <h2 id="demo-title" className="text-[13.5px] font-semibold text-[#0f1e33]">
                      Akun contoh
                    </h2>
                    <span className="text-[12.5px] text-[#93a1b3]">sandi: password</span>
                  </div>
                  <ul className="mt-3 flex flex-col gap-1 rounded-[22px] bg-white p-1.5 shadow-[0_18px_40px_-28px_rgba(30,70,130,0.35)] ring-1 ring-[#e3ebf4]">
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
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 px-3 py-2.5 text-left transition-colors ${
                              picked ? "bg-[#eaf3fc]" : "bg-transparent hover:bg-[#f4f8fc]"
                            }`}
                          >
                            <span
                              className={`grid size-9 flex-none place-items-center rounded-full text-[13px] font-bold transition-colors ${
                                picked
                                  ? "bg-[linear-gradient(160deg,#63aaf0,#3b7fd0)] text-white"
                                  : "bg-[#eef4fa] text-[#55657a]"
                              }`}
                            >
                              {a.name[0]}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-semibold text-[#0f1e33]">{a.name}</span>
                              <span className="block truncate text-[12.5px] text-[#55657a]">{a.email}</span>
                            </span>
                            <span className="text-right text-[12px] leading-4 text-[#55657a]">
                              <span className="block font-semibold text-[#0f1e33]">{a.role}</span>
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

          <p className="text-[13px] text-[#93a1b3]">Penghuni masuk lewat aplikasi SiKost di HP.</p>
        </div>

        <LoginShowcase />
      </div>
    </div>
  );
}

const KOST = [
  { name: "Kost Lavinia", kind: "Pintu & listrik digital", paid: 4, total: 8 },
  { name: "Kost Melati", kind: "Administrasi", paid: 6, total: 9 },
  { name: "Kost Kenanga", kind: "Administrasi", paid: 8, total: 10 },
];

/** Panel kanan (desktop): contoh tampilan setelah masuk, berlatar gradasi biru seperti halaman depan. */
function LoginShowcase() {
  return (
    <aside
      aria-hidden
      className="lp-hero hidden flex-1 flex-col justify-between rounded-[32px] p-10 lg:flex xl:p-14"
    >
      <span className="self-start rounded-full bg-white/15 px-3.5 py-1.5 text-[12.5px] font-semibold text-white/90 ring-1 ring-white/30">
        Contoh tampilan
      </span>

      <div className="relative mx-auto w-full max-w-[520px] py-8">
        <h2 style={d(120)} className="lp-in lp-display text-[40px] xl:text-[48px]">
          Semua kost Anda, <span className="block text-[#e3f1ff]">dalam satu dasbor.</span>
        </h2>

        <div style={d(260)} className="lp-in relative mt-16">
          <div className="lp-glass p-5">
            <div className="flex items-baseline justify-between px-1 text-[13px] font-semibold text-white/85">
              <span>Semua kost</span>
              <span>Desember</span>
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {KOST.map((k, i) => (
                <li key={k.name} className="rounded-2xl bg-white/92 px-4 py-3 text-[#0f1e33]">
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
                      className="lp-grow h-full rounded-full bg-[linear-gradient(90deg,#63aaf0,#3b7fd0)]"
                      style={{ width: `${(k.paid / k.total) * 100}%`, ...d(600 + i * 120) }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lp-float absolute -top-8 -right-6 w-[230px] rounded-[20px] bg-white p-4 text-[#0f1e33] shadow-[0_24px_50px_-24px_rgba(20,60,120,0.45)]">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-[#3b7fd0]">
              <Receipt size={14} /> Bukti transfer masuk
            </div>
            <p className="mt-1.5 text-[14px] font-semibold">Sari · kamar 05</p>
            <p className="num text-[12.5px] text-[#55657a]">Rp1.200.000 · BCA · 09.12</p>
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-4 border-t border-white/20 pt-6 text-[13px]">
        <li>
          <b className="block text-white">Satu akun</b>
          <span className="text-white/75">untuk semua kost</span>
        </li>
        <li>
          <b className="block text-white">Izin per kost</b>
          <span className="text-white/75">untuk setiap staf</span>
        </li>
        <li>
          <b className="block text-white">Data KTP</b>
          <span className="text-white/75">semua penghuni kamar</span>
        </li>
      </ul>
    </aside>
  );
}
