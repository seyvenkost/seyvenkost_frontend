import type { BoardItem, FloorPlanFloor } from "@/api/types";
import { RoomTile } from "./RoomTile";

function Stairs() {
  return (
    <svg aria-hidden width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="var(--color-ink-3)" strokeWidth="1.5">
      <path d="M1 13h4V9h4V5h4V1h4" />
    </svg>
  );
}

interface FloorPlanProps {
  floors: FloorPlanFloor[];
  items: BoardItem[];
  selected: string | null;
  onSelect: (code: string) => void;
  /** false di kost tanpa listrik digital. */
  showPower?: boolean;
}

/**
 * Denah per lantai (docs/09 §6): dinding = celah grid 3px, lorong dengan garis putus,
 * kamar menghadap lorong, ruang bersama sebagai sel abu. Konfigurasi dari settings.floor_plan.
 */
export function FloorPlan({ floors, items, selected, onSelect, showPower = true }: FloorPlanProps) {
  const byCode = new Map(items.map((i) => [i.code, i]));
  let order = 0;
  const tile = (code: string, doorSide: "top" | "bottom") => {
    const item = byCode.get(code);
    if (!item) return <div key={code} className="utility">Kamar {code}</div>;
    return (
      <RoomTile
        key={code}
        item={item}
        doorSide={doorSide}
        selected={selected === code}
        onSelect={onSelect}
        order={order++}
        showPower={showPower}
      />
    );
  };

  return (
    <div className="flex flex-col gap-[22px]">
      {floors.map((f) => (
        <section key={f.floor} className="floor" aria-label={`Lantai ${f.floor}`}>
          <div className="floor-label" aria-hidden>
            <span className="font-display text-[22px]">{f.floor}</span>
            <span className="text-xs text-ink-2">lantai</span>
          </div>
          <div className="plan">
            {f.top.map((c) => tile(c, "bottom"))}
            <div className="corridor" aria-hidden>
              <span>Lorong</span>
              <span className="corridor-line" />
              <span className="flex items-center gap-1.5">
                <Stairs />
                {f.stairs}
              </span>
            </div>
            {f.bottom.map((c) => tile(c, "top"))}
            {f.utility ? <div className="utility">{f.utility}</div> : null}
          </div>
        </section>
      ))}
    </div>
  );
}

export function FloorLegend({ showPower = true }: { showPower?: boolean }) {
  return (
    <div className="flex flex-wrap gap-4 text-[13px] text-ink-2 min-[601px]:pl-[62px]" aria-label="Keterangan warna">
      <span className="flex items-center gap-1.5">
        <i className="swatch" style={{ background: "var(--color-paid-soft)" }} />
        Lunas
      </span>
      <span className="flex items-center gap-1.5">
        <i className="swatch" style={{ background: "var(--color-due-soft)" }} />
        Belum jatuh tempo
      </span>
      <span className="flex items-center gap-1.5">
        <i className="swatch tone-late" />
        Terlambat (arsir)
      </span>
      <span className="flex items-center gap-1.5">
        <i className="swatch" style={{ background: "var(--color-pending-soft)" }} />
        Bukti menunggu dicek
      </span>
      <span className="flex items-center gap-1.5">
        <i className="swatch" style={{ background: "#fff" }} />
        Kosong
      </span>
      <span className="flex items-center gap-1.5">
        <i className="swatch tone-maint" />
        Perbaikan
      </span>
      {showPower ? (
        <span className="flex items-center gap-1.5">
          <i className="offline-dot" />
          Relay offline
        </span>
      ) : null}
    </div>
  );
}
