/** Query key factory (docs/07 §4). Invalidasi setelah mutasi pembayaran/listrik: board, invoices, summary. */
export const keys = {
  board: () => ["board"] as const,
  summary: () => ["dashboard-summary"] as const,
  actions: () => ["dashboard-actions"] as const,
  activity: () => ["dashboard-activity"] as const,
  invoices: {
    all: () => ["invoices"] as const,
    list: (p: object) => ["invoices", "list", p] as const,
    detail: (id: string) => ["invoices", "detail", id] as const,
    receivables: () => ["invoices", "receivables"] as const,
  },
  payments: {
    all: () => ["payments"] as const,
    pending: () => ["payments", "pending"] as const,
    processed: () => ["payments", "processed"] as const,
    detail: (id: string) => ["payments", "detail", id] as const,
  },
  tenants: {
    all: () => ["tenants"] as const,
    list: (q: string) => ["tenants", "list", q] as const,
    detail: (id: string) => ["tenants", "detail", id] as const,
  },
  rooms: () => ["rooms"] as const,
  power: {
    all: () => ["power"] as const,
    devices: () => ["power", "devices"] as const,
    events: (room?: string) => ["power", "events", room ?? "all"] as const,
  },
  doors: {
    all: () => ["doors"] as const,
    list: () => ["doors", "list"] as const,
    logs: (p: object) => ["doors", "logs", p] as const,
  },
  tickets: () => ["tickets"] as const,
  finance: {
    all: () => ["finance"] as const,
    expenses: (month: string) => ["finance", "expenses", month] as const,
    report: (month: string) => ["finance", "report", month] as const,
  },
  settings: () => ["settings"] as const,
  properties: () => ["properties"] as const,
  portfolio: () => ["portfolio"] as const,
  staff: () => ["staff"] as const,
};
