import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ExamPreset } from '../data/examPresets';

interface PresetCardProps {
  preset: ExamPreset;
  onSelect: (presetId: string) => void;
  active?: boolean;
}

export function PresetCard({ preset, onSelect, active }: PresetCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(preset.id)}
      className={`group flex h-full w-full flex-col justify-between rounded-2xl border p-4 text-left transition ${
        active
          ? 'border-emerald-500 bg-emerald-500/10'
          : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {preset.category}
          </span>
          {active ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <ArrowRight className="h-4 w-4 text-zinc-400 transition" />
          )}
        </div>
        <h3 className="mt-2.5 text-sm font-bold text-zinc-950 dark:text-zinc-50">
          {preset.shortName}
        </h3>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{preset.conductingBody}</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
        <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
          Photo: {preset.photo.minKB}-{preset.photo.maxKB}KB
        </span>
        <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
          Sig: {preset.signature.minKB}-{preset.signature.maxKB}KB
        </span>
      </div>
    </button>
  );
}
