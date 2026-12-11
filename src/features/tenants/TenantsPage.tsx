import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, UserPlus } from "lucide-react";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { Badge, ButtonLink, EmptyState, ErrorState, Input, LoadingBlock, PageHeader } from "@/components/ui";
import { formatRupiah } from "@/lib/money";
import { formatShort } from "@/lib/date";
import { ktpComplete } from "@/lib/ktp";
import { KtpThumb } from "./identity";

export function TenantsPage() {
  const [q, setQ] = useState("");
  const list = useQuery({
    queryKey: keys.tenants.list(q),
    queryFn: () => api.listTenants({ q }),
    placeholderData: (prev) => prev,
  });

  return (
    <>
      <PageHeader
        title="Penghuni"
        description="Data penghuni dan kontrak aktif."
        actions={
          <ButtonLink to="/penghuni/baru" variant="primary">
            <UserPlus size={16} aria-hidden /> Tambah penghuni
          </ButtonLink>
        }
      />
      <div className="relative mb-4 max-w-[320px]">
        <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" aria-hidden />
        <Input
          aria-label="Cari nama atau nomor HP"
          placeholder="Cari nama atau nomor HP"
          className="pl-9"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingBlock lines={6} />
      ) : list.data.length === 0 ? (
        <EmptyState text="Tidak ada penghuni yang cocok." />
      ) : (
        <div className="table-wrap card">
          <table className="table">
            <thead>
              <tr>
                <th>Kamar</th>
                <th>Nama</th>
                <th>Nomor HP</th>
                <th>Orang</th>
                <th>KTP</th>
                <th>Mulai</th>
                <th className="text-right">Tunggakan</th>
              </tr>
            </thead>
            <tbody>
              {list.data.map((t) => (
                <tr key={t.id}>
                  <td>
                    {t.active_lease ? (
                      <span className="plate plate-sm">{t.active_lease.room_code}</span>
                    ) : (
                      <Badge tone="muted">Tanpa kontrak</Badge>
                    )}
                  </td>
                  <td>
                    <Link to={`/penghuni/${t.id}`} className="font-semibold text-carbon hover:underline">
                      {t.name}
                    </Link>
                  </td>
                  <td className="num">{t.phone}</td>
                  <td className="num">
                    {t.active_lease
                      ? `${1 + t.active_lease.occupants.length} dari ${t.active_lease.room_capacity}`
                      : "–"}
                  </td>
                  <td>
                    <span className="flex items-center gap-2.5">
                      {t.ktp ? <KtpThumb ktp={t.ktp} name={t.name} /> : null}
                      {ktpComplete(t.ktp) &&
                      (t.active_lease?.occupants ?? []).every((o) => o.ktp.nik.length === 16) ? (
                        <Badge tone="paid">Lengkap</Badge>
                      ) : t.ktp ? (
                        <Badge tone="due">Belum lengkap</Badge>
                      ) : (
                        <Badge tone="late">Belum ada</Badge>
                      )}
                    </span>
                  </td>
                  <td>{t.active_lease ? formatShort(t.active_lease.start_date) : "–"}</td>
                  <td className="num text-right">
                    {t.arrears > 0 ? (
                      <span className="font-semibold text-late-ink">{formatRupiah(t.arrears)}</span>
                    ) : (
                      "–"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
