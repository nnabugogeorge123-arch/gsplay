import type { CertificationAttachment } from '@/types';

const IMAGE_MAX_EDGE = 1600;
const JPEG_QUALITY = 0.86;
/** localStorage tops out around 5 MB, so raw uploads are capped well below that. */
const RAW_LIMIT_BYTES = 8 * 1024 * 1024;
const PDF_LIMIT_BYTES = 2 * 1024 * 1024;

export const ACCEPTED_CERT_TYPES = 'image/png,image/jpeg,image/webp,image/gif,application/pdf';

export class UploadRejectedError extends Error {}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new UploadRejectedError('That file could not be read.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new UploadRejectedError('That image format is not supported.'));
    image.src = dataUrl;
  });
}

/** Downscales certificate scans before storage so a phone photo still fits locally. */
async function compressImage(file: File): Promise<string> {
  const raw = await readAsDataUrl(file);
  const image = await loadImage(raw);
  const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
  if (scale === 1 && raw.length < 400_000) return raw;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return raw;
  ctx.fillStyle = '#090E23';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const encoded = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  return encoded.length < raw.length ? encoded : raw;
}

export async function fileToAttachment(file: File): Promise<CertificationAttachment> {
  if (file.size > RAW_LIMIT_BYTES) {
    throw new UploadRejectedError('File is larger than 8 MB. Export a smaller scan or paste a link.');
  }

  if (file.type === 'application/pdf') {
    if (file.size > PDF_LIMIT_BYTES) {
      throw new UploadRejectedError(
        'PDFs over 2 MB do not fit browser storage. Host the PDF and paste a link instead.',
      );
    }
    return {
      name: file.name,
      type: file.type,
      sizeBytes: file.size,
      dataUrl: await readAsDataUrl(file),
    };
  }

  if (!file.type.startsWith('image/')) {
    throw new UploadRejectedError('Upload a PNG, JPG, WEBP, GIF or PDF certificate.');
  }

  const dataUrl = await compressImage(file);
  return {
    name: file.name.replace(/\.[^.]+$/, '') + '.jpg',
    type: dataUrl.startsWith('data:image/jpeg') ? 'image/jpeg' : file.type,
    sizeBytes: Math.round((dataUrl.length / 4) * 3),
    dataUrl,
  };
}
