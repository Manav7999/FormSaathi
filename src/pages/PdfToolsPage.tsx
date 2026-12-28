import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileImage,
  FileText,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  mergeAndCompressPdf,
  type PdfMergeItem,
  type PdfProcessResult,
} from '../lib/pdfProcessor';
import { formatBytesToKB } from '../lib/imageProcessor';
import { Dropzone } from '../components/Dropzone';

const LIMIT_OPTIONS = [100, 300, 500, 1024];

export function PdfToolsPage() {
  const [items, setItems] = useState<PdfMergeItem[]>([]);
  const [targetLimitKB, setTargetLimitKB] = useState<number>(300);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfProcessResult | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    const additions: PdfMergeItem[] = [];
    for (const file of files) {
      if (file.type === 'application/pdf') {
        additions.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          kind: 'pdf',
          name: file.name,
          sizeBytes: file.size,
        });
      } else if (file.type.startsWith('image/')) {
        additions.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          kind: 'image',
          name: file.name,
          sizeBytes: file.size,
        });
      }
    }

    if (additions.length === 0) {
      setError('Please select PDF documents or JPG/PNG images.');
      return;
    }

    setItems((prev) => [...prev, ...additions]);
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const handleProcess = async () => {
    if (items.length === 0) return;
    setProcessing(true);
    setError(null);
    try {
      const processed = await mergeAndCompressPdf(items, targetLimitKB);
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return processed;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.url;
    link.download = 'FormSaathi_Document_Compressed.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const totalInputBytes = items.reduce((sum, i) => sum + i.sizeBytes, 0);

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
          PDF Merge &amp; Compress
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Combine marksheets, caste certificates, or ID proof photos into a single portal-ready PDF.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Upload + Queue */}
        <div className="space-y-4 lg:col-span-7">
          <Dropzone
            accept="application/pdf,image/*"
            multiple
            title="Add PDFs or Images to Merge"
            subtitle="Select multiple JPG, PNG, or PDF files (marksheets, Aadhaar, certificates)"
            onFilesSelected={handleFilesSelected}
            compact={items.length > 0}
          />

          {items.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 text-xs dark:border-zinc-800">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {items.length} file{items.length === 1 ? '' : 's'} queued • Total{' '}
                  {formatBytesToKB(totalInputBytes)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setItems([]);
                    setResult(null);
                  }}
                  className="font-medium text-red-600 dark:text-red-400"
                >
                  Clear all
                </button>
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {items.map((item, idx) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.kind === 'pdf' ? (
                          <FileText className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <FileImage className="h-4 w-4 text-emerald-500" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-500">
                          {item.kind.toUpperCase()} • {formatBytesToKB(item.sizeBytes)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="rounded-lg p-2 text-zinc-500 disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label="Move down"
                        className="rounded-lg p-2 text-zinc-500 disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove file"
                        className="rounded-lg p-2 text-zinc-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right: Target Limit & Action */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
              Target Portal Size Limit
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Choose the maximum PDF size allowed by your exam portal.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {LIMIT_OPTIONS.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => setTargetLimitKB(kb)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    targetLimitKB === kb
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                  }`}
                >
                  {kb === 1024 ? '1 MB' : `${kb} KB`}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={items.length === 0 || processing}
              onClick={handleProcess}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-45"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Merging &amp; Compressing...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Merge &amp; Compress PDF
                </>
              )}
            </button>

            {result && (
              <div className="mt-5 space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      result.meetsTarget
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {result.meetsTarget ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Under {targetLimitKB === 1024 ? '1 MB' : `${targetLimitKB} KB`} Limit ✓
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        Slightly Over Target
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {result.pageCount} page{result.pageCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-zinc-500">
                    Before: {formatBytesToKB(result.originalBytes)}
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    After: {formatBytesToKB(result.outputBytes)}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {result.note}
                </p>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span className="truncate">Download Compressed PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
