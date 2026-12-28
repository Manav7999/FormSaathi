import { Link } from 'react-router-dom';
import {
  Bell,
  BellRing,
  Building2,
  Calendar,
  ExternalLink,
  FileImage,
  GraduationCap,
  IndianRupee,
} from 'lucide-react';
import {
  formatIndianDate,
  getDaysRemaining,
  type DeadlineItem,
  type DeadlineStatus,
} from '../data/deadlines';

interface DeadlineCardProps {
  item: DeadlineItem;
  bookmarked: boolean;
  onToggleBookmark: (id: string) => void;
}

const statusStyles: Record<DeadlineStatus, string> = {
  'Open Now': 'border-emerald-600 bg-emerald-600 text-white',
  'Closing in 3 Days':
    'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400',
  Upcoming: 'border-emerald-600 bg-emerald-600 text-white',
  Closed: 'border-zinc-300 bg-zinc-200 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
};

export function DeadlineCard({ item, bookmarked, onToggleBookmark }: DeadlineCardProps) {
  const daysLeft = getDaysRemaining(item.lastDate);
  const daysLabel =
    daysLeft === 0
      ? 'Closes today'
      : daysLeft > 0
      ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`
      : 'Closed';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition dark:border-zinc-800 dark:bg-zinc-900/70">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyles[item.status]}`}
            >
              {item.status}
            </span>
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {item.category}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(item.id)}
            aria-label={bookmarked ? 'Remove reminder bookmark' : 'Bookmark and remind me'}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
              bookmarked
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            {bookmarked ? (
              <>
                <BellRing className="h-3.5 w-3.5" />
                Saved
              </>
            ) : (
              <>
                <Bell className="h-3.5 w-3.5" />
                Remind Me
              </>
            )}
          </button>
        </div>

        <h3 className="mt-3 text-base font-bold text-zinc-950 dark:text-zinc-50">
          {item.examName}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          {item.conductingBody}
        </p>

        <dl className="mt-4 grid grid-cols-1 gap-2 text-xs text-zinc-600 sm:grid-cols-2 dark:text-zinc-300">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
            <span>
              Last Date:{' '}
              <strong className="text-zinc-900 dark:text-zinc-100">
                {formatIndianDate(item.lastDate)}
              </strong>{' '}
              <span className="text-zinc-500">({daysLabel})</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
            <span className="truncate">{item.qualification}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:col-span-2">
            <IndianRupee className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span>
              {item.feeSummary}
              {item.vacancies ? ` • ${item.vacancies}` : ''}
            </span>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80">
        <a
          href={item.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3 py-2 text-xs font-semibold text-white transition dark:bg-zinc-50 dark:text-zinc-950"
        >
          Official Portal
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        {item.admitCardUrl && (
          <a
            href={item.admitCardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
          >
            Admit Card
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        {item.presetId && (
          <Link
            to={`/resizer?exam=${item.presetId}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 transition dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            <FileImage className="h-3.5 w-3.5 text-emerald-500" />
            Resize Docs
          </Link>
        )}
      </div>
    </article>
  );
}
