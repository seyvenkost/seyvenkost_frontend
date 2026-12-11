import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Zap, ZapOff } from "lucide-react";
import type { PowerDevice } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { errorMessage } from "@/api/errors";
import { Badge, Button, ErrorState, LoadingBlock, PageHeader, SectionTitle, useToast } from "@/components/ui";
import { invalidateOperational } from "@/features/board/api";
import { PowerDialog } from "@/features/board/components/PowerDialog";
import { useAccess } from "@/features/auth/PropertyProvider";
import { formatDateTime } from "@/lib/date";

/** A7 Listrik: status relay per kamar, perintah manual, riwayat. */
export function PowerPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const control = useAccess().can("power.control");
  const devices = useQuery({
    queryKey: keys.power.devices(),
    queryFn: api.listPowerDevices,
    refetchInterval: 30_000,
  });
  const events = useQuery({ queryKey: keys.power.events(), queryFn: () => api.listPowerEvents() });
  const [cmd, setCmd] = useState<{ device: PowerDevice; state: "on" | "off" } | null>(null);
  const resend = useMutation({
    mutationFn: api.resendPowerCommand,
    onSuccess: () => invalidateOperational(qc),
  });
  const auto = useMutation({
    mutationFn: (v: { room: string; enabled: boolean }) => api.setAutoCutoff(v.room, v.enabled),
    onSuccess: () => invalidateOperational(qc),
  });

  async function doResend(room: string) {
    try {
      const r = await resend.mutateAsync(room);
      toast.success(r.queued ? "Perintah diantrekan, relay belum terhubung" : "Perintah dikirim ulang");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Listrik"
        description="Listrik diputus otomatis setelah masa tenggang bila tagihan belum dibayar, dan menyala lagi saat lunas."
      />
      {devices.isError ? (
        <ErrorState error={devices.error} onRetry={() => devices.refetch()} />
      ) : devices.isPending ? (
        <LoadingBlock lines={6} />
      ) : (
        <div className="table-wrap card mb-6">
          <table className="table">
            <thead>
              <tr>
                <th>Kamar</th>
                <th>Listrik</th>
                <th>Relay</th>
                <th>Terakhir terlihat</th>
                <th>Putus otomatis</th>
                <th>
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {devices.data.map((d) => {
                const mismatch = d.desired_state !== d.reported_state;
                return (
                  <tr key={d.id}>
                    <td>
                      <span className="plate plate-sm">{d.room_code}</span>
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${d.desired_state === "on" ? "text-paid-ink" : "text-late-ink"}`}
                      >
                        {d.desired_state === "on" ? (
                          <Zap size={14} aria-hidden />
                        ) : (
                          <ZapOff size={14} aria-hidden />
                        )}
                        {d.desired_state === "on" ? "Menyala" : "Diputus"}
                      </span>
                      {mismatch ? <p className="text-[12px] text-due-ink">Menunggu relay mengikuti</p> : null}
                    </td>
                    <td>
                      {d.online ? <Badge tone="paid">Terhubung</Badge> : <Badge tone="late">Offline</Badge>}
                      <span className="ml-2 text-[12px] text-ink-3">{d.device_key}</span>
                    </td>
                    <td className="text-[13px]">{formatDateTime(d.last_seen_at)}</td>
                    <td>
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          className="size-4 accent-carbon"
                          checked={d.auto_cutoff}
                          disabled={!control}
                          onChange={(e) =>
                            auto.mutate(
                              { room: d.room_code, enabled: e.target.checked },
                              { onError: (err) => toast.error(errorMessage(err)) },
                            )
                          }
                        />
                        {d.auto_cutoff ? "Aktif" : "Mati"}
                      </label>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      {!control ? null : mismatch ? (
                        <Button
                          size="sm"
                          variant="text"
                          icon={<RefreshCw size={15} />}
                          onClick={() => doResend(d.room_code)}
                        >
                          Kirim ulang
                        </Button>
                      ) : null}
                      {!control ? null : (
                        <Button
                          size="sm"
                          variant={d.desired_state === "on" ? "danger" : "primary"}
                          onClick={() =>
                            setCmd({ device: d, state: d.desired_state === "on" ? "off" : "on" })
                          }
                        >
                          {d.desired_state === "on" ? "Putus" : "Nyalakan"}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <section className="card p-5">
        <SectionTitle>Riwayat listrik</SectionTitle>
        {events.isPending ? (
          <LoadingBlock />
        ) : (
          <ul className="mt-2">
            {events.data?.map((e) => (
              <li
                key={e.id}
                className="flex items-start gap-3 border-t border-rule py-2.5 text-sm first:border-t-0"
              >
                <span className="plate plate-sm">{e.room_code}</span>
                <span className="flex-1">
                  <strong>{e.state === "on" ? "Dinyalakan" : "Diputus"}</strong> · {e.reason}
                  {e.queued ? <span className="text-due-ink"> (diantrekan)</span> : null}
                  <span className="block text-[13px] text-ink-2">
                    {e.actor} · {formatDateTime(e.created_at)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {cmd ? (
        <PowerDialog
          open
          onOpenChange={(o) => !o && setCmd(null)}
          room={cmd.device.room_code}
          state={cmd.state}
          online={cmd.device.online}
        />
      ) : null}
    </>
  );
}
