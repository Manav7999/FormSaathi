import { useCallback, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Check, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { CropAreaPixels } from '../lib/imageProcessor';

interface CropModalProps {
  imageUrl: string;
  aspectRatio: number;
  title: string;
  onCancel: () => void;
  onConfirm: (crop: CropAreaPixels) => void;
}

export function CropModal({
  imageUrl,
  aspectRatio,
  title,
  onCancel,
  onConfirm,
}: CropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedPixels, setCroppedPixels] = useState<CropAreaPixels | null>(null);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedPixels({
      x: Math.round(pixels.x),
      y: Math.round(pixels.y),
      width: Math.round(pixels.width),
      height: Math.round(pixels.height),
    });
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-zinc-800 bg-zinc-950 text-zinc-50 sm:rounded-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3 sm:px-5">
          <div>
            <h3 className="text-sm font-semibold sm:text-base">{title}</h3>
            <p className="text-xs text-zinc-400">
              Drag to align &amp; pinch/slide to zoom. Aspect ratio locked to portal spec.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Crop canvas */}
        <div className="relative h-[55vh] max-h-[440px] min-h-[280px] w-full bg-zinc-900">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={aspectRatio}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            showGrid
          />
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3 border-t border-zinc-800 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-1 items-center gap-2.5">
            <ZoomOut className="h-4 w-4 shrink-0 text-zinc-400" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-emerald-500"
              aria-label="Zoom level"
            />
            <ZoomIn className="h-4 w-4 shrink-0 text-zinc-400" />
            <button
              type="button"
              onClick={() => {
                setCrop({ x: 0, y: 0 });
                setZoom(1);
              }}
              title="Reset crop"
              className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition sm:flex-none sm:py-2"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (croppedPixels) onConfirm(croppedPixels);
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition sm:flex-none sm:py-2"
            >
              <Check className="h-4 w-4" />
              Apply Crop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
