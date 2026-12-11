import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import type { Role } from "@/api/types";
import { EmptyState, PageHeader } from "@/components/ui";
import { useAuth } from "./AuthProvider";

const LandingPage = lazy(() =>
  import("@/features/landing/LandingPage").then((m) => ({ default: m.LandingPage })),
);

/** Belum masuk: "/" menampilkan halaman depan, path lain ke /login (kembali ke halaman asal setelah masuk). */
export function RequireAuth({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user && location.pathname === "/")
    return (
      <Suspense fallback={<div className="min-h-screen bg-wall" />}>
        <LandingPage />
      </Suspense>
    );
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (!roles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Halaman khusus peran tertentu di dalam AppShell (mis. Keuangan, Staf & Pengaturan hanya admin). */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== role) {
    return (
      <>
        <PageHeader title="Akses terbatas" />
        <EmptyState text="Halaman ini hanya untuk admin. Minta admin membukanya bila perlu." />
      </>
    );
  }
  return <>{children}</>;
}
