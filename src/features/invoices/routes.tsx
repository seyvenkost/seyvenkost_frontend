import type { RouteObject } from "react-router";

/** Halaman dimuat saat dibuka (code-splitting per halaman). */
export const routes: RouteObject[] = [
  { path: "tagihan", lazy: async () => ({ Component: (await import("./InvoicesPage")).InvoicesPage }) },
  { path: "tagihan/baru", lazy: async () => ({ Component: (await import("./NewInvoicePage")).NewInvoicePage }) },
  { path: "tagihan/:id", lazy: async () => ({ Component: (await import("./InvoiceDetailPage")).InvoiceDetailPage }) },
];
