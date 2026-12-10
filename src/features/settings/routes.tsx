import type { RouteObject } from "react-router";
import { RequireRole } from "@/features/auth/RequireAuth";

/** Khusus pemilik. Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  {
    path: "pengaturan",
    lazy: async () => {
      const { SettingsPage } = await import("./SettingsPage");
      return {
        element: (
          <RequireRole role="owner">
            <SettingsPage />
          </RequireRole>
        ),
      };
    },
  },
];
