import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  CalendarDays,
  FileImage,
  FileText,
  Home,
  Moon,
  Sun,
} from 'lucide-react';
import type { ThemeMode } from '../lib/storage';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/resizer', label: 'Doc Resizer', icon: FileImage },
  { to: '/pdf-tools', label: 'PDF Tools', icon: FileText },
  { to: '/deadlines', label: 'Deadlines', icon: CalendarDays },
];

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const diff = currentY - lastScrollY.current;

      if (currentY < 64) {
        setVisible(true);
      } else if (diff > 6) {
        setVisible(false);
      } else if (diff < -6) {
        setVisible(true);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md transition-transform duration-200 dark:border-zinc-800/80 dark:bg-zinc-950/85 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src="/icon.svg"
            alt="FormSaathi logo"
            className="h-9 w-9 rounded-xl"
          />
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              Form<span className="text-emerald-600 dark:text-emerald-400">Saathi</span>
            </span>
            <span className="text-[10px] font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
              EXAM DOC HELPER
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-zinc-200/80 bg-zinc-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900/70">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
