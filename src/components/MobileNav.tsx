import { NavLink } from 'react-router-dom';
import { CalendarDays, FileImage, FileText, Home } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/resizer', label: 'Resizer', icon: FileImage },
  { to: '/pdf-tools', label: 'PDF', icon: FileText },
  { to: '/deadlines', label: 'Deadlines', icon: CalendarDays },
];

export function MobileNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-area-bottom fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200/80 bg-white/95 backdrop-blur-lg md:hidden dark:border-zinc-800/90 dark:bg-zinc-950/95"
    >
      <div className="grid grid-cols-4 px-2 pt-1.5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    isActive ? 'bg-emerald-600 text-white' : ''
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
