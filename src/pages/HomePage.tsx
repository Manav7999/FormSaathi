import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, ExternalLink, FileImage, FileText, Lock } from 'lucide-react';
import { EXAM_PRESETS, POPULAR_PRESETS } from '../data/examPresets';
import { formatIndianDate } from '../data/deadlines';
import { useLiveDeadlines } from '../hooks/useLiveDeadlines';
import { PresetCard } from '../components/PresetCard';

export function HomePage() {
  const navigate = useNavigate();
  const { items: liveDeadlines } = useLiveDeadlines();

  const marqueeItems = liveDeadlines.slice(0, 6);
  const tableItems = liveDeadlines.slice(0, 8);

  return (
    <div className="space-y-4 pb-6">
      {/* Classic Govt Portal Scrolling Notice Bar */}
      <div className="flex w-full min-w-0 items-stretch overflow-hidden border border-zinc-400 bg-white dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex shrink-0 items-center bg-red-700 px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white sm:px-3 sm:text-[11px]">
          Latest
        </div>
        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden px-3 py-1.5 text-xs">
          <div className="animate-govt-marquee flex items-center gap-8">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <a
                key={`${item.id}-${idx}`}
                href={item.admitCardUrl || item.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-zinc-900 underline decoration-emerald-700 underline-offset-2 dark:text-zinc-100"
              >
                {item.examName} — Last Date: {formatIndianDate(item.lastDate)}
                {item.admitCardUrl ? ' [ADMIT CARD]' : ''}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-column Govt Portal Layout */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-12">
        {/* Left / Primary Content */}
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {/* Latest Notifications & Deadlines Table */}
          <section className="portal-panel min-w-0 overflow-hidden">
            <div className="portal-header-bar flex items-center justify-between gap-2">
              <span>Latest Notifications &amp; Deadlines</span>
              <Link to="/deadlines" className="text-[11px] font-bold underline">
                View All ({liveDeadlines.length})
              </Link>
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-300 bg-zinc-100 text-[11px] uppercase text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                      Exam / Form Name
                    </th>
                    <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                      Last Date
                    </th>
                    <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                      Status
                    </th>
                    <th className="px-3 py-2 font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tableItems.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={`border-b border-zinc-200 last:border-b-0 dark:border-zinc-800 ${
                        idx % 2 === 1 ? 'bg-zinc-50 dark:bg-zinc-950/50' : ''
                      }`}
                    >
                      <td className="border-r border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
                        <p className="font-bold text-zinc-950 dark:text-zinc-50">{item.examName}</p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.conductingBody} • {item.qualification}
                        </p>
                      </td>
                      <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2.5 font-mono font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                        {formatIndianDate(item.lastDate)}
                      </td>
                      <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
                        <span
                          className={`inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            item.status === 'Closing in 3 Days'
                              ? 'bg-red-700 text-white'
                              : item.status === 'Open Now'
                              ? 'bg-emerald-700 text-white'
                              : 'bg-zinc-800 text-white dark:bg-zinc-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={item.admitCardUrl || item.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 bg-emerald-700 px-2 py-1 text-[10px] font-bold uppercase text-white"
                          >
                            {item.admitCardUrl ? 'Admit Card' : 'Apply'}{' '}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          {item.presetId && (
                            <Link
                              to={`/resizer?exam=${item.presetId}`}
                              className="border border-zinc-400 px-2 py-1 text-[10px] font-bold uppercase text-zinc-800 dark:border-zinc-600 dark:text-zinc-200"
                            >
                              Resize
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Ruled Rows */}
            <ul className="divide-y divide-zinc-200 sm:hidden dark:divide-zinc-800">
              {tableItems.map((item) => (
                <li key={item.id} className="space-y-2 p-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-zinc-950 dark:text-zinc-50">{item.examName}</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Last Date: <strong className="text-zinc-900 dark:text-zinc-100">{formatIndianDate(item.lastDate)}</strong>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        item.status === 'Closing in 3 Days'
                          ? 'bg-red-700 text-white'
                          : item.status === 'Open Now'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-zinc-800 text-white'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={item.admitCardUrl || item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1 bg-emerald-700 py-1.5 text-[11px] font-bold uppercase text-white"
                    >
                      {item.admitCardUrl ? 'Admit Card' : 'Official Portal'}{' '}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    {item.presetId && (
                      <Link
                        to={`/resizer?exam=${item.presetId}`}
                        className="inline-flex flex-1 items-center justify-center border border-zinc-400 py-1.5 text-[11px] font-bold uppercase text-zinc-800 dark:border-zinc-600 dark:text-zinc-200"
                      >
                        Resize Docs
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Standard Exam Photo / Signature Spec Reference Table */}
          <section className="portal-panel min-w-0 overflow-hidden">
            <div className="portal-header-bar flex items-center justify-between gap-2 bg-zinc-900">
              <span>Document Size Guidelines</span>
              <Link to="/resizer" className="text-[11px] font-bold underline">
                Open Tool
              </Link>
            </div>
            <div className="w-full min-w-0 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-300 bg-zinc-100 text-[11px] uppercase text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                      Exam
                    </th>
                    <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                      Photo Spec
                    </th>
                    <th className="border-r border-zinc-300 px-3 py-2 font-bold dark:border-zinc-700">
                      Signature Spec
                    </th>
                    <th className="px-3 py-2 font-bold">Tool</th>
                  </tr>
                </thead>
                <tbody>
                  {POPULAR_PRESETS.map((p, idx) => (
                    <tr
                      key={p.id}
                      className={`border-b border-zinc-200 last:border-b-0 dark:border-zinc-800 ${
                        idx % 2 === 1 ? 'bg-zinc-50 dark:bg-zinc-950/50' : ''
                      }`}
                    >
                      <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2 font-bold text-zinc-950 dark:border-zinc-800 dark:text-zinc-100">
                        {p.shortName}
                      </td>
                      <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2 font-mono text-[11px] dark:border-zinc-800">
                        {p.photo.widthPx}×{p.photo.heightPx}px | {p.photo.minKB}-{p.photo.maxKB}KB
                      </td>
                      <td className="whitespace-nowrap border-r border-zinc-200 px-3 py-2 font-mono text-[11px] dark:border-zinc-800">
                        {p.signature.widthPx}×{p.signature.heightPx}px | {p.signature.minKB}-{p.signature.maxKB}KB
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <Link
                          to={`/resizer?exam=${p.id}`}
                          className="font-bold text-emerald-700 underline dark:text-emerald-400"
                        >
                          Resize →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Sidebar */}
        <aside className="min-w-0 space-y-4 lg:col-span-4">
          {/* Quick Services */}
          <section className="portal-panel">
            <div className="portal-header-bar">Quick Online Services</div>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              <Link to="/resizer" className="flex items-center gap-3 px-3.5 py-3 text-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-emerald-700 text-white">
                  <FileImage className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-950 dark:text-zinc-50">
                    Photo &amp; Signature Resizer
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Crop, Name/DOP Stamp &amp; KB Resize
                  </p>
                </div>
              </Link>

              <Link to="/pdf-tools" className="flex items-center gap-3 px-3.5 py-3 text-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-zinc-900 text-white dark:bg-zinc-700">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-950 dark:text-zinc-50">
                    PDF Merge &amp; Compress
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Marksheets &amp; ID Proof under 100KB–1MB
                  </p>
                </div>
              </Link>

              <Link to="/deadlines" className="flex items-center gap-3 px-3.5 py-3 text-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-emerald-700 text-white">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-950 dark:text-zinc-50">
                    Exam Deadlines Calendar
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {liveDeadlines.length} Active &amp; Upcoming Forms
                  </p>
                </div>
              </Link>

              <Link to="/admin" className="flex items-center gap-3 px-3.5 py-3 text-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-zinc-800 text-white">
                  <Lock className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold text-zinc-950 dark:text-zinc-50">Admin Dashboard</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Publish Updates &amp; Admit Card Links
                  </p>
                </div>
              </Link>
            </div>
          </section>

          {/* All Exam Presets Directory */}
          <section className="portal-panel">
            <div className="portal-header-bar bg-zinc-900">
              All Exam Presets ({EXAM_PRESETS.length})
            </div>
            <div>
              {EXAM_PRESETS.map((preset) => (
                <PresetCard
                  key={preset.id}
                  preset={preset}
                  onSelect={(id) => navigate(`/resizer?exam=${id}`)}
                />
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
