import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import type { Room, RoomStatus } from "@/api/types";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import { ApiError, errorMessage } from "@/api/errors";
import {
  Badge,
  Button,
  Dialog,
  DialogActions,
  ErrorState,
  Field,
  Input,
  LoadingBlock,
  MoneyInput,
  PageHeader,
  Select,
  useToast,
} from "@/components/ui";
import { useUpdateRoom } from "@/features/board/api";
import { formatRupiah } from "@/lib/money";

const STATUS: Record<RoomStatus, { label: string; tone: "paid" | "muted" | "due" }> = {
  occupied: { label: "Terisi", tone: "paid" },
  vacant: { label: "Kosong", tone: "muted" },
  maintenance: { label: "Perbaikan", tone: "due" },
};

export function RoomsPage() {
  const rooms = useQuery({ queryKey: keys.rooms(), queryFn: api.listRooms });
  const [editing, setEditing] = useState<Room | null>(null);

  return (
    <>
      <PageHeader
        title="Kamar"
        description="Harga dan tipe kamar. Harga baru berlaku untuk kontrak berikutnya."
      />
      {rooms.isError ? (
        <ErrorState error={rooms.error} onRetry={() => rooms.refetch()} />
      ) : rooms.isPending ? (
        <LoadingBlock lines={6} />
      ) : (
        <div className="table-wrap card">
          <table className="table">
            <thead>
              <tr>
                <th>Kamar</th>
                <th>Lantai</th>
                <th>Tipe</th>
                <th className="text-right">Harga/bulan</th>
                <th>Kapasitas</th>
                <th>Status</th>
                <th>Penghuni</th>
                <th>Relay</th>
                <th>
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rooms.data.map((r) => (
                <tr key={r.code}>
                  <td>
                    <Link
                      to={`/?kamar=${r.code}`}
                      className="plate plate-sm"
                      aria-label={`Lihat kamar ${r.code} di papan`}
                    >
                      {r.code}
                    </Link>
                  </td>
                  <td>{r.floor}</td>
                  <td>{r.type_name}</td>
                  <td className="num text-right">{formatRupiah(r.monthly_price)}</td>
                  <td className="num">
                    {r.occupant_count
                      ? `${r.occupant_count} dari ${r.capacity} orang`
                      : `${r.capacity} orang`}
                  </td>
                  <td>
                    <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
                  </td>
                  <td>{r.tenant_name ?? "–"}</td>
                  <td className="text-[13px]">
                    {r.device_key} {r.power_online ? "" : <span className="text-late-ink">· offline</span>}
                  </td>
                  <td className="text-right">
                    <Button
                      size="sm"
                      variant="text"
                      icon={<Pencil size={15} />}
                      onClick={() => setEditing(r)}
                    >
                      Ubah
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing ? <EditRoomDialog key={editing.code} room={editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}

function EditRoomDialog({ room, onClose }: { room: Room; onClose: () => void }) {
  const toast = useToast();
  const update = useUpdateRoom();
  const [type, setType] = useState(room.type_name);
  const [price, setPrice] = useState(room.monthly_price);
  const [capacity, setCapacity] = useState(room.capacity);
  const [status, setStatus] = useState<RoomStatus>(room.status);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!(price > 0)) return setErrors({ monthly_price: "Isi harga." });
    if (!(capacity >= 1 && capacity <= 8)) return setErrors({ capacity: "Isi 1–8 orang." });
    try {
      await update.mutateAsync({
        code: room.code,
        type_name: type,
        monthly_price: price,
        capacity,
        status: room.status === "occupied" ? undefined : status,
      });
      toast.success(`Kamar ${room.code} disimpan`);
      onClose();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(errorMessage(err));
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Ubah kamar ${room.code}`}>
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <Field label="Tipe">
          {(p) => <Input {...p} value={type} onChange={(e) => setType(e.target.value)} />}
        </Field>
        <Field label="Harga per bulan" error={errors.monthly_price}>
          {(p) => <MoneyInput {...p} value={price} onChange={setPrice} />}
        </Field>
        <Field
          label="Kapasitas (orang)"
          error={errors.capacity}
          help={
            room.occupant_count
              ? `Sekarang ditempati ${room.occupant_count} orang.`
              : "Termasuk penanggung jawab kamar."
          }
        >
          {(p) => (
            <Input
              {...p}
              type="number"
              min={1}
              max={8}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
          )}
        </Field>
        <Field
          label="Status"
          error={errors.status}
          help={
            room.status === "occupied"
              ? "Kamar terisi. Status berubah lewat kontrak atau check-out."
              : undefined
          }
        >
          {(p) => (
            <Select
              {...p}
              value={status}
              disabled={room.status === "occupied"}
              onChange={(e) => setStatus(e.target.value as RoomStatus)}
            >
              {room.status === "occupied" ? <option value="occupied">Terisi</option> : null}
              <option value="vacant">Kosong</option>
              <option value="maintenance">Perbaikan</option>
            </Select>
          )}
        </Field>
        <DialogActions onCancel={onClose}>
          <Button type="submit" variant="primary" loading={update.isPending}>
            Simpan
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
