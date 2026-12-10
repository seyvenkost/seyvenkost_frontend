import { Outlet } from "react-router";
import { Sidebar, TopBar } from "./Sidebar";

/**
 * Kerangka web admin: sidebar 216px di atas --wall, lembar konten putih radius 24
 * mengambang 12px (docs/09 §4, docs/10 A Kerangka). Di bawah 1024px sidebar diganti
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
        className="m-2 mt-0 min-w-0 flex-1 rounded-[var(--radius-sheet)] bg-paper p-5 shadow-[var(--shadow-soft)] sm:mx-3 sm:p-7 lg:my-3 lg:mr-3 lg:ml-0 lg:px-9 lg:pt-7 lg:pb-10"
      >
        <Outlet />
      </main>
    </div>
  );
}
