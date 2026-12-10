import { ReasonDialog, useToast } from "@/components/ui";
import { usePowerCommand } from "../api";

interface PowerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: string;
  state: "on" | "off";
  online: boolean;
}

/** Putus/nyalakan listrik manual — alasan wajib (docs/13 PWR-09). */
export function PowerDialog({ open, onOpenChange, room, state, online }: PowerDialogProps) {
  const toast = useToast();
  const cmd = usePowerCommand();
  const off = state === "off";
  return (
    <ReasonDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`${off ? "Putus" : "Nyalakan"} listrik kamar ${room}`}
      description={`${off ? "Penghuni akan diberi tahu. Tindakan manual dicatat beserta alasannya." : "Listrik akan menyala dan penghuni diberi tahu."}${online ? "" : " Relay sedang tidak terhubung, perintah akan diantrekan."}`}
      submitLabel={off ? "Putus listrik" : "Nyalakan listrik"}
      submitVariant={off ? "danger" : "primary"}
      placeholder={off ? "Contoh: perbaikan instalasi" : "Contoh: penghuni janji bayar Jumat"}
      onSubmit={async (reason) => {
        const res = await cmd.mutateAsync({ room, state, reason });
        toast.success(
          `${off ? "Listrik diputus" : "Listrik dinyalakan"}${res.queued ? " (diantrekan sampai relay terhubung)" : ""}`,
        );
      }}
    />
  );
}
