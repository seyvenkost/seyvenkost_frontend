import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { path: "kerusakan", lazy: async () => ({ Component: (await import("./TicketsPage")).TicketsPage }) },
];
