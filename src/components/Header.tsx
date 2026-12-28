import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../lib/storage';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/resizer', label: 'Doc Resizer' },
  { to: '/pdf-tools', label: 'PDF Tools' },
  { to: '/deadlines', label: 'Notifications & Deadlines' },
  { to: '/admin', label: 'Admin Login' },
];

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const [visible, setVisible] = useState(true);
  const [fontScale, setFontScale] = useState<'sm' | 'base' | 'lg'>('base');
  const lastScrollY = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    if (fontScale === 'sm') root.style.fontSize = '14px';
    else if (fontScale === 'lg') root.style.fontSize = '17.5px';
    else root.style.fontSize = '16px';
  }, [fontScale]);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const diff = currentY - lastScrollY.current;
      if (currentY < 72) {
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

  const [todayStr] = useState(() =>
    new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  );

  return (
    <header
      className={`sticky top-0 z-40 border-b border-zinc-300 bg-white transition-transform duration-200 dark:border-zinc-700 dark:bg-zinc-900 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Top Govt Utility Strip */}
      <div className="border-t-2 border-emerald-700 bg-zinc-950 text-[11px] text-zinc-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1 sm:px-5">
          <div className="flex items-center gap-3">
            <a href="#main-content" className="font-medium text-zinc-200 underline-offset-2">
              Skip to main content
            </a>
            <span className="hidden text-zinc-600 sm:inline">|</span>
            <span className="hidden text-zinc-400 sm:inline">Student Exam Utility Portal</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Classic GIGW A- A A+ font scaler */}
            <div className="hidden items-center border border-zinc-700 sm:flex" role="group" aria-label="Text size">
              <button
                type="button"
                onClick={() => setFontScale('sm')}
                className={`px-1.5 py-0.5 text-[10px] font-bold ${
                  fontScale === 'sm' ? 'bg-emerald-700 text-white' : 'text-zinc-300'
                }`}
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontScale('base')}
                className={`border-x border-zinc-700 px-1.5 py-0.5 text-[10px] font-bold ${
                  fontScale === 'base' ? 'bg-emerald-700 text-white' : 'text-zinc-300'
                }`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontScale('lg')}
                className={`px-1.5 py-0.5 text-[10px] font-bold ${
                  fontScale === 'lg' ? 'bg-emerald-700 text-white' : 'text-zinc-300'
                }`}
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1 border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] font-semibold text-zinc-100"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3 w-3 text-emerald-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3 w-3 text-emerald-400" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Official Masthead */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:px-5 sm:py-3">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/icon.svg"
            alt="FormSaathi Emblem"
            className="h-10 w-10 border border-zinc-300 bg-zinc-950 p-0.5 sm:h-11 sm:w-11 dark:border-zinc-700"
          />
          <div className="leading-tight">
            <span className="block text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
              Form<span className="text-emerald-700 dark:text-emerald-400">Saathi</span>
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Exam Form &amp; Document Helper Portal
            </span>
          </div>
        </Link>

        <div className="hidden text-right text-xs text-zinc-600 md:block dark:text-zinc-400">
          <p className="font-bold text-zinc-900 dark:text-zinc-100">{todayStr}</p>
          <p className="text-[11px]">SSC • UPSC • IBPS • RRB • State PSC</p>
        </div>
      </div>

      {/* Solid Full-Width Govt Navigation Bar */}
      <nav aria-label="Primary navigation" className="hidden bg-emerald-700 text-white md:block">
        <div className="mx-auto flex max-w-6xl items-stretch">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `border-r border-emerald-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wide ${
                  isActive ? 'bg-zinc-950 text-white' : 'text-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
