import type { DeviceFeatures, Permission } from "@/api/types";

/** Keterangan izin staf, urutan tampil di halaman Staf. `device` = hanya berlaku bila kost punya perangkat itu. */
export const PERMISSIONS: { key: Permission; label: string; hint: string; device?: keyof DeviceFeatures }[] =
  [
    {
      key: "payments.verify",
      label: "Verifikasi bukti transfer",
      hint: "Membuka menu Pembayaran, menyetujui atau menolak bukti.",
    },
    { key: "cash.record", label: "Catat bayar tunai", hint: "Menerima uang tunai dan menerbitkan kwitansi." },
    {
      key: "invoices.manage",
      label: "Kelola tagihan",
      hint: "Membuat tagihan manual, menambah item, membatalkan.",
    },
    {
      key: "tenants.manage",
      label: "Penghuni & kontrak",
      hint: "Menambah penghuni, membuat kontrak, check-out.",
    },
    { key: "rooms.manage", label: "Kamar", hint: "Mengubah data kamar dan status perbaikan." },
    { key: "tickets.manage", label: "Kerusakan", hint: "Menangani laporan kerusakan dari penghuni." },
    {
      key: "door.unlock",
      label: "Buka pintu & lihat log",
      hint: "Membuka pintu dari dasbor.",
      device: "smart_door",
    },
    {
      key: "power.control",
      label: "Putus / nyalakan listrik",
      hint: "Perintah manual ke relay listrik kamar.",
      device: "smart_power",
    },
  ];

export type TemplateKey = "administrasi" | "penuh";

/** Templat peran supaya admin tidak perlu mencentang satu per satu. */
export const TEMPLATES: Record<TemplateKey, { label: string; hint: string; permissions: Permission[] }> = {
  administrasi: {
    label: "Administrasi",
    hint: "Tagihan, pembayaran, penghuni, kamar, kerusakan.",
    permissions: [
      "payments.verify",
      "cash.record",
      "invoices.manage",
      "tenants.manage",
      "rooms.manage",
      "tickets.manage",
    ],
  },
  penuh: {
    label: "Penuh",
    hint: "Administrasi ditambah pintu dan listrik.",
    permissions: PERMISSIONS.map((p) => p.key),
  },
};

/** Izin yang benar-benar berlaku di kost tertentu (izin perangkat gugur bila kost tidak punya perangkatnya). */
export function effectivePermissions(perms: Permission[], devices: DeviceFeatures | undefined): Permission[] {
  return perms.filter((k) => {
    const meta = PERMISSIONS.find((p) => p.key === k);
    return !meta?.device || !!devices?.[meta.device];
  });
}

/** Templat yang cocok persis dengan izin (setelah memperhitungkan perangkat kost), atau null = kustom. */
export function matchTemplate(perms: Permission[], devices: DeviceFeatures | undefined): TemplateKey | null {
  const eff = new Set(effectivePermissions(perms, devices));
  for (const key of ["administrasi", "penuh"] as TemplateKey[]) {
    const t = effectivePermissions(TEMPLATES[key].permissions, devices);
    if (t.length === eff.size && t.every((p) => eff.has(p))) return key;
  }
  return null;
}

export const ROLE_LABEL = { owner: "Admin", staff: "Staf", tenant: "Penghuni" } as const;

export function deviceLabel(d: DeviceFeatures): string {
  if (d.smart_door && d.smart_power) return "Pintu & listrik digital";
  if (d.smart_door) return "Pintu digital";
  if (d.smart_power) return "Listrik digital";
  return "Administrasi";
}
