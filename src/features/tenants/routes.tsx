import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { path: "penghuni", lazy: async () => ({ Component: (await import("./TenantsPage")).TenantsPage }) },
  {
    path: "penghuni/baru",
    lazy: async () => ({ Component: (await import("./NewTenantPage")).NewTenantPage }),
  },
  {
    path: "penghuni/:id",
    lazy: async () => ({ Component: (await import("./TenantDetailPage")).TenantDetailPage }),
  },
];
