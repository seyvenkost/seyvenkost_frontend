import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { hashKey, useQuery, type QueryKey } from "@tanstack/react-query";
import type { DeviceFeatures, Permission, Property, PropertyAccess, User } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { useAuth } from "./AuthProvider";
import { effectivePermissions, TEMPLATES } from "./permissions";

interface AccessState {
  /** Admin = pemilik usaha, semua kost & semua izin. */
  isAdmin: boolean;
  /** Kost yang boleh dibuka pengguna ini. */
  properties: Property[];
  currentId: string;
  current: Property | undefined;
  select: (propertyId: string) => void;
  /** Izin di kost aktif (izin perangkat gugur bila kost tidak punya perangkatnya). */
  can: (p: Permission) => boolean;
  /** Perangkat digital yang terpasang di kost aktif. */
  has: (d: keyof DeviceFeatures) => boolean;
}

const AccessContext = createContext<AccessState | null>(null);
const STORE_KEY = "sikost.property";

function readStore(): string | null {
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}

/** Sesi lama tanpa `access`: staf dianggap punya izin administrasi di kost utamanya. */
function accessOf(user: User): PropertyAccess[] {
  if (user.access?.length) return user.access;
  return [{ property_id: user.property_id, permissions: TEMPLATES.administrasi.permissions }];
}

/** Query yang tidak terikat ke satu kost (dipakai bersama semua kost). */
const GLOBAL_KEYS = new Set<unknown>(["properties", "portfolio", "staff"]);

/**
 * Hash query key yang menyertakan kost aktif, supaya cache tiap kost terpisah tanpa mengubah
 * semua query key. Dipasang sebagai default QueryClient (providers.tsx).
 */
export function propertyScopedHash(queryKey: QueryKey): string {
  return GLOBAL_KEYS.has(queryKey[0]) ? hashKey(queryKey) : hashKey([api.currentProperty(), ...queryKey]);
}

export function PropertyProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "owner";
  const all = useQuery({
    queryKey: keys.properties(),
    queryFn: api.listProperties,
    enabled: !!user,
    staleTime: 60_000,
  });
  const [stored, setStored] = useState<string | null>(readStore);

  const access = useMemo(() => (user && !isAdmin ? accessOf(user) : []), [user, isAdmin]);
  const allowedIds = useMemo(
    () => (isAdmin ? (all.data?.map((p) => p.id) ?? null) : access.map((a) => a.property_id)),
    [isAdmin, all.data, access],
  );

  // Kost aktif: pilihan tersimpan bila masih boleh, kalau tidak kost pertama yang boleh.
  const currentId =
    stored && (allowedIds === null || allowedIds.includes(stored))
      ? stored
      : (allowedIds?.[0] ?? user?.property_id ?? "prop-1");

  // Arahkan API ke kost aktif sebelum anak-anak memanggil query (idempoten).
  if (api.currentProperty() !== currentId) api.selectProperty(currentId);

  // Pilihan tersimpan tidak berlaku lagi (mis. staf dipindah kost): simpan kost pengganti.
  useEffect(() => {
    if (user && stored !== currentId && allowedIds !== null) {
      setStored(currentId);
      try {
        localStorage.setItem(STORE_KEY, currentId);
      } catch {
        /* abaikan */
      }
    }
  }, [user, stored, currentId, allowedIds]);

  const select = useCallback(
    (id: string) => {
      if (id === currentId) return;
      api.selectProperty(id);
      try {
        localStorage.setItem(STORE_KEY, id);
      } catch {
        /* abaikan */
      }
      setStored(id);
    },
    [currentId],
  );

  const value = useMemo<AccessState>(() => {
    const properties = (all.data ?? []).filter((p) => isAdmin || access.some((a) => a.property_id === p.id));
    const current = (all.data ?? []).find((p) => p.id === currentId);
    const perms = isAdmin
      ? null
      : effectivePermissions(
          access.find((a) => a.property_id === currentId)?.permissions ?? [],
          current?.devices,
        );
    return {
      isAdmin,
      properties,
      currentId,
      current,
      select,
      can: (p) => {
        if (isAdmin) {
          if (p === "door.unlock") return !!current?.devices.smart_door;
          if (p === "power.control") return !!current?.devices.smart_power;
          return true;
        }
        return !!perms?.includes(p);
      },
      has: (d) => !!current?.devices[d],
    };
  }, [all.data, isAdmin, access, currentId, select]);

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess(): AccessState {
  const ctx = useContext(AccessContext);
  if (!ctx) throw new Error("useAccess harus dipakai di dalam PropertyProvider");
  return ctx;
}
