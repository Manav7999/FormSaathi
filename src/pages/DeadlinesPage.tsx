import { useMemo, useState } from 'react';
import { BellRing, CalendarDays, List, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import {
  DEADLINE_CATEGORIES,
  formatIndianDate,
  type DeadlineCategory,
} from '../data/deadlines';
import { useLiveDeadlines } from '../hooks/useLiveDeadlines';
import {
  addCustomReminder,
  getBookmarkedIds,
  getCustomReminders,
  removeCustomReminder,
  toggleBookmarkId,
  type CustomReminder,
} from '../lib/storage';
import { DeadlineCard } from '../components/DeadlineCard';

type CategoryFilter = 'All' | DeadlineCategory | 'Saved';

export function DeadlinesPage() {
  const { items: deadlines, lastUpdated, refreshing, refresh } = useLiveDeadlines();
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [bookmarks, setBookmarks] = useState<string[]>(() => getBookmarkedIds());
  const [reminders, setReminders] = useState<CustomReminder[]>(() => getCustomReminders());
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('');

  const handleToggleBookmark = (id: string) => {
    setBookmarks(toggleBookmarkId(id));
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim() || !remDate) return;
    setReminders(addCustomReminder({ title: remTitle.trim(), date: remDate }));
    setRemTitle('');
    setRemDate('');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deadlines
      .filter((item) => {
        if (category === 'Saved' && !bookmarks.includes(item.id)) return false;
        if (category !== 'All' && category !== 'Saved' && item.category !== category) return false;
        if (!q) return true;
        return (
          item.examName.toLowerCase().includes(q) ||
          item.conductingBody.toLowerCase().includes(q) ||
          item.qualification.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.lastDate.localeCompare(b.lastDate));
  }, [deadlines, category, search, bookmarks]);

  const groupedByMonth = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const d = new Date(item.lastDate + 'T00:00:00');
      const key = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-4 pb-6">
      <section className="portal-panel">
        <div className="portal-header-bar flex flex-wrap items-center justify-between gap-2">
          <span>Exam, Scholarship &amp; Internship Deadlines</span>
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <button
                type="button"
                onClick={() => void refresh()}
                className="inline-flex items-center gap-1 border border-emerald-400 px-2 py-0.5 text-[10px] font-bold uppercase text-white"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
                Updated{' '}
                {new Date(lastUpdated).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                })}
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3 p-3.5 sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search exam name, board, or qualification..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-zinc-400 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div className="inline-flex self-start border border-zinc-400 dark:border-zinc-600">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-bold uppercase ${
                  viewMode === 'list' ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950' : ''
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1 border-l border-zinc-400 px-3 py-2 text-xs font-bold uppercase dark:border-zinc-600 ${
                  viewMode === 'calendar' ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950' : ''
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Month
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', ...DEADLINE_CATEGORIES, 'Saved'] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-bold uppercase ${
                  category === cat
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-zinc-400 bg-zinc-50 text-zinc-800 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-200'
                }`}
              >
                {cat === 'Saved' && <BellRing className="h-3 w-3" />}
                {cat}
                {cat === 'Saved' && bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="portal-panel px-6 py-10 text-center text-xs text-zinc-600 dark:text-zinc-400">
          No deadlines found for this filter.
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <DeadlineCard
              key={item.id}
              item={item}
              bookmarked={bookmarks.includes(item.id)}
              onToggleBookmark={handleToggleBookmark}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByMonth.map(([monthLabel, monthItems]) => (
            <div key={monthLabel} className="space-y-2.5">
              <div className="bg-zinc-900 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
                {monthLabel} ({monthItems.length})
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {monthItems.map((item) => (
                  <DeadlineCard
                    key={item.id}
                    item={item}
                    bookmarked={bookmarks.includes(item.id)}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Personal Reminders Box */}
      <section className="portal-panel">
        <div className="portal-header-bar bg-zinc-900">Personal Reminder Notes</div>
        <div className="p-3.5 sm:p-4">
          <form onSubmit={handleAddReminder} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              placeholder="e.g. Download SSC Admit Card"
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              className="flex-1 border border-zinc-400 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="date"
              value={remDate}
              onChange={(e) => setRemDate(e.target.value)}
              className="w-full border border-zinc-400 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700 sm:w-auto dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-emerald-700 px-4 py-2 text-xs font-bold uppercase text-white"
            >
              <Plus className="h-4 w-4" />
              Add Note
            </button>
          </form>

          {reminders.length > 0 && (
            <ul className="mt-3 divide-y divide-zinc-200 border border-zinc-300 dark:divide-zinc-800 dark:border-zinc-700">
              {reminders.map((rem) => (
                <li key={rem.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">{rem.title}</p>
                    <p className="text-[11px] text-zinc-500">{formatIndianDate(rem.date)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReminders(removeCustomReminder(rem.id))}
                    aria-label="Delete reminder"
                    className="border border-zinc-400 p-1 text-zinc-600 dark:border-zinc-600 dark:text-zinc-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
