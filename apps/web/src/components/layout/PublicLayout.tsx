import { Outlet } from 'react-router';
import { OfflineIndicator } from '@/components/shared/OfflineIndicator';
import { Footer } from './Footer';
import { Header } from './Header';
import { MAIN_CONTENT_ID, MainContent } from './MainContent';

export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
      >
        Skip to main content
      </a>
      <Header />
      <OfflineIndicator context="public" />
      <MainContent>
        <Outlet />
      </MainContent>
      <Footer />
    </div>
  );
}
