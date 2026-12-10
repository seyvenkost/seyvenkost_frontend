import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";

/**
 * Kerangka web admin: sidebar 216px di atas --wall, lembar konten putih radius 24
 * mengambang 12px (docs/09 §4, docs/10 A Kerangka).
 */
export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col min-[861px]:flex-row">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2"
      >
        Lewati ke konten
      </a>
      <Sidebar />
      <main
        id="konten"
        className="m-2 mt-0 min-w-0 flex-1 rounded-[var(--radius-sheet)] bg-paper p-5 shadow-[var(--shadow-soft)] min-[861px]:my-3 min-[861px]:mr-3 min-[861px]:ml-0 min-[861px]:px-9 min-[861px]:pt-7 min-[861px]:pb-10"
      >
        <Outlet />
      </main>
    </div>
  );
}
