import { useLocation } from "react-router";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { NAV_ITEMS } from "./layout/nav";

/** Ditampilkan untuk path yang fiturnya belum dibuat, atau alamat yang salah. */
export function ComingSoon() {
  const { pathname } = useLocation();
  const item = NAV_ITEMS.find((n) => n.to !== "/" && pathname.startsWith(n.to));
  return (
    <>
      <PageHeader title={item?.label ?? "Halaman tidak ditemukan"} />
      <EmptyState
        text={
          item
            ? "Halaman ini sedang dibuat. Sementara gunakan halaman Papan."
            : "Alamat ini tidak ada. Periksa tautannya atau kembali ke Papan."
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
