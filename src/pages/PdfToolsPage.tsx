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
    <div className="grid min-w-0 gap-4 pb-6 lg:grid-cols-12">
      <section className="portal-panel min-w-0 lg:col-span-7">
        <div className="portal-header-bar bg-zinc-900">1. Add PDFs or Images to Merge</div>
        <div className="space-y-3 p-3.5 sm:p-4">
          <Dropzone
            accept="application/pdf,image/*"
            multiple
            title="Select Marksheets, ID Proofs or PDFs"
            subtitle="Supports multiple JPG, PNG, and PDF files"
            onFilesSelected={handleFilesSelected}
            compact={items.length > 0}
          />

          {items.length > 0 && (
            <div className="border border-zinc-300 dark:border-zinc-700">
              <div className="flex items-center justify-between border-b border-zinc-300 bg-zinc-100 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800">
                <span className="font-bold">
                  {items.length} file{items.length === 1 ? '' : 's'} ({formatBytesToKB(totalInputBytes)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setItems([]);
                    setResult(null);
                  }}
                  className="font-bold text-red-700 underline dark:text-red-400"
                >
                  Clear All
                </button>
              </div>
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {items.map((item, idx) => (
                  <li key={item.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      {item.kind === 'pdf' ? (
                        <FileText className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <FileImage className="h-4 w-4 shrink-0 text-zinc-700 dark:text-zinc-300" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-zinc-900 dark:text-zinc-100">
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
                        className="border border-zinc-300 p-1.5 disabled:opacity-30 dark:border-zinc-700"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label="Move down"
                        className="border border-zinc-300 p-1.5 disabled:opacity-30 dark:border-zinc-700"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove file"
                        className="border border-zinc-300 p-1.5 text-red-700 dark:border-zinc-700 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 border border-red-700 bg-red-50 p-3 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </section>

      <section className="portal-panel min-w-0 lg:col-span-5">
        <div className="portal-header-bar">2. Select Size Limit &amp; Generate</div>
        <div className="space-y-4 p-3.5 sm:p-4">
          <div className="grid grid-cols-2 gap-2">
            {LIMIT_OPTIONS.map((kb) => (
              <button
                key={kb}
                type="button"
                onClick={() => setTargetLimitKB(kb)}
                className={`border py-2 text-xs font-bold uppercase ${
                  targetLimitKB === kb
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-zinc-400 bg-zinc-50 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-200'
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
            className="inline-flex w-full items-center justify-center gap-2 bg-zinc-950 px-4 py-2.5 text-xs font-bold uppercase text-white disabled:opacity-45 dark:bg-zinc-100 dark:text-zinc-950"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing PDF...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" />
                Merge &amp; Compress PDF
              </>
            )}
          </button>

          {result && (
            <div className="space-y-2.5 border border-zinc-300 bg-zinc-50 p-3 text-xs dark:border-zinc-700 dark:bg-zinc-950">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase ${
                    result.meetsTarget ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'
                  }`}
                >
                  {result.meetsTarget ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Within Limit
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-3 w-3" /> Over Limit
                    </>
                  )}
                </span>
                <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                  {result.pageCount} Page{result.pageCount === 1 ? '' : 's'}
                </span>
              </div>

              <p className="font-mono">
                {formatBytesToKB(result.originalBytes)} →{' '}
                <strong className="text-emerald-800 dark:text-emerald-400">
                  {formatBytesToKB(result.outputBytes)}
                </strong>
              </p>

              <p className="text-[11px] text-zinc-600 dark:text-zinc-400">{result.note}</p>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex w-full items-center justify-center gap-2 bg-emerald-700 px-4 py-2 text-xs font-bold uppercase text-white"
              >
                <Download className="h-4 w-4" />
                Download Compressed PDF
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
