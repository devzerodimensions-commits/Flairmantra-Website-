// Reads a file picked in the admin as a data URL. Photos are first resized and re-saved as WebP, so a 3 MB
// phone screenshot becomes a few hundred KB; the server then stores the result as a file under /uploads.
// Videos, GIFs (animation) and SVGs are passed through unchanged.
const PHOTO = /^image\/(png|jpe?g|webp|avif|bmp)$/i;
const MAX_SIDE = 2000;
const QUALITY = 0.85;

const asDataUrl = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

const shrink = file => new Promise(resolve => {
  const src = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(src);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const webp = canvas.toDataURL('image/webp', QUALITY);
    // Browsers that can't write WebP fall back to PNG; JPEG would lose a logo's transparent background.
    resolve(webp.startsWith('data:image/webp') ? webp : /png/i.test(file.type) ? null : canvas.toDataURL('image/jpeg', QUALITY));
  };
  img.onerror = () => { URL.revokeObjectURL(src); resolve(null); };
  img.src = src;
});

export async function readUpload(file) {
  const original = await asDataUrl(file);
  if (!PHOTO.test(file.type)) return original;
  const small = await shrink(file).catch(() => null);
  return small && small.length < original.length ? small : original;
}
