/**
 * Titik akses API untuk seluruh fitur. Fitur memanggil `api.<fungsi>()` lewat hook TanStack Query.
 *
 * Saat ini hanya ada implementasi dummy (src/mocks). Setelah backend & openapi.yaml siap,
 * buat implementasi HTTP dengan openapi-fetch (+ refresh token sekali saat 401, docs/07 §4)
 * yang memenuhi tipe `SikostApi`, lalu pilih berdasarkan VITE_MOCK.
 */
import { mockApi, type SikostApi } from "@/mocks/api";

export const USE_MOCK = import.meta.env.VITE_MOCK !== "0";

if (!USE_MOCK) {
  console.warn("VITE_MOCK=0 tetapi klien HTTP belum dibuat; sementara tetap memakai data dummy.");
}

export const api: SikostApi = mockApi;
