import { beforeEach, describe, expect, it } from "vitest";
import { ApiError } from "@/api/errors";
import { emptyKtp } from "@/lib/ktp";
import { mockApi } from "./api";
import { resetDb } from "./db";

const ktp = (nik: string, name = "ORANG BARU") => ({ ...emptyKtp(name), nik });

async function fails(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p;
  } catch (e) {
    if (e instanceof ApiError) return e;
    throw e;
  }
  throw new Error("seharusnya gagal");
}

describe("KTP & orang sekamar (mock)", () => {
  beforeEach(() => resetDb());

  it("kamar 03 berisi 3 orang dan sudah penuh", async () => {
    const t = (await mockApi.listTenants()).find((x) => x.active_lease?.room_code === "03")!;
    expect(t.active_lease!.occupants.map((o) => o.name)).toEqual(["Bayu Purnama", "Alya Purnama"]);
    expect(t.active_lease!.room_capacity).toBe(3);
    const err = await fails(
      mockApi.addOccupant(t.active_lease!.id, {
        name: "Tamu",
        relation: "teman",
        ktp: ktp("3173051208990077"),
      }),
    );
    expect(err.code).toBe("ROOM_FULL");
  });

  it("NIK yang sudah terdaftar ditolak", async () => {
    const [a, b] = await mockApi.listTenants();
    const err = await fails(mockApi.updateTenantKtp(b.id, ktp(a.ktp!.nik, b.name)));
    expect(err.fields["ktp.nik"]).toContain(a.name);
  });

  it("anak boleh tanpa foto, NIK dari KK", async () => {
    const t = (await mockApi.listTenants()).find((x) => x.active_lease?.room_code === "01")!;
    const lease = await mockApi.addOccupant(t.active_lease!.id, {
      name: "Raka",
      relation: "anak",
      ktp: ktp("3173050506190009", "RAKA"),
    });
    expect(lease.occupants).toHaveLength(1);
    expect(lease.occupants[0].ktp.photo_url).toBeNull();
  });

  it("kapasitas tidak bisa di bawah jumlah orang sekarang", async () => {
    const err = await fails(mockApi.updateRoom("03", { capacity: 2 }));
    expect(err.fields.capacity).toMatch(/3 orang/);
  });
});
