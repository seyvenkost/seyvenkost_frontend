import { Zap, ZapOff, Unplug } from "lucide-react";
import type { ReactNode } from "react";
import { formatDateTime } from "@/lib/date";
import { cx } from "@/lib/cx";

interface PowerMeterProps {
  desired: "on" | "off";
  online: boolean;
  since: string | null;
  /** Kalimat kedua: penjelasan atau kapan diputus otomatis. */
  note?: ReactNode;
  action?: ReactNode;
}

/** Strip indikator listrik (docs/09 §6 PowerMeter). */
export function PowerMeter({ desired, online, since, note, action }: PowerMeterProps) {
  const off = desired === "off";
  const tone = off ? "power-off" : online ? "power-on" : "power-unknown";
  const Icon = off ? ZapOff : online ? Zap : Unplug;
  const title = off
    ? `Listrik diputus${since ? ` sejak ${formatDateTime(since)}` : ""}`
    : online
      ? "Listrik menyala"
      : "Relay tidak terhubung";
  const defaultNote = off
    ? online
      ? "Menyala otomatis setelah tagihan lunas."
      : "Perintah diantrekan, relay belum terhubung."
    : online
      ? undefined
      : "Periksa daya perangkat relay kamar ini.";
  return (
    <div className={cx("power", tone)}>
      <Icon size={20} strokeWidth={1.75} aria-hidden className="mt-0.5 flex-none" fill={!off && online ? "currentColor" : "none"} />
      <div className="min-w-[160px] flex-1">
        <div className="font-bold">{title}</div>
        {note ?? defaultNote ? <div className={cx("text-xs", !off && "text-ink-2")}>{note ?? defaultNote}</div> : null}
      </div>
      {action ? <div className="flex-none">{action}</div> : null}
    </div>
  );
}
