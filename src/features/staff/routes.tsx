import type { RouteObject } from "react-router";
import { RequireRole } from "@/features/auth/RequireAuth";

/** Khusus admin: kelola staf, kost yang dipegang, dan izinnya. */
export const routes: RouteObject[] = [
  {
    path: "staf",
    lazy: async () => {
      const { StaffPage } = await import("./StaffPage");
      return {
        element: (
          <RequireRole role="owner">
            <StaffPage />
          </RequireRole>
        ),
      };
    },
  },
];
