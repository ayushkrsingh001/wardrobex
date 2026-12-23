/**
 * Image delivery & pre-upload resizing helpers.
 */

/**
 * Adds Cloudinary delivery transforms (`f_auto,q_auto,w_<width>`) at render time only.
 * Never mutates stored Firestore URLs. Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeCloudinaryUrl(url, width = 800) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  // Avoid double-injecting if transform already exists
  if (/\/upload\/(f_auto|q_auto|w_\d+|c_)/.test(url)) return url;
  const safeWidth = Math.max(120, Math.min(1800, Math.round(width)));
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${safeWidth}/`);
}

/**
 * Downscales large camera photos client-side before upload (max longest side `maxDim`).
 * Uses `imageOrientation: 'from-image'` where supported so EXIF rotation stays upright.
 * Falls back cleanly to the original File if resizing fails or isn't worthwhile.
 */
export async function resizeImageForUpload(file, maxDim = 1600, quality = 0.84) {
  if (!(file instanceof File) || !file.type.startsWith('image/')) return file;
  // Skip tiny files and GIF/SVG
  if (file.size < 260 * 1024 || /image\/(gif|svg\+xml)/i.test(file.type)) return file;

  try {
    let bitmap;
    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch {
        bitmap = await createImageBitmap(file);
      }
    } else {
      return file;
    }

    const { width, height } = bitmap;
    const longest = Math.max(width, height);
    if (longest <= maxDim && file.size < 900 * 1024) {
      bitmap.close?.();
      return file;
    }

    const scale = longest > maxDim ? maxDim / longest : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close?.();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close?.();

    const outputType = 'image/webp';
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, outputType, quality)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'upload';
    return new File([blob], `${baseName}.webp`, { type: outputType });
  } catch {
    return file;
  }
}
