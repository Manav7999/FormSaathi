import { useMemo, useState } from 'react';
import {
  BellRing,
  CalendarDays,
  List,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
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
    return deadlines.filter((item) => {
      if (category === 'Saved' && !bookmarks.includes(item.id)) return false;
      if (category !== 'All' && category !== 'Saved' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.examName.toLowerCase().includes(q) ||
        item.conductingBody.toLowerCase().includes(q) ||
        item.qualification.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.lastDate.localeCompare(b.lastDate));
  }, [deadlines, category, search, bookmarks]);

  // Group by Month-Year for calendar timeline view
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
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            Exam &amp; Scholarship Deadlines
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Upcoming Indian exams, scholarships &amp; internships.
          </p>
          {lastUpdated && (
            <button
              type="button"
              onClick={() => void refresh()}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
            >
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
              Updated:{' '}
              {new Date(lastUpdated).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </button>
          )}
        </div>

        {/* View toggle */}
        <div className="inline-flex self-start rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'calendar'
                ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Timeline
          </button>
        </div>
      </div>

      {/* Search & Category Pills */}
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search exam name, board, or qualification (e.g. 12th Pass, Banking, UPSC)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', ...DEADLINE_CATEGORIES, 'Saved'] as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                category === cat
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
              }`}
            >
              {cat === 'Saved' && <BellRing className="h-3 w-3" />}
              {cat}
              {cat === 'Saved' && bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            No deadlines match this filter.
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {category === 'Saved'
              ? 'Click "Remind Me" on any exam card to save it.'
              : 'Try clearing your search query or switching categories.'}
          </p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid gap-4 md:grid-cols-2">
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
        <div className="space-y-6">
          {groupedByMonth.map(([monthLabel, monthItems]) => (
            <div key={monthLabel} className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <CalendarDays className="h-4 w-4" />
                {monthLabel}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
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

      {/* Personal local reminder notes */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
          My Personal Reminders
        </h2>

        <form onSubmit={handleAddReminder} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            placeholder="e.g. Download SSC Admit Card"
            value={remTitle}
            onChange={(e) => setRemTitle(e.target.value)}
            className="flex-1 rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="date"
            value={remDate}
            onChange={(e) => setRemDate(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 sm:w-auto dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white dark:bg-zinc-50 dark:text-zinc-950"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>

        {reminders.length > 0 && (
          <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {reminders.map((rem) => (
              <li key={rem.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{rem.title}</p>
                  <p className="text-xs text-zinc-500">{formatIndianDate(rem.date)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReminders(removeCustomReminder(rem.id))}
                  aria-label="Delete reminder"
                  className="rounded-lg p-1.5 text-zinc-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
