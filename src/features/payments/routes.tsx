import type { RouteObject } from "react-router";
import { PaymentsPage } from "./PaymentsPage";

export const routes: RouteObject[] = [{ path: "pembayaran", element: <PaymentsPage /> }];
