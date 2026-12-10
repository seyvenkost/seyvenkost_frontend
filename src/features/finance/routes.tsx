import type { RouteObject } from "react-router";
import { RequireRole } from "@/features/auth/RequireAuth";

/** Khusus pemilik. Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  {
    path: "keuangan",
    lazy: async () => {
      const { FinancePage } = await import("./FinancePage");
      return {
        element: (
          <RequireRole role="owner">
            <FinancePage />
          </RequireRole>
        ),
      };
    },
  },
];
