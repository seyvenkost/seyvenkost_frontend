import type { ApiErrorBody } from "./types";

/** Error dari API dengan format docs/05-API.md §2. `message` aman ditampilkan ke pengguna. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  static fromBody(status: number, body: ApiErrorBody): ApiError {
    return new ApiError(status, body.error.code, body.error.message, body.error.fields);
  }
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return "Terjadi kesalahan. Coba lagi sebentar lagi.";
}
