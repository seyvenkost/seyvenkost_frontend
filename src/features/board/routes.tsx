import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { index: true, lazy: async () => ({ Component: (await import("./BoardPage")).BoardPage }) },
];
