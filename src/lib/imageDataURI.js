/**
 * Data-URI image utilities — replaces Base44's UploadPrivateFile/CreateFileSignedUrl.
 * Images never leave the browser except as payloads to our own server fns:
 *
 *   toDataURI(file)     — full-resolution original bytes (circuit solver path:
 *                          small printed values must stay legible to the vision model)
 *   toThumbnail(file, opts) — canvas-downscaled JPEG data URI (bench-log path:
 *                          localStorage quota is ~5MB per origin)
 */

const MAX_BYTES = 12 * 1024 * 1024; // hard reader ceiling; callers impose their own limits

export function toDataURI(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\//.test(file?.type ?? "")) {
      reject(new Error("that file is not an image"));
      return;
    }
    if (file.size > MAX_BYTES) {
      reject(new Error("that image is over 12 MB - crop it down"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("the image could not be read"));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/**
 * Downscale to fit `maxEdge` px on the long edge, JPEG at `quality`.
 * Upscaling never happens (min of maxEdge vs natural size). Animated files
 * collapse to their first frame; HEIC (no browser decoder) is rejected.
 */
export function toThumbnail(file, { maxEdge = 1280, quality = 0.85 } = {}) {
  return new Promise((resolve, reject) => {
    if (!/^image\//.test(file?.type ?? "")) {
      reject(new Error("that file is not an image"));
      return;
    }
    if (file.size > MAX_BYTES) {
      reject(new Error("that image is over 12 MB - crop it down"));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("that image could not be decoded (HEIC and exotic formats are not supported)"));
    };
    img.onload = () => {
      try {
        const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", quality));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(new Error("the thumbnail could not be drawn"));
      }
    };
    img.src = url;
  });
}
