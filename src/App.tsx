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
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('formsaathi_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return getStoredTheme();
    }
  });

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
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#047857');
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <BrowserRouter>
      <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-zinc-100 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100">
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <main
          id="main-content"
          className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-3 pt-4 pb-8 sm:px-5 md:pb-10"
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/resizer" element={<ResizerPage />} />
            <Route path="/pdf-tools" element={<PdfToolsPage />} />
            <Route path="/deadlines" element={<DeadlinesPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Classic NIC-style Government Portal Footer */}
        <footer className="border-t-4 border-emerald-700 bg-zinc-950 pb-20 text-zinc-300 md:pb-0">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 text-xs sm:grid-cols-3 sm:px-5">
            <div>
              <p className="text-sm font-extrabold text-white">
                Form<span className="text-emerald-400">Saathi</span>
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Exam Form, Photo/Signature Resizer, PDF Utility &amp; Deadlines Portal.
              </p>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wide text-white">Important Links</p>
              <ul className="mt-1.5 space-y-1 text-[11px]">
                <li>
                  <Link to="/resizer" className="text-zinc-300 underline-offset-2">
                    Photo &amp; Signature Resizer
                  </Link>
                </li>
                <li>
                  <Link to="/pdf-tools" className="text-zinc-300 underline-offset-2">
                    PDF Merge &amp; Compress
                  </Link>
                </li>
                <li>
                  <Link to="/deadlines" className="text-zinc-300 underline-offset-2">
                    Notifications &amp; Deadlines
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-emerald-400 underline-offset-2">
                    Admin Login
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-start justify-between gap-3 sm:items-end">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 border border-emerald-500 bg-emerald-700 px-3.5 py-2 text-xs font-bold uppercase text-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Back to Top
              </button>
              <p className="text-[10px] text-zinc-500">
                Disclaimer: Verify final details on official exam notifications.
              </p>
            </div>
          </div>
        </footer>

        <MobileNav />
        <SmartAssistant />
      </div>
    </BrowserRouter>
  );
}

export default App;
