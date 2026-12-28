import imageCompression from 'browser-image-compression';
import type { ImageSpec, OutputFormat } from '../data/examPresets';

export interface CropAreaPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StampOptions {
  enabled: boolean;
  name: string;
  dateOfPhoto: string; // e.g., YYYY-MM-DD or formatted string
}

export interface ProcessedImageResult {
  blob: Blob;
  url: string;
  sizeBytes: number;
  sizeKB: number;
  widthPx: number;
  heightPx: number;
  format: OutputFormat;
  qualityUsed: number;
  withinRange: boolean;
  statusMessage: string;
  paddedToMin: boolean;
}

export function formatBytesToKB(bytes: number): string {
  const kb = bytes / 1024;
  if (kb < 10) return `${kb.toFixed(2)} KB`;
  if (kb >= 1024) return `${(kb / 1024).toFixed(2)} MB`;
  return `${kb.toFixed(1)} KB`;
}

export function formatDateForStamp(isoDate: string): string {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return isoDate;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas encoding failed.'));
      },
      format,
      quality
    );
  });
}

/**
 * Inserts harmless JPEG COM (0xFF 0xFE) comment segment(s) before SOS/EOI
 * so a valid JPEG reliably reaches minKB without corrupting pixels or headers.
 */
async function padJpegToMinSize(blob: Blob, minBytes: number): Promise<Blob> {
  const buffer = new Uint8Array(await blob.arrayBuffer());
  if (buffer.length >= minBytes) return blob;
  // Must start with JPEG SOI (FF D8)
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return blob;
  }

  let remaining = minBytes - buffer.length + 128; // slight buffer above minKB
  const chunks: Uint8Array[] = [buffer.slice(0, 2)];

  while (remaining > 0) {
    const payloadSize = Math.min(remaining, 60000);
    const segmentLength = payloadSize + 2; // includes the 2 length bytes
    const segment = new Uint8Array(2 + segmentLength);
    segment[0] = 0xff;
    segment[1] = 0xfe; // COM marker
    segment[2] = (segmentLength >> 8) & 0xff;
    segment[3] = segmentLength & 0xff;
    segment.fill(0x20, 4); // spaces
    chunks.push(segment);
    remaining -= payloadSize;
  }

  chunks.push(buffer.slice(2));
  return new Blob(chunks as BlobPart[], { type: 'image/jpeg' });
}

/**
 * Draws the cropped source region onto an exact widthPx x heightPx canvas,
 * filling with white background (ideal for JPEGs & exam portals) and optionally
 * rendering a clean SSC-style Name + DOP strip at the bottom.
 */
export async function renderCroppedCanvas(
  sourceUrl: string,
  crop: CropAreaPixels | null,
  targetWidth: number,
  targetHeight: number,
  stamp?: StampOptions
): Promise<HTMLCanvasElement> {
  const img = await loadImage(sourceUrl);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetWidth));
  canvas.height = Math.max(1, Math.round(targetHeight));

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Always fill white background so transparent PNGs convert cleanly
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const sx = crop ? Math.max(0, crop.x) : 0;
  const sy = crop ? Math.max(0, crop.y) : 0;
  const sw = crop ? Math.max(1, crop.width) : img.naturalWidth;
  const sh = crop ? Math.max(1, crop.height) : img.naturalHeight;

  const hasStampText = Boolean(
    stamp?.enabled && (stamp.name.trim() !== '' || stamp.dateOfPhoto.trim() !== '')
  );

  const stripHeight = hasStampText ? Math.max(36, Math.round(canvas.height * 0.16)) : 0;
  const photoAreaHeight = canvas.height - stripHeight;

  // Draw image fitted cleanly inside photoAreaHeight (if crop provided, aspect already matches)
  if (crop) {
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, photoAreaHeight);
  } else {
    // Center-cover fit when no explicit crop is supplied
    const targetRatio = canvas.width / photoAreaHeight;
    const sourceRatio = sw / sh;
    let drawW = sw;
    let drawH = sh;
    let offsetX = 0;
    let offsetY = 0;
    if (sourceRatio > targetRatio) {
      drawW = sh * targetRatio;
      offsetX = (sw - drawW) / 2;
    } else {
      drawH = sw / targetRatio;
      offsetY = (sh - drawH) / 2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH, 0, 0, canvas.width, photoAreaHeight);
  }

  if (hasStampText && stamp) {
    // Clean white bottom strip with subtle top divider
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, photoAreaHeight, canvas.width, stripHeight);

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = Math.max(1, Math.round(canvas.width / 260));
    ctx.beginPath();
    ctx.moveTo(0, photoAreaHeight);
    ctx.lineTo(canvas.width, photoAreaHeight);
    ctx.stroke();

    const nameText = stamp.name.trim().toUpperCase();
    const dopText = stamp.dateOfPhoto.trim()
      ? `DOP: ${formatDateForStamp(stamp.dateOfPhoto.trim())}`
      : '';

    const lines = [nameText, dopText].filter(Boolean);
    const maxFont = Math.floor(stripHeight / (lines.length === 2 ? 2.4 : 1.9));
    let fontSize = Math.max(9, Math.min(maxFont, Math.round(canvas.width * 0.07)));

    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Shrink font until longest line fits with horizontal padding
    const maxTextWidth = canvas.width * 0.9;
    while (fontSize > 8) {
      ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
      const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
      if (widest <= maxTextWidth) break;
      fontSize -= 1;
    }

    ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
    if (lines.length === 1) {
      ctx.fillText(lines[0], canvas.width / 2, photoAreaHeight + stripHeight / 2);
    } else {
      ctx.fillText(lines[0], canvas.width / 2, photoAreaHeight + stripHeight * 0.34);
      ctx.font = `600 ${Math.max(8, fontSize - 1)}px Inter, Arial, sans-serif`;
      ctx.fillText(lines[1], canvas.width / 2, photoAreaHeight + stripHeight * 0.72);
    }
  }

  return canvas;
}

/**
 * Full pipeline: crops, resizes to exact pixel dimensions, optionally applies Name/DOP stamp,
 * and uses binary search on JPEG quality to reliably land inside [minKB, maxKB].
 */
export async function processExamImage(
  sourceFile: File,
  sourceUrl: string,
  spec: ImageSpec,
  crop: CropAreaPixels | null,
  stamp?: StampOptions
): Promise<ProcessedImageResult> {
  // Pre-shrink huge camera photos using browser-image-compression for memory safety
  let workingUrl = sourceUrl;
  let tempObjectUrl: string | null = null;

  if (sourceFile.size > 4 * 1024 * 1024) {
    try {
      const preCompressed = await imageCompression(sourceFile, {
        maxSizeMB: 2,
        maxWidthOrHeight: 2400,
        useWebWorker: true,
      });
      tempObjectUrl = URL.createObjectURL(preCompressed);
      workingUrl = tempObjectUrl;
    } catch {
      workingUrl = sourceUrl;
    }
  }

  try {
    const canvas = await renderCroppedCanvas(
      workingUrl,
      crop,
      spec.widthPx,
      spec.heightPx,
      stamp
    );

    const minBytes = Math.max(0, spec.minKB) * 1024;
    const maxBytes = Math.max(spec.minKB + 1, spec.maxKB) * 1024;
    let bestBlob: Blob;
    let qualityUsed = 0.92;
    let paddedToMin = false;

    if (spec.format === 'image/jpeg') {
      // Binary search quality between 0.05 and 0.98
      let low = 0.05;
      let high = 0.98;
      let candidateUnderMax: { blob: Blob; quality: number } | null = null;
      let smallestBlob: { blob: Blob; quality: number } | null = null;

      // Target slightly below maxKB for comfort margin on strict portals
      const idealMax = maxBytes * 0.97;

      for (let i = 0; i < 12; i++) {
        const mid = (low + high) / 2;
        const blob = await canvasToBlob(canvas, 'image/jpeg', mid);

        if (!smallestBlob || blob.size < smallestBlob.blob.size) {
          smallestBlob = { blob, quality: mid };
        }

        if (blob.size <= idealMax) {
          candidateUnderMax = { blob, quality: mid };
          // If already inside target range and reasonably high quality, keep searching higher
          low = mid;
        } else {
          high = mid;
        }
      }

      if (candidateUnderMax) {
        bestBlob = candidateUnderMax.blob;
        qualityUsed = candidateUnderMax.quality;
      } else {
        bestBlob = smallestBlob!.blob;
        qualityUsed = smallestBlob!.quality;
      }

      // If output is below minKB, safely pad JPEG comment segment so portal accepts it
      if (bestBlob.size < minBytes && minBytes <= maxBytes) {
        bestBlob = await padJpegToMinSize(bestBlob, minBytes);
        paddedToMin = true;
      }
    } else {
      // PNG format is lossless; encode once (and try browser-image-compression fallback if over maxKB)
      bestBlob = await canvasToBlob(canvas, 'image/png', 1);
      qualityUsed = 1;
      if (bestBlob.size > maxBytes) {
        try {
          const pngFile = new File([bestBlob], 'temp.png', { type: 'image/png' });
          const compressedPng = await imageCompression(pngFile, {
            maxSizeMB: (maxBytes * 0.96) / (1024 * 1024),
            fileType: 'image/png',
            useWebWorker: true,
          });
          if (compressedPng.size < bestBlob.size) {
            bestBlob = compressedPng;
          }
        } catch {
          // Keep original PNG blob
        }
      }
    }

    const sizeKB = bestBlob.size / 1024;
    const withinRange =
      bestBlob.size >= minBytes - 10 && bestBlob.size <= maxBytes + 10;

    let statusMessage = 'Ready for Portal';
    if (bestBlob.size > maxBytes) {
      statusMessage = `Output is ${formatBytesToKB(bestBlob.size)} (over ${spec.maxKB} KB limit). Try JPG format or smaller dimensions.`;
    } else if (bestBlob.size < minBytes) {
      statusMessage = `Output is ${formatBytesToKB(bestBlob.size)} (below ${spec.minKB} KB minimum).`;
    }

    return {
      blob: bestBlob,
      url: URL.createObjectURL(bestBlob),
      sizeBytes: bestBlob.size,
      sizeKB,
      widthPx: canvas.width,
      heightPx: canvas.height,
      format: spec.format,
      qualityUsed,
      withinRange,
      statusMessage,
      paddedToMin,
    };
  } finally {
    if (tempObjectUrl) {
      URL.revokeObjectURL(tempObjectUrl);
    }
  }
}

export function buildDownloadFilename(
  examShortName: string,
  docType: 'Photo' | 'Signature' | 'Custom',
  format: OutputFormat
): string {
  const safeExam = examShortName
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const ext = format === 'image/png' ? 'png' : 'jpg';
  return `FormSaathi_${safeExam || 'Exam'}_${docType}.${ext}`;
}
