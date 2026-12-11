import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider, type RouteObject } from "react-router";
import { Providers } from "./providers";
import { AppShell } from "./layout/AppShell";
import { ComingSoon } from "./ComingSoon";

/** Smoke test: setiap halaman fitur dirender dengan data dummy tanpa error. */
type FeatureModule = { routes?: RouteObject[] };
const modules = import.meta.glob<FeatureModule>("../features/*/routes.tsx", { eager: true });
let featureRoutes: RouteObject[] = [];

// jsdom + react-router: route `lazy` memicu error AbortSignal di Request. Untuk smoke test,
// modul halaman dimuat lebih dulu lalu route dipakai tanpa `lazy`.
beforeAll(async () => {
  featureRoutes = await Promise.all(
    Object.values(modules)
      .flatMap((m) => m.routes ?? [])
      .map(async ({ lazy, ...r }) => (typeof lazy === "function" ? { ...r, ...(await lazy()) } : r) as RouteObject),
  );
});

function renderAt(path: string) {
  const router = createMemoryRouter(
    [{ element: <AppShell />, children: [...featureRoutes, { path: "*", element: <ComingSoon /> }] }],
    { initialEntries: [path] },
  );
  return render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
}

beforeEach(() => {
  sessionStorage.setItem(
    "sikost.session",
    JSON.stringify({ id: "u1", name: "Lavinia", email: "owner@sikost.test", role: "owner", property_id: "p1" }),
  );
});

const PAGES: [string, RegExp][] = [
  ["/", /penghuni sudah lunas bulan ini/],
  ["/?kamar=04", /Putus listrik|Nyalakan listrik/],
  ["/tagihan", /INV\/2026/],
  ["/tagihan/baru", /Terbitkan tagihan/],
  ["/pembayaran", /Verifikasi/],
  ["/penghuni", /Tunggakan/],
  ["/penghuni/baru", /Simpan dan buat kontrak/],
  ["/kontrak/baru", /Pratinjau tagihan pertama/],
  ["/kamar", /Harga\/bulan/],
  ["/listrik", /Riwayat listrik/],
  ["/pintu", /Log akses/],
  ["/kerusakan", /Dikerjakan/],
  ["/keuangan", /12 bulan terakhir/],
  ["/pengaturan", /Pemutusan listrik otomatis/],
  ["/semua-kost", /penghuni di 4 kost/],
  ["/staf", /Pak Darto/],
];

describe("halaman", () => {
  it.each(PAGES)("%s tampil", async (path, text) => {
    renderAt(path);
    expect((await screen.findAllByText(text, {}, { timeout: 4000 })).length).toBeGreaterThan(0);
  });
});
