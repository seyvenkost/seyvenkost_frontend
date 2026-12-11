import { ZapOff } from "lucide-react";
import type { BoardItem } from "@/api/types";
import { roomAriaLabel, roomStatusText, roomTone } from "@/lib/status";
import { cx } from "@/lib/cx";

/** Ayunan pintu: daun pintu + busur putus-putus (docs/09 §6). */
function DoorSwing() {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 26 26">
      <path d="M26 26V0" stroke="var(--color-ink-2)" strokeWidth="2" />
      <path d="M26 0A26 26 0 0 0 0 26" fill="none" stroke="var(--color-ink-3)" strokeWidth="1.2" strokeDasharray="2 2" />
    </svg>
  );
}

function shortName(name: string) {
  const [first, second] = name.split(" ");
  return second ? `${first} ${second[0]}.` : first;
}

interface RoomTileProps {
  item: BoardItem;
  /** Sisi dinding yang menghadap lorong (tempat pintu). */
  doorSide: "top" | "bottom";
  selected: boolean;
  onSelect: (code: string) => void;
  /** Urutan untuk animasi isi warna dari lorong keluar (docs/09 §7). */
  order?: number;
  /** false di kost tanpa listrik digital: ikon listrik/relay disembunyikan. */
  showPower?: boolean;
}

export function RoomTile({ item, doorSide, selected, onSelect, order = 0, showPower = true }: RoomTileProps) {
  const tone = roomTone(item);
  const name = item.tenant
    ? shortName(item.tenant.name)
    : tone === "maint"
      ? "Sedang diperbaiki"
      : "Kosong, siap huni";
  const powerOff = showPower && !!item.tenant && item.power.desired === "off";

  return (
    <button
      type="button"
      className={cx("room", `tone-${tone}`)}
      data-tone={tone}
      aria-pressed={selected}
      aria-label={roomAriaLabel(item)}
      onClick={() => onSelect(item.code)}
      style={{ animationDelay: `${order * 25}ms` }}
    >
      <span className="plate">{item.code}</span>
      <span className="room-icons">
        {powerOff ? <ZapOff size={16} strokeWidth={2.2} aria-hidden /> : null}
        {showPower && !item.power.online ? <span className="offline-dot" title="Relay tidak terhubung" /> : null}
      </span>
      <span className="room-name">{name}</span>
      <span className="room-status">{roomStatusText(item)}</span>
      <span className="door-gap" style={{ [doorSide]: -3 }} />
      <span className="door-swing" style={{ [doorSide]: 0, transform: doorSide === "top" ? "scaleY(-1)" : undefined }}>
        <DoorSwing />
      </span>
    </button>
  );
}
