import { site } from '@/config/site';
import { Navigation } from './Navigation';

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container-page flex flex-col gap-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <Navigation label="Footer" className="flex flex-wrap gap-x-6 gap-y-2" />
      </div>
    </footer>
  );
}
