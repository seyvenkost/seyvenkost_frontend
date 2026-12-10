import type { RouteObject } from "react-router";
import { RequireRole } from "@/features/auth/RequireAuth";
import { SettingsPage } from "./SettingsPage";

export const routes: RouteObject[] = [
  {
    path: "pengaturan",
    element: (
      <RequireRole role="owner">
        <SettingsPage />
      </RequireRole>
    ),
  },
];
