import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface DropzoneProps {
  accept: string;
  multiple?: boolean;
  title: string;
  subtitle: string;
  onFilesSelected: (files: File[]) => void;
  compact?: boolean;
}

export function Dropzone({
  accept,
  multiple = false,
  title,
  subtitle,
  onFilesSelected,
  compact = false,
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFilesSelected(Array.from(fileList));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex w-full cursor-pointer flex-col items-center justify-center border-2 border-dashed text-center ${
        compact ? 'px-4 py-6' : 'px-5 py-10'
      } ${
        dragging
          ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30'
          : 'border-zinc-400 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="mb-2.5 flex h-10 w-10 items-center justify-center bg-emerald-700 text-white">
        <UploadCloud className="h-5 w-5" />
      </div>
      <p className="w-full max-w-full truncate text-sm font-bold text-zinc-950 dark:text-zinc-100">
        {title}
      </p>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{subtitle}</p>
      <span className="mt-3 inline-flex items-center border border-zinc-900 bg-zinc-900 px-3 py-1 text-[11px] font-bold uppercase text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950">
        Choose File
      </span>
    </div>
  );
}
