import { PDFDocument } from 'pdf-lib';

export interface PdfMergeItem {
  id: string;
  file: File;
  kind: 'image' | 'pdf';
  name: string;
  sizeBytes: number;
}

export interface PdfProcessResult {
  blob: Blob;
  url: string;
  originalBytes: number;
  outputBytes: number;
  pageCount: number;
  targetLimitKB: number;
  meetsTarget: boolean;
  note: string;
}

async function compressImageForPdf(
  file: File,
  maxWidth: number,
  quality: number
): Promise<Uint8Array> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to read image: ${file.name}`));
      el.src = objectUrl;
    });

    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image compression failed'))),
        'image/jpeg',
        quality
      );
    });

    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function buildMergedPdf(
  items: PdfMergeItem[],
  imageMaxWidth: number,
  imageQuality: number
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const merged = await PDFDocument.create();
  merged.setTitle('FormSaathi Document');
  merged.setAuthor('FormSaathi');
  merged.setProducer('FormSaathi Client-Side Engine');
  merged.setCreator('FormSaathi');

  for (const item of items) {
    if (item.kind === 'pdf') {
      const buffer = await item.file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const copiedPages = await merged.copyPages(sourcePdf, sourcePdf.getPageIndices());
      copiedPages.forEach((page) => merged.addPage(page));
    } else {
      const jpgBytes = await compressImageForPdf(item.file, imageMaxWidth, imageQuality);
      const embedded = await merged.embedJpg(jpgBytes);
      // Fit image onto standard A4 page (595 x 842 pt) with clean margins
      const a4W = 595.28;
      const a4H = 841.89;
      const margin = 24;
      const maxW = a4W - margin * 2;
      const maxH = a4H - margin * 2;

      const ratio = Math.min(maxW / embedded.width, maxH / embedded.height);
      const drawW = embedded.width * ratio;
      const drawH = embedded.height * ratio;

      const page = merged.addPage([a4W, a4H]);
      page.drawImage(embedded, {
        x: (a4W - drawW) / 2,
        y: (a4H - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  const bytes = await merged.save({ useObjectStreams: true });
  return { bytes, pageCount: merged.getPageCount() };
}

/**
 * Merges images & PDFs into a single PDF and attempts to fit under targetLimitKB
 * by stepping down embedded image resolution and JPEG quality when images are present.
 */
export async function mergeAndCompressPdf(
  items: PdfMergeItem[],
  targetLimitKB: number
): Promise<PdfProcessResult> {
  if (items.length === 0) {
    throw new Error('Add at least one PDF or image file.');
  }

  const originalBytes = items.reduce((sum, item) => sum + item.sizeBytes, 0);
  const targetBytes = targetLimitKB * 1024;
  const hasImages = items.some((i) => i.kind === 'image');

  // Step through compression profiles from crisp to compact
  const profiles = hasImages
    ? [
        { maxWidth: 1600, quality: 0.82 },
        { maxWidth: 1300, quality: 0.7 },
        { maxWidth: 1100, quality: 0.56 },
        { maxWidth: 900, quality: 0.44 },
        { maxWidth: 720, quality: 0.34 },
      ]
    : [{ maxWidth: 1600, quality: 0.82 }];

  let finalBytes: Uint8Array | null = null;
  let finalPages = 0;

  for (const profile of profiles) {
    const result = await buildMergedPdf(items, profile.maxWidth, profile.quality);
    finalBytes = result.bytes;
    finalPages = result.pageCount;
    if (result.bytes.length <= targetBytes) break;
  }

  const outputBytes = finalBytes!.length;
  const meetsTarget = outputBytes <= targetBytes;
  const blob = new Blob([finalBytes! as BlobPart], { type: 'application/pdf' });

  let note = `Merged and optimized under ${targetLimitKB} KB limit.`;
  if (!meetsTarget && !hasImages) {
    note =
      'Metadata and streams were optimized locally, but existing PDFs with heavy embedded scans may need re-scanning or uploading as JPG images for smaller sizes.';
  } else if (!meetsTarget) {
    note = `Compressed as tightly as readable (${Math.round(outputBytes / 1024)} KB). Try removing extra pages or raising the target limit.`;
  }

  return {
    blob,
    url: URL.createObjectURL(blob),
    originalBytes,
    outputBytes,
    pageCount: finalPages,
    targetLimitKB,
    meetsTarget,
    note,
  };
}
