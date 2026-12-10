import type { RouteObject } from "react-router";
import { RequireRole } from "@/features/auth/RequireAuth";
import { FinancePage } from "./FinancePage";

export const routes: RouteObject[] = [
  {
    path: "keuangan",
    element: (
      <RequireRole role="owner">
        <FinancePage />
      </RequireRole>
    ),
  },
];
