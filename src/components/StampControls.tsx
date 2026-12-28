import type { StampOptions } from '../lib/imageProcessor';

interface StampControlsProps {
  stamp: StampOptions;
  onChange: (next: StampOptions) => void;
  suggested?: boolean;
}

export function StampControls({ stamp, onChange, suggested }: StampControlsProps) {
  return (
    <div className="border border-zinc-300 bg-zinc-50 p-3.5 dark:border-zinc-700 dark:bg-zinc-950">
      <label className="flex cursor-pointer items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
              Name &amp; Date of Photo (DOP) Stamp
            </span>
            {suggested && (
              <span className="bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                Suggested
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
            Adds a white bottom strip with candidate name and photo date.
          </p>
        </div>
        <input
          type="checkbox"
          checked={stamp.enabled}
          onChange={(e) => onChange({ ...stamp, enabled: e.target.checked })}
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-emerald-700"
        />
      </label>

      {stamp.enabled && (
        <div className="mt-3 grid gap-3 border-t border-zinc-300 pt-3 sm:grid-cols-2 dark:border-zinc-700">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
              Candidate Name
            </span>
            <input
              type="text"
              placeholder="e.g. RAHUL SHARMA"
              value={stamp.name}
              onChange={(e) => onChange({ ...stamp, name: e.target.value })}
              className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 text-sm text-zinc-950 outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
              Date of Photo (DOP)
            </span>
            <input
              type="date"
              value={stamp.dateOfPhoto}
              onChange={(e) => onChange({ ...stamp, dateOfPhoto: e.target.value })}
              className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 text-sm text-zinc-950 outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
        </div>
      )}
    </div>
  );
}
