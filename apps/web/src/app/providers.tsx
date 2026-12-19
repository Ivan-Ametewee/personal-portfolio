import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { type AuthClient, AuthProvider } from '@/features/auth/auth-provider';
import { createQueryClient } from './query-client';

type AppProvidersProps = { children: ReactNode; queryClient?: QueryClient; authClient?: AuthClient };

export function AppProviders({ children, queryClient, authClient }: AppProvidersProps) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <AuthProvider client={authClient}>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
