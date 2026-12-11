import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { PropertyProvider, propertyScopedHash } from "@/features/auth/PropertyProvider";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 10_000, retry: 1, refetchOnWindowFocus: true, queryKeyHashFn: propertyScopedHash },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <PropertyProvider>
          <ToastProvider>{children}</ToastProvider>
        </PropertyProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
