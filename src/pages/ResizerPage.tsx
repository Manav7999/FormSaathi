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

  const [customSpec, setCustomSpec] = useState<ImageSpec>({
    widthPx: 350,
    heightPx: 450,
    minKB: 20,
    maxKB: 50,
    format: 'image/jpeg',
    aspectRatio: 350 / 450,
  });

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceDims, setSourceDims] = useState<{ width: number; height: number } | null>(null);

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropArea, setCropArea] = useState<CropAreaPixels | null>(null);
  const [stamp, setStamp] = useState<StampOptions>({
    enabled: false,
    name: '',
    dateOfPhoto: getTodayIso(),
  });

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedImageResult | null>(null);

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
    <div className="space-y-4 pb-6">
      {/* Step 1: Exam Preset & Mode */}
      <section className="portal-panel">
        <div className="portal-header-bar flex flex-wrap items-center justify-between gap-2">
          <span>1. Select Exam Preset &amp; Document Mode</span>
          {docTab !== 'custom' && (
            <a
              href={selectedPreset.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-emerald-400 px-2 py-0.5 text-[10px] font-bold uppercase text-white"
            >
              Official Site <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="grid min-w-0 gap-4 p-3.5 sm:p-4 lg:grid-cols-12">
          {/* Exam Preset Selector */}
          <div className="relative min-w-0 lg:col-span-6">
            <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
              Exam Name
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex w-full items-center justify-between border border-zinc-400 bg-zinc-50 px-3 py-2 text-left dark:border-zinc-600 dark:bg-zinc-950"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  {selectedPreset.name}
                </p>
                <p className="truncate text-[11px] text-zinc-600 dark:text-zinc-400">
                  {selectedPreset.conductingBody} • {selectedPreset.category}
                </p>
              </div>
              <Search className="ml-2 h-4 w-4 shrink-0 text-zinc-500" />
            </button>

            {dropdownOpen && (
              <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden border-2 border-zinc-700 bg-white dark:bg-zinc-950">
                <div className="border-b border-zinc-300 p-2 dark:border-zinc-700">
                  <input
                    type="text"
                    placeholder="Search SSC, UPSC, IBPS, Railway, NEET..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-zinc-400 bg-zinc-50 px-2.5 py-1.5 text-sm outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div className="max-h-60 divide-y divide-zinc-200 overflow-y-auto dark:divide-zinc-800">
                  {filteredPresets.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-zinc-500">
                      No matching exam presets found.
                    </p>
                  ) : (
                    filteredPresets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs ${
                          preset.id === selectedPresetId ? 'bg-emerald-700 text-white' : ''
                        }`}
                      >
                        <div>
                          <p className="font-bold">{preset.shortName}</p>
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
                            preset.id === selectedPresetId ? 'text-white' : 'text-zinc-600'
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

          {/* Document Mode */}
          <div className="min-w-0 lg:col-span-6">
            <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
              Document Type
            </span>
            <div className="grid grid-cols-3 border border-zinc-400 dark:border-zinc-600">
              {[
                { id: 'photo' as DocTab, label: 'Photo', icon: ImageIcon },
                { id: 'signature' as DocTab, label: 'Signature', icon: PenTool },
                { id: 'custom' as DocTab, label: 'Custom', icon: SlidersHorizontal },
              ].map(({ id, label, icon: Icon }, idx) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setDocTab(id);
                    setCropArea(null);
                  }}
                  className={`flex items-center justify-center gap-1 px-1.5 py-2.5 text-xs font-bold uppercase ${
                    idx > 0 ? 'border-l border-zinc-400 dark:border-zinc-600' : ''
                  } ${
                    docTab === id
                      ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'bg-zinc-50 text-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Spec Table Strip */}
          <div className="min-w-0 overflow-x-auto lg:col-span-12">
            <table className="w-full border-collapse border border-zinc-300 text-xs dark:border-zinc-700">
              <tbody>
                <tr className="bg-zinc-100 dark:bg-zinc-800">
                  <th className="border-r border-zinc-300 px-2.5 py-1.5 text-left font-bold dark:border-zinc-700">
                    Dimensions
                  </th>
                  <th className="border-r border-zinc-300 px-2.5 py-1.5 text-left font-bold dark:border-zinc-700">
                    File Size
                  </th>
                  <th className="px-2.5 py-1.5 text-left font-bold">Format</th>
                </tr>
                <tr>
                  <td className="border-r border-t border-zinc-300 px-2.5 py-1.5 font-mono font-semibold dark:border-zinc-700">
                    {activeSpec.widthPx} × {activeSpec.heightPx} px
                  </td>
                  <td className="border-r border-t border-zinc-300 px-2.5 py-1.5 font-mono font-semibold dark:border-zinc-700">
                    {activeSpec.minKB}–{activeSpec.maxKB} KB
                  </td>
                  <td className="border-t border-zinc-300 px-2.5 py-1.5 font-mono font-semibold uppercase dark:border-zinc-700">
                    {activeSpec.format === 'image/png' ? 'PNG' : 'JPG'}
                  </td>
                </tr>
              </tbody>
            </table>
            {activeSpec.note && docTab !== 'custom' && (
              <p className="mt-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                Note: {activeSpec.note}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Custom Mode Inputs */}
      {docTab === 'custom' && (
        <section className="portal-panel">
          <div className="portal-header-bar bg-zinc-900">Custom Specification Parameters</div>
          <div className="grid grid-cols-2 gap-3 p-3.5 sm:p-4 lg:grid-cols-5">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
                Width (px)
              </span>
              <input
                type="number"
                min={50}
                max={3000}
                value={customSpec.widthPx}
                onChange={(e) =>
                  setCustomSpec((s) => ({
                    ...s,
                    widthPx: Math.max(50, Number(e.target.value) || 50),
                  }))
                }
                className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
                Height (px)
              </span>
              <input
                type="number"
                min={50}
                max={3000}
                value={customSpec.heightPx}
                onChange={(e) =>
                  setCustomSpec((s) => ({
                    ...s,
                    heightPx: Math.max(50, Number(e.target.value) || 50),
                  }))
                }
                className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
                Min Size (KB)
              </span>
              <input
                type="number"
                min={1}
                max={5000}
                value={customSpec.minKB}
                onChange={(e) =>
                  setCustomSpec((s) => ({
                    ...s,
                    minKB: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
                Max Size (KB)
              </span>
              <input
                type="number"
                min={5}
                max={10000}
                value={customSpec.maxKB}
                onChange={(e) =>
                  setCustomSpec((s) => ({
                    ...s,
                    maxKB: Math.max(5, Number(e.target.value) || 5),
                  }))
                }
                className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-950"
              />
            </label>
            <label className="col-span-2 block lg:col-span-1">
              <span className="mb-1 block text-[11px] font-bold uppercase text-zinc-700 dark:text-zinc-300">
                Format
              </span>
              <select
                value={customSpec.format}
                onChange={(e) =>
                  setCustomSpec((s) => ({ ...s, format: e.target.value as OutputFormat }))
                }
                className="w-full border border-zinc-400 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-950"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
            </label>
          </div>
        </section>
      )}

      {/* Steps 2 & 3 */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-12">
        <section className="portal-panel min-w-0 lg:col-span-6">
          <div className="portal-header-bar bg-zinc-900">2. Upload &amp; Adjust Image</div>
          <div className="space-y-3 p-3.5 sm:p-4">
            <Dropzone
              accept="image/*"
              title={
                sourceFile
                  ? `Selected: ${sourceFile.name}`
                  : docTab === 'signature'
                  ? 'Select Signature Image'
                  : 'Select Passport Photo'
              }
              subtitle={
                sourceFile ? 'Click to choose another image' : 'JPG, PNG, or WebP supported'
              }
              onFilesSelected={handleFilesSelected}
              compact={Boolean(sourceFile)}
            />

            {sourceFile && sourceUrl && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCropModalOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 border border-zinc-900 bg-zinc-900 px-3 py-2 text-xs font-bold uppercase text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950"
                >
                  <Crop className="h-3.5 w-3.5" />
                  Crop Image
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
                  className="inline-flex items-center justify-center gap-1.5 border border-zinc-400 px-3 py-2 text-xs font-bold uppercase text-zinc-800 dark:border-zinc-600 dark:text-zinc-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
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
              <div className="flex items-start gap-2 border border-red-700 bg-red-50 p-3 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </section>

        <section className="portal-panel flex min-w-0 flex-col lg:col-span-6">
          <div className="portal-header-bar flex flex-wrap items-center justify-between gap-2">
            <span>3. Output Preview &amp; Download</span>
            {processing && <span className="text-[10px] font-bold">PROCESSING...</span>}
            {!processing && result && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase ${
                  result.withinRange ? 'bg-zinc-950 text-white' : 'bg-red-700 text-white'
                }`}
              >
                {result.withinRange ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> {portalLabel}
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3" /> Check Limit
                  </>
                )}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
            <div>
              <div className="flex min-h-[220px] items-center justify-center border border-zinc-300 bg-zinc-100 p-4 dark:border-zinc-700 dark:bg-zinc-950">
                {result ? (
                  <img
                    src={result.url}
                    alt="Resized exam document preview"
                    className="max-h-[280px] w-auto border border-zinc-400 bg-white object-contain"
                  />
                ) : (
                  <p className="text-center text-xs text-zinc-500">
                    Upload an image in Step 2 to generate output preview.
                  </p>
                )}
              </div>

              {sourceFile && result && (
                <table className="mt-3 w-full border-collapse border border-zinc-300 text-xs dark:border-zinc-700">
                  <thead>
                    <tr className="bg-zinc-100 dark:bg-zinc-800">
                      <th className="border-r border-zinc-300 px-2.5 py-1.5 text-left font-bold dark:border-zinc-700">
                        Metric
                      </th>
                      <th className="border-r border-zinc-300 px-2.5 py-1.5 text-left font-bold dark:border-zinc-700">
                        Original
                      </th>
                      <th className="px-2.5 py-1.5 text-left font-bold text-emerald-800 dark:text-emerald-400">
                        Output
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    <tr className="border-t border-zinc-300 dark:border-zinc-700">
                      <td className="border-r border-zinc-300 px-2.5 py-1.5 font-sans font-semibold dark:border-zinc-700">
                        File Size
                      </td>
                      <td className="border-r border-zinc-300 px-2.5 py-1.5 dark:border-zinc-700">
                        {formatBytesToKB(sourceFile.size)}
                      </td>
                      <td className="px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-400">
                        {formatBytesToKB(result.sizeBytes)}
                      </td>
                    </tr>
                    <tr className="border-t border-zinc-300 dark:border-zinc-700">
                      <td className="border-r border-zinc-300 px-2.5 py-1.5 font-sans font-semibold dark:border-zinc-700">
                        Dimensions
                      </td>
                      <td className="border-r border-zinc-300 px-2.5 py-1.5 dark:border-zinc-700">
                        {sourceDims ? `${sourceDims.width}×${sourceDims.height}px` : '—'}
                      </td>
                      <td className="px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-400">
                        {result.widthPx}×{result.heightPx}px ({result.format === 'image/png' ? 'PNG' : 'JPG'})
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {result && !result.withinRange && (
                <p className="mt-2 text-xs text-red-700 dark:text-red-400">{result.statusMessage}</p>
              )}
            </div>

            <button
              type="button"
              disabled={!result || processing}
              onClick={handleDownload}
              className="mt-4 inline-flex w-full min-w-0 items-center justify-center gap-2 bg-emerald-700 px-4 py-2.5 text-xs font-bold uppercase text-white disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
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
        </section>
      </div>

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
