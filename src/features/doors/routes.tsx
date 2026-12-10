import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { path: "pintu", lazy: async () => ({ Component: (await import("./DoorsPage")).DoorsPage }) },
];
