import { Outlet, useLocation } from "react-router";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { useAccess } from "@/features/auth/PropertyProvider";
import { navItemFor } from "./nav";
import { Sidebar, TopBar, useNavAllowed } from "./Sidebar";

/**
 * Penjaga akses per halaman: menu yang tidak berlaku di kost aktif (mis. Pintu di kost administrasi)
 * atau tanpa izin staf menampilkan pesan, bukan halaman kosong atau error.
 */
function Guarded() {
  const { pathname } = useLocation();
  const { current } = useAccess();
  const allowed = useNavAllowed();
  const item = navItemFor(pathname);
  if (item && !allowed(item)) {
    const noDevice = item.device && current && !current.devices[item.device];
    return (
      <>
        <PageHeader title={item.label} />
        <EmptyState
          text={
            noDevice
              ? `${current.name} belum memakai perangkat digital untuk ${item.label.toLowerCase()}. Halaman ini hanya ada di kost yang sudah terpasang perangkatnya.`
              : "Akun Anda tidak punya izin untuk halaman ini di kost ini. Minta admin menambahkan izinnya di halaman Staf."
          }
          action={
            <ButtonLink to="/" variant="primary">
              Buka Papan
            </ButtonLink>
          }
        />
      </>
    );
  }
  return <Outlet />;
}

/**
 * Kerangka web admin: sidebar biru muda terkunci di kiri (fixed), konten di sebelah kanannya
 * dengan jarak kiri selebar panel. Di bawah 1024px panel diganti bilah atas + laci menu.
 */
export function AppShell() {
  const { currentId } = useAccess();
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
      <main id="konten" className="min-w-0 flex-1 px-4 pt-5 pb-10 sm:px-6 lg:pt-6 lg:pr-8 lg:pl-[288px]">
        <Guarded key={currentId} />
      </main>
    </div>
  );
}
