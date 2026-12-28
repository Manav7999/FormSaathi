import { Calendar, Type } from 'lucide-react';
import type { StampOptions } from '../lib/imageProcessor';

interface StampControlsProps {
  stamp: StampOptions;
  onChange: (next: StampOptions) => void;
  suggested?: boolean;
}

export function StampControls({ stamp, onChange, suggested }: StampControlsProps) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <label className="flex cursor-pointer items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Add Name &amp; Date of Photo (DOP) Stamp
            </span>
            {suggested && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                Recommended
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Adds a clean white strip at the bottom of your photo (SSC, UPSC &amp; State PSC format).
          </p>
        </div>
        <input
          type="checkbox"
          checked={stamp.enabled}
          onChange={(e) => onChange({ ...stamp, enabled: e.target.checked })}
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded accent-emerald-500"
        />
      </label>

      {stamp.enabled && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <Type className="h-3.5 w-3.5" />
              Candidate Name
            </span>
            <input
              type="text"
              placeholder="e.g. RAHUL SHARMA"
              value={stamp.name}
              onChange={(e) => onChange({ ...stamp, name: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>

          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <Calendar className="h-3.5 w-3.5" />
              Date of Photo (DOP)
            </span>
            <input
              type="date"
              value={stamp.dateOfPhoto}
              onChange={(e) => onChange({ ...stamp, dateOfPhoto: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
        </div>
      )}
    </div>
  );
}
