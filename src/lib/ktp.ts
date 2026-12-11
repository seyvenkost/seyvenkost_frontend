import type { Gender, IdentityCard, OccupantRelation } from "@/api/types";

export const RELATION_LABEL: Record<OccupantRelation, string> = {
  pasangan: "Pasangan",
  anak: "Anak",
  saudara: "Saudara",
  orang_tua: "Orang tua",
  teman: "Teman",
  lainnya: "Lainnya",
};

export const GENDER_LABEL: Record<Gender, string> = { L: "Laki-laki", P: "Perempuan" };

export const emptyKtp = (full_name = ""): IdentityCard => ({
  nik: "",
  full_name,
  birth_place: "",
  birth_date: null,
  gender: null,
  address: "",
  photo_url: null,
});

export const cleanNik = (s: string) => s.replace(/\D/g, "").slice(0, 16);

/**
 * NIK 16 angka: 6 kode wilayah, 6 tanggal lahir (DDMMYY, perempuan DD + 40), 4 nomor urut.
 * Mengembalikan tanggal lahir dan jenis kelamin, atau null bila bagian tanggalnya tidak masuk akal.
 * `today` dipakai untuk menentukan abad tahun lahir.
 */
export function parseNik(nik: string, today = new Date()): { birth_date: string; gender: Gender } | null {
  if (!/^\d{16}$/.test(nik)) return null;
  let dd = Number(nik.slice(6, 8));
  const mm = Number(nik.slice(8, 10));
  const yy = Number(nik.slice(10, 12));
  const gender: Gender = dd > 40 ? "P" : "L";
  if (dd > 40) dd -= 40;
  const nowYY = today.getFullYear() % 100;
  const year = (yy > nowYY ? 1900 : 2000) + yy;
  const d = new Date(Date.UTC(year, mm - 1, dd));
  if (mm < 1 || mm > 12 || dd < 1 || d.getUTCDate() !== dd || d.getUTCMonth() !== mm - 1) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return { birth_date: `${year}-${pad(mm)}-${pad(dd)}`, gender };
}

/** 3173 •••• •••• 0012: cukup untuk mencocokkan tanpa menampilkan NIK utuh. */
export function maskNik(nik: string): string {
  if (nik.length !== 16) return nik;
  return `${nik.slice(0, 4)} •••• •••• ${nik.slice(12)}`;
}

export const formatNik = (nik: string) => nik.replace(/(\d{4})(?=\d)/g, "$1 ");

/** KTP dianggap lengkap bila NIK, nama, dan fotonya ada. */
export const ktpComplete = (k: IdentityCard | null | undefined) =>
  !!k && k.nik.length === 16 && !!k.full_name && !!k.photo_url;

/**
 * Validasi data KTP. Kunci error memakai awalan (mis. "ktp.nik") supaya cocok dengan error lapangan dari API.
 */
export function validateKtp(k: IdentityCard, prefix = "ktp."): Record<string, string> {
  const e: Record<string, string> = {};
  if (!k.nik) e[`${prefix}nik`] = "Isi NIK.";
  else if (!/^\d{16}$/.test(k.nik)) e[`${prefix}nik`] = "NIK harus 16 angka.";
  else if (!parseNik(k.nik)) e[`${prefix}nik`] = "NIK tidak valid: angka ke-7 sampai 12 harus tanggal lahir.";
  if (!k.full_name.trim()) e[`${prefix}full_name`] = "Tulis nama sesuai KTP.";
  return e;
}
