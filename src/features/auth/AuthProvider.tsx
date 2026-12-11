import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@/api/types";
import { api } from "@/api/client";

interface AuthState {
  user: User | null;
  login: (identifier: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

/**
 * Mode dummy: sesi disimpan di sessionStorage agar tidak hilang saat muat ulang.
 * Dengan backend nyata: access token hanya di memori, refresh token di cookie httpOnly (docs/07 §4).
 */
const SESSION_KEY = "sikost.session";

function readSession(): User | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession);
  const qc = useQueryClient();

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await api.login({ identifier, password });
      qc.clear(); // data akun sebelumnya (kost lain) tidak boleh terlihat
      setUser(res.user);
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(res.user));
      } catch {
        /* penyimpanan diblokir: sesi tetap berlaku sampai tab ditutup */
      }
      return res.user;
    },
    [qc],
  );

  const logout = useCallback(() => {
    qc.clear();
    setUser(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* abaikan */
    }
  }, [qc]);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
