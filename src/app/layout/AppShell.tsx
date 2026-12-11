import { Outlet } from "react-router";
import { Sidebar, TopBar } from "./Sidebar";

/**
 * Kerangka web admin: sidebar putih 232px dengan garis kanan, konten langsung di atas latar abu
 * terang (kartu putih di dalam halaman) (docs/09 §4, docs/10 A Kerangka). Di bawah 1024px sidebar diganti
 * bilah atas + laci menu.
 */
export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2"
      >
        Lewati ke konten
      </a>
      <Sidebar />
      <TopBar />
      <main
        id="konten"
        className="min-w-0 flex-1 px-4 pt-5 pb-10 sm:px-6 lg:px-8 lg:pt-6"
      >
        <Outlet />
      </main>
    </div>
  );
}
