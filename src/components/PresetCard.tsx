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
      className={`flex w-full items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2.5 text-left text-xs last:border-b-0 dark:border-zinc-800 ${
        active
          ? 'bg-emerald-700 text-white'
          : 'bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100'
      }`}
    >
      <div className="min-w-0">
        <p className="truncate font-bold">{preset.shortName}</p>
        <p
          className={`truncate text-[11px] ${
            active ? 'text-emerald-100' : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Photo {preset.photo.minKB}-{preset.photo.maxKB}KB • Sig {preset.signature.minKB}-{preset.signature.maxKB}KB
        </p>
      </div>
      <span
        className={`shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase ${
          active
            ? 'bg-white text-emerald-800'
            : 'border border-emerald-700 text-emerald-800 dark:text-emerald-400'
        }`}
      >
        Open
      </span>
    </button>
  );
}
