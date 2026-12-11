import type { RouteObject } from "react-router";
import { RequireRole } from "@/features/auth/RequireAuth";

/** Khusus admin: ringkasan semua kost. */
export const routes: RouteObject[] = [
  {
    path: "semua-kost",
    lazy: async () => {
      const { PortfolioPage } = await import("./PortfolioPage");
      return {
        element: (
          <RequireRole role="owner">
            <PortfolioPage />
          </RequireRole>
        ),
      };
    },
  },
];
