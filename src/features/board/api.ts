import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import type { RoomStatus } from "@/api/types";

const BOARD_REFRESH = 30_000; // docs/07 §4

export const useBoard = () =>
  useQuery({ queryKey: keys.board(), queryFn: api.getBoard, refetchInterval: BOARD_REFRESH });
export const useSummary = () =>
  useQuery({ queryKey: keys.summary(), queryFn: api.getSummary, refetchInterval: BOARD_REFRESH });
export const useActions = () =>
  useQuery({ queryKey: keys.actions(), queryFn: api.getActions, refetchInterval: BOARD_REFRESH });
export const useSettings = () =>
  useQuery({ queryKey: keys.settings(), queryFn: api.getSettings, staleTime: 60_000 });
export const useInvoice = (id: string | undefined) =>
  useQuery({ queryKey: keys.invoices.detail(id ?? ""), queryFn: () => api.getInvoice(id!), enabled: !!id });
export const useRoomAccessLogs = (room: string | undefined) =>
  useQuery({
    queryKey: keys.doors.logs({ room, limit: 5 }),
    queryFn: () => api.listAccessLogs({ room, limit: 5 }),
    enabled: !!room,
  });

/** Setelah uang/listrik/kamar berubah, papan & ringkasan ikut diperbarui (docs/07 §4). */
export function invalidateOperational(qc: QueryClient) {
  for (const key of [
    keys.board(),
    keys.summary(),
    keys.actions(),
    keys.activity(),
    keys.invoices.all(),
    keys.payments.all(),
    keys.power.all(),
    keys.tenants.all(),
    keys.rooms(),
    keys.finance.all(),
  ]) {
    qc.invalidateQueries({ queryKey: key });
  }
}

function useOperationalMutation<TVars, TResult>(fn: (v: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => invalidateOperational(qc) });
}

export const useRecordCash = () => useOperationalMutation(api.recordCash);
export const usePowerCommand = () =>
  useOperationalMutation((v: { room: string; state: "on" | "off"; reason: string }) =>
    api.powerCommand(v.room, { state: v.state, reason: v.reason }),
  );
export const useSetPowerHold = () =>
  useOperationalMutation((v: { leaseId: string; hold: { until_date: string; reason: string } | null }) =>
    api.setPowerHold(v.leaseId, v.hold),
  );
export const useUpdateRoom = () =>
  useOperationalMutation(
    (v: {
      code: string;
      status?: RoomStatus;
      monthly_price?: number;
      type_name?: string;
      capacity?: number;
    }) => api.updateRoom(v.code, v),
  );

export function useUnlockDoor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.unlockDoor,
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.doors.all() });
      qc.invalidateQueries({ queryKey: keys.activity() });
    },
  });
}

/** Tanggal "hari ini" menurut server (mock: 2026-12-10). */
export const useToday = () => useQuery({ queryKey: ["today"], queryFn: api.today, staleTime: Infinity }).data;
