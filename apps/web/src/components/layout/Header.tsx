import { Link } from 'react-router';
import { site } from '@/config/site';
import { MobileNavigation } from './MobileNavigation';
import { Navigation } from './Navigation';

export function Header() {
  return (
    <header className="relative border-b bg-background/95">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link
          to="/"
          className="rounded-md font-semibold tracking-tight focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {site.name}
        </Link>
        <div className="hidden md:block">
          <Navigation label="Main" className="flex items-center gap-6" />
        </div>
        <MobileNavigation />
      </div>
    </header>
  );
}
