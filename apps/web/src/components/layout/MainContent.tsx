import type { ReactNode } from 'react';

export const MAIN_CONTENT_ID = 'main-content';

/** The page's single <main> landmark; target of the skip link. */
export function MainContent({ children }: { children: ReactNode }) {
  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 focus:outline-none">
      {children}
    </main>
  );
}
