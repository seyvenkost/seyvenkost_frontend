import type { RouteObject } from "react-router";
import { InvoicesPage } from "./InvoicesPage";
import { InvoiceDetailPage } from "./InvoiceDetailPage";
import { NewInvoicePage } from "./NewInvoicePage";

export const routes: RouteObject[] = [
  { path: "tagihan", element: <InvoicesPage /> },
  { path: "tagihan/baru", element: <NewInvoicePage /> },
  { path: "tagihan/:id", element: <InvoiceDetailPage /> },
];
