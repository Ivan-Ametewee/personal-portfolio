import { cn } from 'cn';
import { NavLink } from 'react-router';
import { type NavItem, publicNavigation } from '@/config/navigation';

type NavigationProps = {
  label: string;
  items?: readonly NavItem[];
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
};

/** A labelled list of links; the current page gets aria-current="page" and the active style. */
export function Navigation({ label, items = publicNavigation, className, linkClassName, onNavigate }: NavigationProps) {
  return (
    <nav aria-label={label}>
      <ul className={className}>
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'rounded-md text-sm font-medium transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  // Active state is not shown by color alone: it is also underlined.
                  isActive ? 'text-foreground underline decoration-primary decoration-2 underline-offset-8' : 'text-muted-foreground',
                  linkClassName,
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
