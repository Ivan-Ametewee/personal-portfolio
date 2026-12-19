/** Central TanStack Query keys. Everything under `admin` is private and cleared on sign-out. */
export const queryKeys = {
  admin: {
    all: ['admin'] as const,
    me: ['admin', 'me'] as const,
  },
};
