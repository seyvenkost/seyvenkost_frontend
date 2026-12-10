import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Button, Field, Input } from "@/components/ui";
import { USE_MOCK } from "@/api/client";
import { errorMessage } from "@/api/errors";
import { useAuth } from "./AuthProvider";

/** Denah dekoratif bergaya gambar arsitek untuk sisi kiri login (docs/10 A1). */
function BlueprintArt() {
  const tones = ["var(--color-paid-soft)", "var(--color-paid-soft)", "var(--color-paid-soft)", "var(--color-late-soft)", "var(--color-due-soft)", "var(--color-pending-soft)", "var(--color-paid-soft)", "#fff", "var(--color-late-soft)", "var(--color-maint-soft)"];
  return (
    <svg viewBox="0 0 360 300" className="w-full max-w-[420px]" aria-hidden>
      {[0, 1].map((f) => (
        <g key={f} transform={`translate(0 ${f * 150})`}>
          <rect x="1.5" y="1.5" width="357" height="132" rx="16" fill="var(--color-plan-wall)" />
          {[0, 1, 2].map((c) => (
            <rect key={`t${c}`} x={4.5 + c * 117.3} y="4.5" width="114.3" height="48" fill={tones[f * 5 + c]} />
          ))}
          <rect x="4.5" y="55.5" width="351" height="22" fill="#fff" />
          <line x1="20" y1="66.5" x2="340" y2="66.5" stroke="var(--color-rule)" strokeDasharray="4 4" />
          {[0, 1].map((c) => (
            <rect key={`b${c}`} x={4.5 + c * 117.3} y="80.5" width="114.3" height="50" fill={tones[f * 5 + 3 + c]} />
          ))}
          <rect x="239.1" y="80.5" width="116.4" height="50" fill="var(--color-surface-2)" />
          {[0, 1, 2].map((c) => (
            <text key={`n${c}`} x={14 + c * 117.3} y="24" fontFamily="Montserrat, sans-serif" fontSize="11" fontWeight="700" fill="var(--color-ink)">
              {String(f * 5 + c + 1).padStart(2, "0")}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const [identifier, setIdentifier] = useState(USE_MOCK ? "owner@sikost.test" : "");
  const [password, setPassword] = useState(USE_MOCK ? "password" : "");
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
    <div className="flex min-h-screen">
      <div className="hidden w-[40%] flex-col justify-between bg-wall p-12 md:flex">
        <div className="font-display text-xl">SiKost</div>
        <BlueprintArt />
        <p className="max-w-[340px] text-ink-2">Tagihan, bukti transfer, listrik, dan pintu kamar dalam satu denah.</p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-paper p-6">
        <form onSubmit={submit} className="flex w-full max-w-[380px] flex-col gap-4" noValidate>
          <h1 className="font-display text-[30px] leading-9">Masuk ke SiKost</h1>
          {error ? (
            <div role="alert" className="rounded-xl bg-late-soft px-3.5 py-3 font-semibold text-late-ink">
              {error}
            </div>
          ) : null}
          <Field label="Email">
            {(p) => (
              <Input
                {...p}
                type="email"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            )}
          </Field>
          <Field label="Kata sandi">
            {(p) => (
              <Input
                {...p}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}
          </Field>
          <Button type="submit" variant="primary" size="lg" loading={busy}>
            Masuk
          </Button>
          <button type="button" className="btn btn-text self-start" onClick={() => setError("Hubungi pemilik kost untuk mengatur ulang kata sandi.")}>
            Lupa kata sandi
          </button>
          {USE_MOCK ? (
            <p className="note">
              Mode data dummy. Pemilik: <b>owner@sikost.test</b>, staf: <b>staff@sikost.test</b>, sandi <b>password</b>.
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}
