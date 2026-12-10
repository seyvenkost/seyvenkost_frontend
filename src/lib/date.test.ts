import { describe, expect, it } from "vitest";
import {
  addDays,
  diffDays,
  formatDate,
  formatDateTime,
  formatDayShort,
  formatLong,
  formatPeriod,
  formatShort,
  formatTime,
  jakartaDate,
  monthName,
} from "./date";

describe("aritmetika tanggal", () => {
  it("addDays melewati batas bulan & tahun", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("diffDays", () => {
    expect(diffDays("2026-12-10", "2026-12-05")).toBe(5);
    expect(diffDays("2026-12-05", "2026-12-10")).toBe(-5);
  });
});

describe("format tanggal (docs/09 §3)", () => {
  it("tabel & detail", () => {
    expect(formatShort("2026-12-05")).toBe("5 Des");
    expect(formatDate("2026-12-05")).toBe("5 Des 2026");
    expect(formatLong("2026-12-05")).toBe("Sabtu, 5 Desember 2026");
    expect(formatDayShort("2026-12-05")).toBe("Sabtu, 5 Des");
  });
  it("periode", () => {
    expect(formatPeriod("2026-12-01")).toBe("Desember 2026");
    expect(formatPeriod("2027-01")).toBe("Januari 2027");
    expect(monthName("2026-12")).toBe("Desember");
  });
});

describe("zona Asia/Jakarta", () => {
  it("UTC 17:30 sudah tanggal berikutnya di WIB", () => {
    expect(jakartaDate("2026-12-09T17:30:00Z")).toBe("2026-12-10");
    expect(formatTime("2026-12-09T17:30:00Z")).toBe("00:30");
  });
  it("formatDateTime", () => {
    expect(formatDateTime("2026-12-10T01:05:00Z")).toBe("10 Des, 08:05");
  });
});
