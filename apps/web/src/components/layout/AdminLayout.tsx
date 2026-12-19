import { LogOut, Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { OfflineIndicator } from '@/components/shared/OfflineIndicator';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-provider';
import { AdminNavigation } from './AdminNavigation';
import { MAIN_CONTENT_ID, MainContent } from './MainContent';

/** Dashboard shell for administrators: sidebar on large screens, a menu panel on small ones. Rendered inside RequireAdmin. */
export function AdminLayout() {
  const { session, signOut } = useAuth();
  // The page the menu was opened on: navigating anywhere else closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  const menuOpen = menuOpenOn === pathname;

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpenOn(null);
      menuButtonRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
      >
        Skip to main content
      </a>

      <aside className="hidden w-60 shrink-0 flex-col border-r bg-card px-4 py-6 lg:flex">
        <Link to="/admin" className="px-3 text-sm font-semibold">
          Portfolio admin
        </Link>
        <div className="mt-6">
          <AdminNavigation />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              ref={menuButtonRef}
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
            <span className="text-sm font-semibold lg:hidden">Portfolio admin</span>
            <Link to="/" className="hidden text-sm text-muted-foreground underline-offset-4 hover:underline lg:inline">
              View public site
            </Link>
          </div>
          <div className="flex items-center gap-3">
            {session?.user.email && <span className="hidden max-w-56 truncate text-sm text-muted-foreground sm:inline">{session.user.email}</span>}
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              <LogOut aria-hidden="true" />
              Sign out
            </Button>
          </div>
          <div id={menuId} hidden={!menuOpen} className="absolute inset-x-0 top-full z-40 border-b bg-background px-4 py-3 shadow-overlay lg:hidden">
            <AdminNavigation onNavigate={() => setMenuOpenOn(null)} />
            <Link to="/" className="mt-2 block px-3 py-2 text-sm text-muted-foreground">
              View public site
            </Link>
          </div>
        </header>
        <OfflineIndicator context="admin" />
        <MainContent>
          <div className="px-4 py-8 sm:px-6 lg:px-10">
            <Outlet />
          </div>
        </MainContent>
      </div>
    </div>
  );
}
