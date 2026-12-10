import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { path: "pembayaran", lazy: async () => ({ Component: (await import("./PaymentsPage")).PaymentsPage }) },
];
