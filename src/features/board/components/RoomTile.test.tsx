import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { BoardItem } from "@/api/types";
import { RoomTile } from "./RoomTile";

const base: BoardItem = {
  room_id: "r04",
  code: "04",
  floor: 1,
  room_status: "occupied",
  type_name: "Standar",
  monthly_price: 1_200_000,
  tenant: { id: "t4", name: "Bima Saputra", phone: "+628120000004", occupation: "Mahasiswa" },
  lease_id: "l4",
  occupants: [],
  invoice: {
    id: "i04",
    number: "INV/2026/12/0004",
    due_date: "2026-12-05",
    outstanding: 1_250_000,
    is_overdue: true,
    days_overdue: 5,
    cutoff_date: null,
  },
  has_pending_payment: false,
  pending_payment_id: null,
  power: { state: "off", desired: "off", online: true, since: null },
  power_hold: null,
  door: null,
};

describe("RoomTile", () => {
  it("memakai tone terlambat dan aria-label lengkap", () => {
    render(<RoomTile item={base} doorSide="bottom" selected={false} onSelect={() => {}} />);
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("data-tone", "late");
    expect(btn.getAttribute("aria-label")).toMatch(/04/);
    expect(screen.getByText("Bima S.")).toBeInTheDocument();
  });

  it("bukti menunggu mengalahkan terlambat", () => {
    render(
      <RoomTile item={{ ...base, has_pending_payment: true }} doorSide="top" selected onSelect={() => {}} />,
    );
    expect(screen.getByRole("button")).toHaveAttribute("data-tone", "pending");
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("kamar kosong", () => {
    render(
      <RoomTile
        item={{ ...base, room_status: "vacant", tenant: null, lease_id: null, invoice: null }}
        doorSide="top"
        selected={false}
        onSelect={() => {}}
      />,
    );
    expect(screen.getByRole("button")).toHaveAttribute("data-tone", "vacant");
    expect(screen.getByText("Kosong, siap huni")).toBeInTheDocument();
  });

  it("memanggil onSelect dengan kode kamar", async () => {
    const onSelect = vi.fn();
    render(<RoomTile item={base} doorSide="top" selected={false} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith("04");
  });
});
