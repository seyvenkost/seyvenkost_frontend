import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { path: "kamar", lazy: async () => ({ Component: (await import("./RoomsPage")).RoomsPage }) },
];
