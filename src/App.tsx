import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getStoredTheme, setStoredTheme, type ThemeMode } from './lib/storage';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { HomePage } from './pages/HomePage';
import { ResizerPage } from './pages/ResizerPage';
import { PdfToolsPage } from './pages/PdfToolsPage';
import { DeadlinesPage } from './pages/DeadlinesPage';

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

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-12">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/resizer" element={<ResizerPage />} />
            <Route path="/pdf-tools" element={<PdfToolsPage />} />
            <Route path="/deadlines" element={<DeadlinesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="hidden border-t border-zinc-200/80 py-5 md:block dark:border-zinc-800/80">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-zinc-500 dark:text-zinc-400">
            <p className="font-semibold text-zinc-700 dark:text-zinc-300">FormSaathi</p>
            <p>Exam Form &amp; Document Helper</p>
          </div>
        </footer>

        <MobileNav />
      </div>
    </BrowserRouter>
  );
}

export default App;
