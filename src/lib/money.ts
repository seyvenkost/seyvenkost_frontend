import type { Money } from "@/api/types";

const numberFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 1350000 → "1.350.000" */
export function formatNumber(n: Money): string {
  return numberFormat.format(Math.trunc(n));
}

/** 1350000 → "Rp1.350.000"; -50000 → "-Rp50.000" */
export function formatRupiah(n: Money): string {
  const v = Math.trunc(n);
  return (v < 0 ? "-Rp" : "Rp") + numberFormat.format(Math.abs(v));
}

/** "Rp 1.350.000" / "1350000" → 1350000. Semua karakter selain angka dibuang. */
export function parseRupiah(s: string): Money {
  const digits = s.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

const ONES = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];

function spell(n: number): string {
  if (n < 12) return ONES[n];
  if (n < 20) return `${spell(n - 10)} belas`;
  if (n < 100) return `${spell(Math.floor(n / 10))} puluh${n % 10 ? ` ${spell(n % 10)}` : ""}`;
  if (n < 200) return `seratus${n - 100 ? ` ${spell(n - 100)}` : ""}`;
  if (n < 1000) return `${spell(Math.floor(n / 100))} ratus${n % 100 ? ` ${spell(n % 100)}` : ""}`;
  if (n < 2000) return `seribu${n - 1000 ? ` ${spell(n - 1000)}` : ""}`;
  if (n < 1e6) return `${spell(Math.floor(n / 1000))} ribu${n % 1000 ? ` ${spell(n % 1000)}` : ""}`;
  if (n < 1e9) return `${spell(Math.floor(n / 1e6))} juta${n % 1e6 ? ` ${spell(n % 1e6)}` : ""}`;
  if (n < 1e12) return `${spell(Math.floor(n / 1e9))} miliar${n % 1e9 ? ` ${spell(n % 1e9)}` : ""}`;
  return `${spell(Math.floor(n / 1e12))} triliun${n % 1e12 ? ` ${spell(n % 1e12)}` : ""}`;
}

/** 1350000 → "satu juta tiga ratus lima puluh ribu rupiah" */
export function terbilang(n: Money): string {
  const v = Math.trunc(Math.abs(n));
  if (v === 0) return "nol rupiah";
  return `${spell(v)} rupiah`;
}
