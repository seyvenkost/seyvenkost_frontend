import { describe, expect, it } from "vitest";
import { formatNumber, formatRupiah, parseRupiah, terbilang } from "./money";

describe("formatRupiah", () => {
  it("memakai titik ribuan tanpa spasi", () => {
    expect(formatRupiah(1350000)).toBe("Rp1.350.000");
    expect(formatRupiah(0)).toBe("Rp0");
    expect(formatRupiah(-50000)).toBe("-Rp50.000");
  });
  it("membuang pecahan", () => {
    expect(formatRupiah(1000.9)).toBe("Rp1.000");
  });
});

describe("formatNumber", () => {
  it("format angka tanpa prefiks", () => {
    expect(formatNumber(1200000)).toBe("1.200.000");
  });
});

describe("parseRupiah", () => {
  it("mengambil angka saja", () => {
    expect(parseRupiah("Rp 1.350.000")).toBe(1350000);
    expect(parseRupiah("1350000")).toBe(1350000);
    expect(parseRupiah("")).toBe(0);
    expect(parseRupiah("abc")).toBe(0);
  });
});

describe("terbilang", () => {
  it.each([
    [0, "nol rupiah"],
    [11, "sebelas rupiah"],
    [15, "lima belas rupiah"],
    [100, "seratus rupiah"],
    [1000, "seribu rupiah"],
    [1100000, "satu juta seratus ribu rupiah"],
    [1350000, "satu juta tiga ratus lima puluh ribu rupiah"],
    [2500750, "dua juta lima ratus ribu tujuh ratus lima puluh rupiah"],
    [1_000_000_000, "satu miliar rupiah"],
  ])("%i → %s", (n, s) => {
    expect(terbilang(n)).toBe(s);
  });
});
