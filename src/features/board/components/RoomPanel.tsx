import { useState } from "react";
import { Link } from "react-router";
import { DoorOpen, FileText, Hammer, Wallet, X, Zap, ZapOff, Clock } from "lucide-react";
import type { BoardItem } from "@/api/types";
import { Button, ButtonLink, LoadingBlock, PowerMeter, Receipt, useToast } from "@/components/ui";
import { errorMessage } from "@/api/errors";
import { formatRupiah } from "@/lib/money";
import { formatShort } from "@/lib/date";
import { roomStatusText, roomTone, TONE_LABEL } from "@/lib/status";
import { RELATION_LABEL } from "@/lib/ktp";
import { useAccess } from "@/features/auth/PropertyProvider";
import { useInvoice, useUnlockDoor, useUpdateRoom } from "../api";
import { CashDialog } from "./CashDialog";
import { HoldDialog } from "./HoldDialog";
import { PowerDialog } from "./PowerDialog";

interface RoomPanelProps {
  item: BoardItem;
  today: string;
  property?: { name: string; address: string };
  onClose: () => void;
}

/** Panel kamar di samping denah (docs/10 A2). */
export function RoomPanel({ item, today, property, onClose }: RoomPanelProps) {
  const tone = roomTone(item);
  return (
    <aside className="card-sky flex flex-col gap-4 p-5" aria-label={`Kamar ${item.code}`}>
      <header className="flex items-start gap-3">
        <span className="plate">{item.code}</span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl leading-tight">
            {item.tenant ? item.tenant.name : `Kamar ${item.code}`}
          </h2>
          <p className="text-[13px] text-ink-2">
            {item.type_name} · lantai {item.floor} · {formatRupiah(item.monthly_price)}/bulan
          </p>
          <p className="mt-1 text-[13px] font-semibold">
            {TONE_LABEL[tone]}
            {item.tenant ? ` · ${roomStatusText(item)}` : ""}
          </p>
          {item.tenant && item.occupants.length ? (
            <p className="mt-1 text-[13px] text-ink-2">
              {1 + item.occupants.length} orang: bersama{" "}
              {item.occupants
                .map((o) => `${o.name} (${RELATION_LABEL[o.relation].toLowerCase()})`)
                .join(", ")}
            </p>
          ) : null}
        </div>
        <Button
          variant="text"
          size="sm"
          aria-label="Tutup panel kamar"
          onClick={onClose}
          icon={<X size={18} />}
        />
      </header>
      {item.tenant && item.lease_id ? (
        <OccupiedBody item={item} today={today} property={property} />
      ) : (
        <VacantBody item={item} />
      )}
    </aside>
  );
}

function VacantBody({ item }: { item: BoardItem }) {
  const toast = useToast();
  const { can } = useAccess();
  const update = useUpdateRoom();
  const maint = item.room_status === "maintenance";
  async function toggle() {
    try {
      await update.mutateAsync({ code: item.code, status: maint ? "vacant" : "maintenance" });
      toast.success(
        maint ? `Kamar ${item.code} ditandai siap huni` : `Kamar ${item.code} ditandai perbaikan`,
      );
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }
  return (
    <>
      <p className="note">
        {maint
          ? "Kamar sedang diperbaiki dan tidak bisa dibuatkan kontrak."
          : "Kamar kosong dan siap huni. Buat kontrak untuk penghuni baru, tagihan pertama terbit otomatis."}
      </p>
      <div className="flex flex-wrap gap-2">
        {!maint && can("tenants.manage") ? (
          <ButtonLink to={`/kontrak/baru?kamar=${item.code}`} variant="primary">
            Buat kontrak
          </ButtonLink>
        ) : null}
        {can("rooms.manage") ? (
          <Button onClick={toggle} loading={update.isPending} icon={<Hammer size={16} />}>
            {maint ? "Tandai siap huni" : "Tandai perbaikan"}
          </Button>
        ) : null}
      </div>
    </>
  );
}

function OccupiedBody({
  item,
  today,
  property,
}: {
  item: BoardItem;
  today: string;
  property?: RoomPanelProps["property"];
}) {
  const toast = useToast();
  const { can, has } = useAccess();
  const smartPower = has("smart_power");
  const inv = useInvoice(item.invoice?.id);
  const unlock = useUnlockDoor();
  const [cashOpen, setCashOpen] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const powerOff = item.power.desired === "off";
  const lastPaid = inv.data?.payments.filter((p) => p.status === "verified").at(-1);

  async function openDoor() {
    if (!item.door) return;
    try {
      await unlock.mutateAsync(item.door.id);
      toast.success(`Pintu kamar ${item.code} dibuka`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <>
      {item.invoice ? (
        inv.isPending ? (
          <LoadingBlock lines={4} label="Memuat tagihan" />
        ) : inv.data ? (
          <Receipt
            invoice={inv.data.invoice}
            payment={inv.data.invoice.status === "paid" ? lastPaid : undefined}
            variant="mini"
            property={property}
          />
        ) : null
      ) : (
        <p className="note">Belum ada tagihan bulan ini.</p>
      )}

      {item.has_pending_payment ? (
        <div className="note flex items-center justify-between gap-3">
          <span>Penghuni sudah mengirim bukti transfer. Cek dulu sebelum menagih.</span>
          {can("payments.verify") ? (
            <ButtonLink to={`/pembayaran?id=${item.pending_payment_id ?? ""}`} variant="primary" size="sm">
              Cek bukti
            </ButtonLink>
          ) : null}
        </div>
      ) : null}

      {smartPower && item.power_hold ? (
        <p className="note flex items-center gap-2">
          <Clock size={16} aria-hidden />
          Pemutusan ditunda sampai {formatShort(item.power_hold.until_date)}: {item.power_hold.reason}
        </p>
      ) : null}

      {item.invoice && item.invoice.outstanding > 0 ? (
        <div className="flex flex-wrap gap-2">
          {can("cash.record") ? (
            <Button variant="primary" icon={<Wallet size={16} />} onClick={() => setCashOpen(true)}>
              Catat bayar tunai
            </Button>
          ) : null}
          {can("power.control") && (item.invoice.cutoff_date || item.invoice.is_overdue) ? (
            <Button icon={<Clock size={16} />} onClick={() => setHoldOpen(true)}>
              Tunda pemutusan
            </Button>
          ) : null}
        </div>
      ) : item.invoice ? (
        <ButtonLink to={`/tagihan/${item.invoice.id}`} size="sm">
          <FileText size={16} aria-hidden /> Lihat kwitansi
        </ButtonLink>
      ) : null}

      {smartPower ? (
        <PowerMeter
          desired={item.power.desired}
          online={item.power.online}
          since={item.power.since}
          note={
            item.invoice?.cutoff_date && !powerOff
              ? `Diputus otomatis ${formatShort(item.invoice.cutoff_date)} bila belum dibayar.`
              : undefined
          }
          action={
            can("power.control") ? (
              <Button
                size="sm"
                variant={powerOff ? "primary" : "danger"}
                icon={powerOff ? <Zap size={15} /> : <ZapOff size={15} />}
                onClick={() => setPowerOpen(true)}
              >
                {powerOff ? "Nyalakan listrik" : "Putus listrik"}
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {has("smart_door") && item.door ? (
        <div className="flex items-center justify-between gap-3 border-t border-rule pt-3">
          <span className="text-[13px] text-ink-2">
            Pintu kamar {item.door.online ? "terhubung" : "tidak terhubung"}
          </span>
          {can("door.unlock") ? (
            <Button
              size="sm"
              icon={<DoorOpen size={15} />}
              onClick={openDoor}
              loading={unlock.isPending}
              disabled={!item.door.online}
            >
              Buka pintu
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-4 border-t border-rule pt-3 text-sm font-semibold">
        {can("tenants.manage") ? (
          <Link className="text-carbon hover:underline" to={`/penghuni/${item.tenant!.id}`}>
            Lihat penghuni
          </Link>
        ) : null}
        <Link className="text-carbon hover:underline" to={`/tagihan?kamar=${item.code}&tab=all`}>
          Riwayat tagihan
        </Link>
      </div>

      {item.invoice && inv.data ? (
        <CashDialog
          key={`cash-${item.invoice.id}-${cashOpen}`}
          open={cashOpen}
          onOpenChange={setCashOpen}
          invoice={{
            id: item.invoice.id,
            number: item.invoice.number,
            room_code: item.code,
            tenant_name: item.tenant!.name,
            outstanding: item.invoice.outstanding,
          }}
        />
      ) : null}
      <PowerDialog
        open={powerOpen}
        onOpenChange={setPowerOpen}
        room={item.code}
        state={powerOff ? "on" : "off"}
        online={item.power.online}
      />
      <HoldDialog
        key={`hold-${holdOpen}`}
        open={holdOpen}
        onOpenChange={setHoldOpen}
        leaseId={item.lease_id!}
        roomCode={item.code}
        today={today}
        current={item.power_hold}
      />
    </>
  );
}
