import { Link } from 'react-router-dom';
import { Bell, BellRing, ExternalLink } from 'lucide-react';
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
  'Open Now': 'bg-emerald-700 text-white',
  'Closing in 3 Days': 'bg-red-700 text-white',
  Upcoming: 'bg-zinc-800 text-white dark:bg-zinc-700',
  Closed: 'bg-zinc-300 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
};

export function DeadlineCard({ item, bookmarked, onToggleBookmark }: DeadlineCardProps) {
  const daysLeft = getDaysRemaining(item.lastDate);
  const daysLabel =
    daysLeft === 0
      ? 'Today'
      : daysLeft > 0
      ? `${daysLeft}d left`
      : 'Closed';

  return (
    <article className="border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusStyles[item.status]}`}>
            {item.status}
          </span>
          <span className="border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            {item.category}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleBookmark(item.id)}
          className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-bold ${
            bookmarked
              ? 'border-emerald-700 bg-emerald-700 text-white'
              : 'border-zinc-400 bg-white text-zinc-800 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200'
          }`}
        >
          {bookmarked ? <BellRing className="h-3 w-3" /> : <Bell className="h-3 w-3" />}
          {bookmarked ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className="p-3.5">
        <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">{item.examName}</h3>
        <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{item.conductingBody}</p>

        <table className="mt-3 w-full border-collapse border border-zinc-300 text-xs dark:border-zinc-700">
          <tbody>
            <tr className="border-b border-zinc-300 dark:border-zinc-700">
              <th className="w-28 bg-zinc-100 px-2.5 py-1.5 text-left font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                Last Date
              </th>
              <td className="px-2.5 py-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                {formatIndianDate(item.lastDate)} ({daysLabel})
              </td>
            </tr>
            <tr className="border-b border-zinc-300 dark:border-zinc-700">
              <th className="bg-zinc-100 px-2.5 py-1.5 text-left font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                Eligibility
              </th>
              <td className="px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200">{item.qualification}</td>
            </tr>
            <tr>
              <th className="bg-zinc-100 px-2.5 py-1.5 text-left font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                Fee / Posts
              </th>
              <td className="px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200">
                {item.feeSummary}
                {item.vacancies ? ` • ${item.vacancies}` : ''}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={item.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1 border border-zinc-950 bg-zinc-950 px-3 py-1.5 text-xs font-bold uppercase text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950"
          >
            Official Link <ExternalLink className="h-3 w-3" />
          </a>
          {item.admitCardUrl && (
            <a
              href={item.admitCardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1 border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-bold uppercase text-white"
            >
              Admit Card <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {item.presetId && (
            <Link
              to={`/resizer?exam=${item.presetId}`}
              className="inline-flex flex-1 items-center justify-center border border-emerald-700 bg-white px-3 py-1.5 text-xs font-bold uppercase text-emerald-800 dark:bg-zinc-950 dark:text-emerald-400"
            >
              Resize Docs
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
