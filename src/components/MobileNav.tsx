import { NavLink } from 'react-router-dom';
import { CalendarDays, FileImage, FileText, Home } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/resizer', label: 'Resizer', icon: FileImage },
  { to: '/pdf-tools', label: 'PDF Tools', icon: FileText },
  { to: '/deadlines', label: 'Deadlines', icon: CalendarDays },
];

export function MobileNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-area-bottom fixed inset-x-0 bottom-0 z-40 border-t-2 border-emerald-700 bg-zinc-950 text-zinc-200 md:hidden"
    >
      <div className="grid grid-cols-4 divide-x divide-zinc-800">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold uppercase tracking-wide ${
                isActive ? 'bg-emerald-700 text-white' : 'text-zinc-300'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
