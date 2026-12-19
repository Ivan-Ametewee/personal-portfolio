import { cn } from 'cn';
import { NavLink } from 'react-router';
import { adminNavigation } from '@/config/navigation';

/** Vertical admin section links; the current section is highlighted and marked aria-current="page". */
export function AdminNavigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-col gap-1">
        {adminNavigation.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'block rounded-md border-l-2 px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  // Active state is marked by the border as well as color.
                  isActive
                    ? 'border-primary bg-secondary text-foreground'
                    : 'border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground',
                )
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
