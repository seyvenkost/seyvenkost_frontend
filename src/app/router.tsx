import { createBrowserRouter, type RouteObject } from "react-router";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { AppShell } from "./layout/AppShell";
import { ComingSoon } from "./ComingSoon";

/**
 * Titik sambung fitur: setiap `src/features/<fitur>/routes.tsx` boleh mengekspor
 * - `routes`: anak dari AppShell (butuh login owner/staff)
 * - `publicRoutes`: di luar AppShell (mis. /login)
 * Router tidak perlu diubah saat fitur baru ditambahkan. Path yang belum punya fitur
 * menampilkan "Segera hadir".
 */
type FeatureModule = { routes?: RouteObject[]; publicRoutes?: RouteObject[] };
const modules = import.meta.glob<FeatureModule>("../features/*/routes.tsx", { eager: true });

const featureRoutes = Object.values(modules).flatMap((m) => m.routes ?? []);
const publicRoutes = Object.values(modules).flatMap((m) => m.publicRoutes ?? []);

export const router = createBrowserRouter([
  ...publicRoutes,
  {
    element: (
      <RequireAuth roles={["owner", "staff"]}>
        <AppShell />
      </RequireAuth>
    ),
    children: [...featureRoutes, { path: "*", element: <ComingSoon /> }],
  },
]);
