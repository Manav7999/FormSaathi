import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { getStoredTheme, setStoredTheme, type ThemeMode } from './lib/storage';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { SmartAssistant } from './components/SmartAssistant';
import { HomePage } from './pages/HomePage';
import { ResizerPage } from './pages/ResizerPage';
import { PdfToolsPage } from './pages/PdfToolsPage';
import { DeadlinesPage } from './pages/DeadlinesPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStoredTheme(theme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#fafafa');
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-950 transition-colors dark:bg-zinc-950 dark:text-zinc-50">
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-8 sm:px-6 md:pb-12">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/resizer" element={<ResizerPage />} />
            <Route path="/pdf-tools" element={<PdfToolsPage />} />
            <Route path="/deadlines" element={<DeadlinesPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="border-t border-zinc-200/80 py-5 pb-24 md:pb-5 dark:border-zinc-800/80">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:px-6 dark:text-zinc-400">
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                Form<span className="text-emerald-600 dark:text-emerald-400">Saathi</span>
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Exam Form &amp; Document Helper •{' '}
                <Link to="/admin" className="text-emerald-600 dark:text-emerald-400">
                  Admin
                </Link>
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <ArrowUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Back to Top
            </button>
          </div>
        </footer>

        <MobileNav />
        <SmartAssistant />
      </div>
    </BrowserRouter>
  );
}

export default App;
