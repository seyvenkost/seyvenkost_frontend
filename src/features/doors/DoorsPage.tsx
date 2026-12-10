import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BatteryLow, DoorOpen, RefreshCw } from "lucide-react";
import type { AccessMethod } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { errorMessage } from "@/api/errors";
import { Badge, Button, ErrorState, LoadingBlock, PageHeader, SectionTitle, Select, useToast } from "@/components/ui";
import { useUnlockDoor } from "@/features/board/api";
import { formatDateTime } from "@/lib/date";

const METHOD: Record<AccessMethod, string> = {
  app: "Aplikasi",
  card: "Kartu",
  pin: "PIN",
  fingerprint: "Sidik jari",
  unknown: "Lainnya",
};

/** A8 Pintu: kunci Seyven, buka dari web, log akses. */
export function DoorsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [doorId, setDoorId] = useState("");
  const doors = useQuery({ queryKey: keys.doors.list(), queryFn: api.listDoors });
  const logs = useQuery({
    queryKey: keys.doors.logs({ door_id: doorId, limit: 30 }),
    queryFn: () => api.listAccessLogs({ door_id: doorId || undefined, limit: 30 }),
  });
  const unlock = useUnlockDoor();
  const sync = useMutation({
    mutationFn: api.syncDoors,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.doors.all() }),
  });
  const [busy, setBusy] = useState<string | null>(null);

  async function open(id: string, name: string) {
    setBusy(id);
    try {
      await unlock.mutateAsync(id);
      toast.success(`${name} dibuka`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Pintu"
        description="Kunci pintu Seyven. Log diambil berkala dari Seyven, tekan sinkronkan untuk memperbarui sekarang."
        actions={
          <Button
            icon={<RefreshCw size={16} />}
            loading={sync.isPending}
            onClick={() =>
              sync.mutate(undefined, {
                onSuccess: () => toast.success("Pintu disinkronkan"),
                onError: (e) => toast.error(errorMessage(e)),
              })
            }
          >
            Sinkronkan
          </Button>
        }
      />
      {doors.isError ? (
        <ErrorState error={doors.error} onRetry={() => doors.refetch()} />
      ) : doors.isPending ? (
        <LoadingBlock lines={4} />
      ) : (
        <ul className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {doors.data.map((d) => (
            <li key={d.id} className="card flex flex-col gap-2 p-4">
              <div className="flex items-center gap-2">
                {d.room_code ? <span className="plate plate-sm">{d.room_code}</span> : null}
                <span className="flex-1 text-sm font-semibold">{d.name}</span>
                {d.online ? <Badge tone="paid">Terhubung</Badge> : <Badge tone="late">Offline</Badge>}
              </div>
              <p className="flex items-center gap-1.5 text-[13px] text-ink-2">
                {d.battery_percent !== null && d.battery_percent <= 20 ? (
                  <BatteryLow size={15} className="text-late" aria-hidden />
                ) : null}
                Baterai {d.battery_percent ?? "?"}%
                {d.battery_percent !== null && d.battery_percent <= 20 ? " · segera ganti" : ""}
              </p>
              <Button
                size="sm"
                icon={<DoorOpen size={15} />}
                disabled={!d.online}
                loading={busy === d.id}
                onClick={() => open(d.id, d.name)}
              >
                Buka pintu
              </Button>
            </li>
          ))}
        </ul>
      )}
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Log akses</SectionTitle>
          <Select aria-label="Saring pintu" className="max-w-[220px]" value={doorId} onChange={(e) => setDoorId(e.target.value)}>
            <option value="">Semua pintu</option>
            {doors.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
        {logs.isPending ? (
          <LoadingBlock />
        ) : (
          <div className="table-wrap mt-3">
            <table className="table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Pintu</th>
                  <th>Oleh</th>
                  <th>Cara</th>
                  <th>Hasil</th>
                </tr>
              </thead>
              <tbody>
                {logs.data?.map((l) => (
                  <tr key={l.id}>
                    <td className="text-[13px] whitespace-nowrap">{formatDateTime(l.occurred_at)}</td>
                    <td>{l.door_name}</td>
                    <td>{l.actor_name}</td>
                    <td>{METHOD[l.method]}</td>
                    <td>{l.success ? <Badge tone="paid">Berhasil</Badge> : <Badge tone="late">Gagal</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
