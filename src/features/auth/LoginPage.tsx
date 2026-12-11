import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, LogIn, Mail } from "lucide-react";
import { USE_MOCK } from "@/api/client";
import { errorMessage } from "@/api/errors";
import { useAuth } from "./AuthProvider";

/** Gumpalan awan: [kiri %, bawah %, lebar px, opasitas]. */
const CLOUDS: [number, number, number, number][] = [
  [2, 18, 260, 0.9], [10, 8, 340, 0.95], [16, 24, 200, 0.75], [24, 4, 300, 0.95], [30, 16, 220, 0.85],
  [40, -2, 360, 0.95], [50, 8, 300, 0.9], [60, -4, 380, 0.95], [68, 14, 240, 0.85], [76, 4, 320, 0.95],
  [84, 20, 220, 0.8], [92, 10, 300, 0.95], [100, 22, 260, 0.9], [6, 30, 140, 0.55], [95, 33, 150, 0.55],
];

/** Latar langit: gradasi biru, gumpalan awan dari radial-gradient, dan dua busur tipis. */
function Sky() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#a9d8f5_0%,#cfe9fa_45%,#eef6fd_100%)]" />
      <svg className="absolute top-1/2 left-1/2 h-[1100px] w-[1100px] -translate-x-1/2 -translate-y-[28%]" viewBox="0 0 1100 1100">
        <circle cx="550" cy="550" r="420" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
        <circle cx="550" cy="550" r="540" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.9))]" />
      {CLOUDS.map((c, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white blur-[10px]"
          style={{ left: `${c[0]}%`, bottom: `${c[1]}%`, width: c[2], height: c[2] * 0.62, opacity: c[3], transform: "translateX(-50%)" }}
        />
      ))}
    </div>
  );
}

/** Input berikon di kiri, label tetap ada untuk pembaca layar. */
function IconInput({
  id,
  label,
  icon,
  trailing,
  ...rest
}: { id: string; label: string; icon: ReactNode; trailing?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-2">{icon}</span>
        <input
          id={id}
          placeholder={label}
          className="input !border-transparent !bg-[#eef2f9] !pl-10 placeholder:text-ink-2/80 focus:!border-carbon focus:!bg-white"
          style={trailing ? { paddingRight: 44 } : undefined}
          {...rest}
        />
        {trailing ? <span className="absolute top-1/2 right-1.5 -translate-y-1/2">{trailing}</span> : null}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const [identifier, setIdentifier] = useState(USE_MOCK ? "owner@sikost.test" : "");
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
    <div className="relative flex min-h-screen flex-col">
      <Sky />

      <header className="relative px-6 py-5 sm:px-10">
        <Link to="/" className="font-display text-[20px] text-ink no-underline">
          SiKost
        </Link>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-5 pb-16">
        <form
          onSubmit={submit}
          noValidate
          className="w-full max-w-[400px] rounded-[28px] border border-white/80 bg-[linear-gradient(180deg,#d6f1fd_0%,rgba(255,255,255,0.97)_34%,#fff_100%)] px-6 pt-8 pb-7 shadow-[0_24px_60px_rgba(3,7,98,0.12),0_0_0_1px_rgba(3,7,98,0.06),inset_0_1px_0_#fff] backdrop-blur-md sm:px-8"
        >
          <div className="mx-auto grid size-[52px] place-items-center rounded-2xl bg-white text-ink shadow-[0_6px_16px_rgba(3,7,98,0.10),0_0_0_1px_rgba(3,7,98,0.04)]">
            <LogIn size={22} strokeWidth={1.9} aria-hidden />
          </div>
          <h1 className="font-display mt-5 text-center text-[24px] leading-8">Masuk ke SiKost</h1>
          <p className="mx-auto mt-1.5 max-w-[290px] text-center text-[14px] leading-[22px] text-ink-2">
            Kelola tagihan, pembayaran, listrik, dan pintu kamar dari satu denah.
          </p>

          {error ? (
            <div role="alert" className="mt-5 rounded-xl bg-late-soft px-3.5 py-3 text-[14px] font-semibold text-late-ink">
              {error}
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3">
            <IconInput
              id="login-email"
              label="Email"
              type="email"
              autoComplete="username"
              icon={<Mail size={17} strokeWidth={1.9} />}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
            <IconInput
              id="login-password"
              label="Kata sandi"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              icon={<LockKeyhole size={17} strokeWidth={1.9} />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  aria-pressed={showPassword}
                  className="grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink-2 hover:text-ink"
                >
                  {showPassword ? <EyeOff size={17} strokeWidth={1.9} /> : <Eye size={17} strokeWidth={1.9} />}
                </button>
              }
            />
          </div>

          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-ink hover:underline"
              onClick={() => setError("Hubungi pemilik kost untuk mengatur ulang kata sandi.")}
            >
              Lupa kata sandi?
            </button>
          </div>

          <button
            type="submit"
            disabled={busy}
            aria-busy={busy || undefined}
            className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[#02043f] bg-[linear-gradient(180deg,#262b8a_0%,#030762_100%)] text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_14px_rgba(3,7,98,0.25)] transition-[filter,transform] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <LoaderCircle size={17} className="animate-spin" aria-hidden /> : null}
            Masuk
          </button>

          {USE_MOCK ? (
            <>
              <div className="mt-6 flex items-center gap-3 text-[12px] text-ink-2">
                <span className="h-px flex-1 border-t border-dashed border-ink-3/60" />
                Mode data dummy
                <span className="h-px flex-1 border-t border-dashed border-ink-3/60" />
              </div>
              <p className="mt-3 text-center text-[12.5px] leading-5 text-ink-2">
                Pemilik <b className="text-ink">owner@sikost.test</b>, staf <b className="text-ink">staff@sikost.test</b>,
                sandi <b className="text-ink">password</b>
              </p>
            </>
          ) : null}
        </form>
      </main>
    </div>
  );
}
