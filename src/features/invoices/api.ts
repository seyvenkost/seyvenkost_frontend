import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { keys } from "@/api/keys";
import type { InvoiceTab } from "@/mocks/api";
import { invalidateOperational } from "@/features/board/api";

export type { InvoiceTab };

export const useInvoices = (p: { tab: InvoiceTab; room?: string; q?: string }) =>
  useQuery({ queryKey: keys.invoices.list(p), queryFn: () => api.listInvoices(p), placeholderData: (prev) => prev });

export const useInvoiceDetail = (id: string) =>
  useQuery({ queryKey: keys.invoices.detail(id), queryFn: () => api.getInvoice(id) });

export const useActiveLeases = () =>
  useQuery({
    queryKey: keys.tenants.list(""),
    queryFn: () => api.listTenants(),
    select: (ts) => ts.filter((t) => t.active_lease).map((t) => ({ tenant: t, lease: t.active_lease! })),
  });

function useOp<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => invalidateOperational(qc) });
}

export const useCreateInvoice = () => useOp(api.createInvoice);
export const useAddItem = () =>
  useOp((v: { id: string; label: string; amount: number }) => api.addInvoiceItem(v.id, v));
export const useVoidInvoice = () => useOp((v: { id: string; reason: string }) => api.voidInvoice(v.id, v));
