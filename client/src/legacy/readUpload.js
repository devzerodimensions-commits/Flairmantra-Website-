// Uploads a file picked in the admin to the server (stored under /uploads) and returns its link.
// Photos are first resized and re-saved as WebP, so a 3 MB phone screenshot becomes a few hundred KB.
// Videos go up as they are; uploadVideo also takes a cover picture from the video itself.
import {uploadFile, showStatus} from './adminSync';

const PHOTO = /^image\/(png|jpe?g|webp|avif|bmp)$/i;
const MAX_SIDE = 2000;
const QUALITY = 0.85;

const toBlob = (canvas, type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));

const loadImage = file => new Promise(resolve => {
  const src = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => { URL.revokeObjectURL(src); resolve(img); };
  img.onerror = () => { URL.revokeObjectURL(src); resolve(null); };
  img.src = src;
});

async function shrink(file) {
  const img = await loadImage(file);
  if (!img) return null;
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const webp = await toBlob(canvas, 'image/webp', QUALITY);
  if (webp?.type === 'image/webp') return webp;
  // Browsers that can't write WebP: JPEG would lose a logo's transparent background, so PNGs stay as they are.
  return /png/i.test(file.type) ? null : toBlob(canvas, 'image/jpeg', QUALITY);
}

// A frame about one second in, as the video's cover picture. Null if this browser can't read the video.
export function videoCover(file) {
  return new Promise(resolve => {
    const src = URL.createObjectURL(file);
    const video = document.createElement('video');
    let done = false;
    const finish = blob => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      URL.revokeObjectURL(src);
      resolve(blob);
    };
    const timer = setTimeout(() => finish(null), 15000);
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.onloadedmetadata = () => { video.currentTime = Math.min(1, (video.duration || 2) / 2); };
    video.onseeked = async () => {
      const scale = Math.min(1, 1280 / Math.max(video.videoWidth || 1, video.videoHeight || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      finish((await toBlob(canvas, 'image/webp', 0.8)) || (await toBlob(canvas, 'image/jpeg', 0.8)));
    };
    video.onerror = () => finish(null);
    video.src = src;
  });
}

// Returns the uploaded file's /uploads link. If the upload fails the admin is told why and the promise never
// settles, so callers simply leave the field as it was.
export async function readUpload(file, doneText) {
  try {
    const small = PHOTO.test(file.type) ? await shrink(file).catch(() => null) : null;
    const blob = small && small.size < file.size ? small : file;
    return await uploadFile(blob, file.type.startsWith('video/') ? 'video' : 'photo', doneText);
  } catch (e) {
    alert(e.message);
    return new Promise(() => {});
  }
}

// Uploads a video and a cover picture taken from it: {video, poster}. poster is '' if no frame could be read
// (for example an iPhone .mov this browser can't play — such videos won't play for many shoppers either).
export async function uploadVideo(file, doneText = 'Upload finished') {
  const cover = await videoCover(file);
  const video = await readUpload(file, cover ? 'Video uploaded — adding its cover picture…' : doneText);
  const poster = cover ? await uploadFile(cover, 'cover picture', doneText).catch(() => '') : '';
  if (cover && !poster) showStatus(doneText);
  return {video, poster};
}
