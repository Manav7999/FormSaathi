import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  FileImage,
  FileText,
  Sparkles,
} from 'lucide-react';
import { EXAM_PRESETS, POPULAR_PRESETS } from '../data/examPresets';
import { formatIndianDate } from '../data/deadlines';
import { useLiveDeadlines } from '../hooks/useLiveDeadlines';
import { getRecentPresetIds } from '../lib/storage';
import { PresetCard } from '../components/PresetCard';

export function HomePage() {
  const navigate = useNavigate();
  const { items: liveDeadlines } = useLiveDeadlines();
  const recentIds = getRecentPresetIds();
  const recentPresets = recentIds
    .map((id) => EXAM_PRESETS.find((p) => p.id === id))
    .filter((p): p is (typeof EXAM_PRESETS)[number] => Boolean(p));

  const closingSoon = liveDeadlines.filter((d) => d.status === 'Closing in 3 Days').slice(0, 2);

  return (
    <div className="space-y-10 pb-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white px-4 py-7 sm:rounded-3xl sm:px-10 sm:py-14 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="bg-grid-subtle pointer-events-none absolute inset-0" />
        <div className="relative max-w-3xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50">
            Exam forms ready in{' '}
            <span className="text-emerald-600 dark:text-emerald-400">
              one click.
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            Resize and compress photos, signatures, and PDF marksheets to exact SSC, UPSC, IBPS,
            RRB &amp; State PSC portal rules.
          </p>

          {/* Quick-select pills */}
          <div className="mt-6">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Quick-select popular exams
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_PRESETS.map((preset) => (
                <Link
                  key={preset.id}
                  to={`/resizer?exam=${preset.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-semibold text-zinc-800 transition dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  <Sparkles className="h-3 w-3 text-emerald-500" />
                  {preset.shortName}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Two main prominent action cards */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link
          to="/resizer"
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-white to-white p-6 transition dark:from-emerald-500/15 dark:via-zinc-900 dark:to-zinc-900 sm:p-7"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white sm:h-12 sm:w-12">
              <FileImage className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-zinc-950 dark:text-zinc-50">
              1-Click Exam Doc Resizer
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Crop locked aspect ratios, add SSC/UPSC Name &amp; Date of Photo stamp, and compress
              exact KB ranges for Photos, Signatures &amp; PDFs.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Photo • Signature • Custom KB
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition">
              Open Tool <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>

        <Link
          to="/deadlines"
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-white to-white p-6 transition dark:from-emerald-500/12 dark:via-zinc-900 dark:to-zinc-900 sm:p-7"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white sm:h-12 sm:w-12">
              <CalendarDays className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-zinc-950 dark:text-zinc-50">
              Upcoming Deadlines Calendar
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Central Govt, Banking, State PSC, Scholarships &amp; Internships. Bookmark forms and
              set reminders.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {liveDeadlines.length} Active &amp; Upcoming Forms
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition">
              View Calendar <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* Secondary PDF utility strip */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
              PDF Utility: Merge &amp; Compress Marksheets
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Combine multiple ID proofs or certificate photos into one PDF under 100 KB, 300 KB,
              500 KB, or 1 MB.
            </p>
          </div>
        </div>
        <Link
          to="/pdf-tools"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-900 transition dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        >
          Open PDF Tools <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Closing soon alert preview */}
      {closingSoon.length > 0 && (
        <section className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
              <Clock className="h-4 w-4" />
              Closing Soon
            </h3>
            <Link
              to="/deadlines"
              className="text-xs font-semibold text-amber-700 dark:text-amber-400"
            >
              See all →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {closingSoon.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2.5 rounded-xl border border-amber-500/20 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-zinc-950/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.examName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Last Date: {formatIndianDate(item.lastDate)}
                  </p>
                </div>
                {item.presetId && (
                  <Link
                    to={`/resizer?exam=${item.presetId}`}
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300"
                  >
                    Prep Docs
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent presets or Popular presets grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
            {recentPresets.length > 0 ? 'Recently Used Exam Presets' : 'Popular Exam Presets'}
          </h2>
          <Link
            to="/resizer"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          >
            All {EXAM_PRESETS.length} exams →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(recentPresets.length > 0 ? recentPresets : POPULAR_PRESETS).map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              onSelect={(id) => navigate(`/resizer?exam=${id}`)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
