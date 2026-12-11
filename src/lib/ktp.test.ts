import { describe, expect, it } from "vitest";
import { emptyKtp, maskNik, parseNik, validateKtp } from "./ktp";

const TODAY = new Date("2026-12-10T00:00:00Z");

describe("parseNik", () => {
  it("membaca tanggal lahir laki-laki", () => {
    expect(parseNik("3173051208990001", TODAY)).toEqual({ birth_date: "1999-08-12", gender: "L" });
  });
  it("perempuan: tanggal + 40", () => {
    expect(parseNik("3173055203020004", TODAY)).toEqual({ birth_date: "2002-03-12", gender: "P" });
  });
  it("anak lahir 2019 tetap abad 21", () => {
    expect(parseNik("3173054506190002", TODAY)).toEqual({ birth_date: "2019-06-05", gender: "P" });
  });
  it("menolak tanggal mustahil", () => {
    expect(parseNik("3173053102990001", TODAY)).toBeNull();
    expect(parseNik("317305120899", TODAY)).toBeNull();
  });
});

describe("validateKtp", () => {
  it("wajib NIK 16 angka dan nama", () => {
    expect(validateKtp(emptyKtp())).toEqual({
      "ktp.nik": "Isi NIK.",
      "ktp.full_name": "Tulis nama sesuai KTP.",
    });
    expect(validateKtp({ ...emptyKtp("A"), nik: "123" })).toEqual({ "ktp.nik": "NIK harus 16 angka." });
    expect(validateKtp({ ...emptyKtp("A"), nik: "3173051208990001" })).toEqual({});
  });
});

it("maskNik menyembunyikan bagian tengah", () => {
  expect(maskNik("3173051208990001")).toBe("3173 •••• •••• 0001");
});
