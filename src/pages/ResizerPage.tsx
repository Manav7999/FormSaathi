import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Crop,
  Download,
  ExternalLink,
  Image as ImageIcon,
  PenTool,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  EXAM_PRESETS,
  getPresetById,
  type ImageSpec,
  type OutputFormat,
} from '../data/examPresets';
import {
  buildDownloadFilename,
  formatBytesToKB,
  loadImage,
  processExamImage,
  type CropAreaPixels,
  type ProcessedImageResult,
  type StampOptions,
} from '../lib/imageProcessor';
import { pushRecentPresetId } from '../lib/storage';
import { Dropzone } from '../components/Dropzone';
import { CropModal } from '../components/CropModal';
import { StampControls } from '../components/StampControls';

type DocTab = 'photo' | 'signature' | 'custom';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ResizerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const examParam = searchParams.get('exam');

  const selectedPreset = useMemo(() => getPresetById(examParam), [examParam]);
  const selectedPresetId = selectedPreset.id;
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [docTab, setDocTab] = useState<DocTab>('photo');

  // Custom mode spec
  const [customSpec, setCustomSpec] = useState<ImageSpec>({
    widthPx: 350,
    heightPx: 450,
    minKB: 20,
    maxKB: 50,
    format: 'image/jpeg',
    aspectRatio: 350 / 450,
  });

  // Uploaded file state
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceDims, setSourceDims] = useState<{ width: number; height: number } | null>(null);

  // Crop & stamp state
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropArea, setCropArea] = useState<CropAreaPixels | null>(null);
  const [stamp, setStamp] = useState<StampOptions>({
    enabled: false,
    name: '',
    dateOfPhoto: getTodayIso(),
  });

  // Output state
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedImageResult | null>(null);

  // Track recent preset in localStorage when exam URL param changes
  useEffect(() => {
    if (examParam) {
      pushRecentPresetId(getPresetById(examParam).id);
    }
  }, [examParam]);

  const activeSpec: ImageSpec = useMemo(() => {
    if (docTab === 'custom') {
      return {
        ...customSpec,
        aspectRatio: Math.max(0.1, customSpec.widthPx / Math.max(1, customSpec.heightPx)),
      };
    }
    return docTab === 'signature' ? selectedPreset.signature : selectedPreset.photo;
  }, [docTab, customSpec, selectedPreset]);

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return EXAM_PRESETS;
    return EXAM_PRESETS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.conductingBody.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  // Real-time processing whenever inputs change
  useEffect(() => {
    if (!sourceFile || !sourceUrl) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setProcessing(true);
      setError(null);
      try {
        const processed = await processExamImage(
          sourceFile,
          sourceUrl,
          activeSpec,
          cropArea,
          docTab === 'signature' ? undefined : stamp
        );
        if (cancelled) {
          URL.revokeObjectURL(processed.url);
          return;
        }
        setResult((prev) => {
          if (prev?.url) URL.revokeObjectURL(prev.url);
          return processed;
        });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to process image.');
        }
      } finally {
        if (!cancelled) setProcessing(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sourceFile, sourceUrl, activeSpec, cropArea, stamp, docTab]);

  const handleSelectPreset = (id: string) => {
    setDropdownOpen(false);
    setSearchQuery('');
    setCropArea(null);
    setSearchParams({ exam: id });
    pushRecentPresetId(id);
  };

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, or WebP).');
      return;
    }

    setError(null);
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    const nextUrl = URL.createObjectURL(file);
    setSourceFile(file);
    setSourceUrl(nextUrl);
    setCropArea(null);

    try {
      const img = await loadImage(nextUrl);
      setSourceDims({ width: img.naturalWidth, height: img.naturalHeight });
    } catch {
      setSourceDims(null);
    }

    // Open interactive cropper right away for easy alignment
    setCropModalOpen(true);
  };

  const handleDownload = () => {
    if (!result) return;
    const filename = buildDownloadFilename(
      docTab === 'custom' ? 'Custom' : selectedPreset.shortName,
      docTab === 'signature' ? 'Signature' : docTab === 'custom' ? 'Custom' : 'Photo',
      result.format
    );
    const link = document.createElement('a');
    link.href = result.url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const portalLabel =
    docTab === 'custom'
      ? 'Ready for Download'
      : `Ready for ${selectedPreset.shortName.split('/')[0].trim()} Portal`;

  return (
    <div className="space-y-6 pb-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            1-Click Exam Doc Resizer
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Exact dimensions, locked aspect ratios, Name/DOP stamp, and target KB compression.
          </p>
        </div>
        {docTab !== 'custom' && (
          <a
            href={selectedPreset.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            Official Portal <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {/* Mode tabs + Searchable Exam Selector */}
      <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-3.5 sm:rounded-3xl sm:p-5 lg:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900/70">
        {/* Searchable Preset Selector */}
        <div className="relative lg:col-span-6">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Exam Preset
          </label>
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            className="flex w-full items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-left transition dark:border-zinc-700 dark:bg-zinc-950"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-zinc-950 dark:text-zinc-50">
                {selectedPreset.name}
              </p>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                {selectedPreset.conductingBody} • {selectedPreset.category}
              </p>
            </div>
            <Search className="ml-2 h-4 w-4 shrink-0 text-zinc-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-950">
              <div className="border-b border-zinc-200 p-2.5 dark:border-zinc-800">
                <input
                  type="text"
                  autoFocus
                  placeholder="Search SSC, UPSC, IBPS, Railway, NEET..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div className="max-h-64 overflow-y-auto p-1.5">
                {filteredPresets.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-zinc-500">
                    No matching exam presets found. Try Custom Mode!
                  </p>
                ) : (
                  filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        preset.id === selectedPresetId
                          ? 'bg-emerald-600 text-white'
                          : ''
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{preset.shortName}</p>
                        <p
                          className={`text-[11px] ${
                            preset.id === selectedPresetId
                              ? 'text-emerald-100'
                              : 'text-zinc-500 dark:text-zinc-400'
                          }`}
                        >
                          {preset.conductingBody}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-[11px] ${
                          preset.id === selectedPresetId ? 'text-white' : 'text-zinc-500'
                        }`}
                      >
                        {preset.photo.minKB}-{preset.photo.maxKB}KB
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Document Type Tabs */}
        <div className="lg:col-span-6">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Document Mode
          </span>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-700 dark:bg-zinc-950">
            {[
              { id: 'photo' as DocTab, label: 'Photo', icon: ImageIcon },
              { id: 'signature' as DocTab, label: 'Signature', icon: PenTool },
              { id: 'custom' as DocTab, label: 'Custom', icon: SlidersHorizontal },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setDocTab(id);
                  setCropArea(null);
                }}
                className={`flex items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-xs font-semibold transition sm:gap-1.5 sm:text-sm ${
                  docTab === id
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Target spec summary bar */}
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3 text-xs lg:col-span-12 dark:border-zinc-800">
          <span className="font-semibold text-zinc-500 dark:text-zinc-400">Target Specs:</span>
          <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            {activeSpec.widthPx} × {activeSpec.heightPx} px
          </span>
          <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            {activeSpec.minKB}–{activeSpec.maxKB} KB
          </span>
          <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono font-medium uppercase text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            {activeSpec.format === 'image/png' ? 'PNG' : 'JPG'}
          </span>
          {activeSpec.note && docTab !== 'custom' && (
            <span className="text-zinc-500 dark:text-zinc-400">• {activeSpec.note}</span>
          )}
        </div>
      </div>

      {/* Custom Mode Inputs */}
      {docTab === 'custom' && (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 sm:p-4 lg:grid-cols-5">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Width (px)
            </span>
            <input
              type="number"
              min={50}
              max={3000}
              value={customSpec.widthPx}
              onChange={(e) =>
                setCustomSpec((s) => ({ ...s, widthPx: Math.max(50, Number(e.target.value) || 50) }))
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Height (px)
            </span>
            <input
              type="number"
              min={50}
              max={3000}
              value={customSpec.heightPx}
              onChange={(e) =>
                setCustomSpec((s) => ({ ...s, heightPx: Math.max(50, Number(e.target.value) || 50) }))
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Min Size (KB)
            </span>
            <input
              type="number"
              min={1}
              max={5000}
              value={customSpec.minKB}
              onChange={(e) =>
                setCustomSpec((s) => ({ ...s, minKB: Math.max(1, Number(e.target.value) || 1) }))
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Max Size (KB)
            </span>
            <input
              type="number"
              min={5}
              max={10000}
              value={customSpec.maxKB}
              onChange={(e) =>
                setCustomSpec((s) => ({ ...s, maxKB: Math.max(5, Number(e.target.value) || 5) }))
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="col-span-2 block lg:col-span-1">
            <span className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Format
            </span>
            <select
              value={customSpec.format}
              onChange={(e) =>
                setCustomSpec((s) => ({ ...s, format: e.target.value as OutputFormat }))
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="image/jpeg">JPG (Recommended)</option>
              <option value="image/png">PNG</option>
            </select>
          </label>
        </div>
      )}

      {/* Main workspace: Left Upload & Controls | Right Live Output */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <Dropzone
            accept="image/*"
            title={
              sourceFile
                ? `Uploaded: ${sourceFile.name}`
                : docTab === 'signature'
                ? 'Drop your signature image here'
                : 'Drop your passport photo here'
            }
            subtitle={
              sourceFile
                ? 'Click or drop a different image to replace'
                : 'Supports JPG, PNG, WebP'
            }
            onFilesSelected={handleFilesSelected}
            compact={Boolean(sourceFile)}
          />

          {sourceFile && sourceUrl && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCropModalOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 transition dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <Crop className="h-4 w-4 text-emerald-500" />
                Adjust Crop
              </button>
              <button
                type="button"
                onClick={() => {
                  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
                  setSourceFile(null);
                  setSourceUrl(null);
                  setSourceDims(null);
                  setCropArea(null);
                  setResult((prev) => {
                    if (prev?.url) URL.revokeObjectURL(prev.url);
                    return null;
                  });
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-600 transition dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <RefreshCw className="h-4 w-4" />
                Clear
              </button>
            </div>
          )}

          {docTab !== 'signature' && (
            <StampControls
              stamp={stamp}
              onChange={setStamp}
              suggested={docTab === 'photo' && selectedPreset.defaultStampSuggested}
            />
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right: Preview & Download */}
        <div className="lg:col-span-6">
          <div className="flex h-full flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Live Output Preview
                </h2>
                {processing && (
                  <span className="text-xs font-medium text-emerald-500">Optimizing...</span>
                )}
                {!processing && result && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      result.withinRange
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {result.withinRange ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {portalLabel} ✓
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" />
                        Check Limit
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* Preview surface */}
              <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100/80 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                {result ? (
                  <img
                    src={result.url}
                    alt="Resized exam document preview"
                    className="max-h-[300px] w-auto rounded-lg border border-zinc-300 bg-white object-contain dark:border-zinc-700"
                  />
                ) : (
                  <div className="text-center text-xs text-zinc-500 dark:text-zinc-400">
                    Upload an image to see the exact resized &amp; compressed preview here.
                  </div>
                )}
              </div>

              {/* Original vs Output stats */}
              {sourceFile && result && (
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      Original
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {formatBytesToKB(sourceFile.size)}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                      {sourceDims ? `${sourceDims.width} × ${sourceDims.height} px` : '—'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Output
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      {formatBytesToKB(result.sizeBytes)}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                      {result.widthPx} × {result.heightPx} px •{' '}
                      {result.format === 'image/png' ? 'PNG' : 'JPG'}
                    </p>
                  </div>
                </div>
              )}

              {result && !result.withinRange && (
                <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">
                  {result.statusMessage}
                </p>
              )}
              {result && result.paddedToMin && result.withinRange && (
                <p className="mt-2.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Safely adjusted to meet the portal&apos;s minimum {activeSpec.minKB} KB size
                  requirement.
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!result || processing}
              onClick={handleDownload}
              className="mt-5 inline-flex w-full min-w-0 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {result
                  ? `Download ${buildDownloadFilename(
                      docTab === 'custom' ? 'Custom' : selectedPreset.shortName,
                      docTab === 'signature' ? 'Signature' : docTab === 'custom' ? 'Custom' : 'Photo',
                      result.format
                    )}`
                  : 'Download Ready File'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-center text-[11px] text-zinc-500 dark:text-zinc-400">
        Specs are prefilled from standard Indian exam notifications. Always verify the latest
        official brochure before final submission.
      </p>

      {/* Crop Modal */}
      {cropModalOpen && sourceUrl && (
        <CropModal
          imageUrl={sourceUrl}
          aspectRatio={activeSpec.aspectRatio}
          title={`Crop ${docTab === 'signature' ? 'Signature' : 'Photo'} (${activeSpec.widthPx}×${activeSpec.heightPx}px)`}
          onCancel={() => setCropModalOpen(false)}
          onConfirm={(pixels) => {
            setCropArea(pixels);
            setCropModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
