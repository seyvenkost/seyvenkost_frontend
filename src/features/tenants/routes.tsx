import type { RouteObject } from "react-router";
import { TenantsPage } from "./TenantsPage";
import { NewTenantPage } from "./NewTenantPage";
import { TenantDetailPage } from "./TenantDetailPage";

export const routes: RouteObject[] = [
  { path: "penghuni", element: <TenantsPage /> },
  { path: "penghuni/baru", element: <NewTenantPage /> },
  { path: "penghuni/:id", element: <TenantDetailPage /> },
];
