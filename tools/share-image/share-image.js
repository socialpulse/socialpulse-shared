/* Sharing picture for link previews (Facebook, WhatsApp, X): 1200 x 630 with the whole head kept.
   From SocialPulse.com, built on face-frame.js from OurMemorials.net. MIT licence. No dependencies, no outside service.
   Keep this file next to face-frame.js and facefinder.bin. Guide: README.md in the same folder. */
import { findFace, unpackCascade } from "./face-frame.js";

export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;
export const NEUTRAL_BACKGROUND = [236, 234, 230];
// Room kept around the detected face so hair or a hat, chin and ears stay inside the picture.
const HEAD = { above: 0.75, below: 0.4, beside: 0.45 };
const DETECT_SIZE = 320;
const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

/** The head box (face plus room for hair, chin and ears) in picture pixels. */
export function headBox(face, imageWidth, imageHeight) {
  return {
    left: clamp(face.x - face.width * HEAD.beside, 0, imageWidth),
    right: clamp(face.x + face.width * (1 + HEAD.beside), 0, imageWidth),
    top: clamp(face.y - face.height * HEAD.above, 0, imageHeight),
    bottom: clamp(face.y + face.height * (1 + HEAD.below), 0, imageHeight),
  };
}

/**
 * Decide how a picture goes into the sharing frame. No pixels are touched.
 * face is { x, y, width, height } in picture pixels, or null.
 * Returns { mode, source: {x,y,width,height}, target: {x,y,width,height} }:
 *  - "fill": the source part of the picture fills the whole frame (the head is inside it);
 *  - "whole": the whole picture, smaller, centred on the plain background.
 */
export function planShareImage(imageWidth, imageHeight, face, options = {}) {
  const width = options.width ?? SHARE_WIDTH;
  const height = options.height ?? SHARE_HEIGHT;
  if (!(imageWidth > 0 && imageHeight > 0)) throw new Error("share-image: the picture has no size");
  const whole = () => {
    const scale = Math.min(width / imageWidth, height / imageHeight);
    const w = Math.max(1, Math.round(imageWidth * scale));
    const h = Math.max(1, Math.round(imageHeight * scale));
    return { mode: "whole", source: { x: 0, y: 0, width: imageWidth, height: imageHeight }, target: { x: Math.round((width - w) / 2), y: Math.round((height - h) / 2), width: w, height: h } };
  };
  const fill = (x, y, w, h) => ({ mode: "fill", source: { x, y, width: w, height: h }, target: { x: 0, y: 0, width, height } });
  const scale = Math.max(width / imageWidth, height / imageHeight);
  const viewWidth = width / scale;
  const viewHeight = height / scale;
  // Already the frame's shape (within 2%): fill, nothing of note is cut.
  if (viewWidth >= imageWidth * 0.98 && viewHeight >= imageHeight * 0.98)
    return fill((imageWidth - viewWidth) / 2, (imageHeight - viewHeight) / 2, viewWidth, viewHeight);
  if (!face) return options.noFace === "fill" ? fill((imageWidth - viewWidth) / 2, (imageHeight - viewHeight) / 2, viewWidth, viewHeight) : whole();
  const head = headBox(face, imageWidth, imageHeight);
  // Never cut through a head: when it does not fit the cut view, show the whole picture.
  if (head.right - head.left > viewWidth || head.bottom - head.top > viewHeight) return whole();
  let x = (head.left + head.right) / 2 - viewWidth / 2;
  let y = face.y + face.height / 2 - viewHeight * 0.42;
  x = clamp(clamp(x, head.right - viewWidth, head.left), 0, imageWidth - viewWidth);
  y = clamp(clamp(y, head.bottom - viewHeight, head.top), 0, imageHeight - viewHeight);
  return fill(x, y, viewWidth, viewHeight);
}

/** Resize a part of an RGBA picture into a new RGBA buffer (area average when shrinking, bilinear when enlarging). */
export function resample(rgba, imageWidth, imageHeight, source, outWidth, outHeight) {
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  const stepX = source.width / outWidth;
  const stepY = source.height / outHeight;
  for (let oy = 0; oy < outHeight; oy++) {
    const y0 = source.y + oy * stepY;
    const y1 = y0 + stepY;
    for (let ox = 0; ox < outWidth; ox++) {
      const x0 = source.x + ox * stepX;
      const x1 = x0 + stepX;
      let r = 0, g = 0, b = 0, a = 0, weight = 0;
      if (stepX > 1 || stepY > 1) {
        for (let sy = Math.floor(y0); sy < y1; sy++) {
          if (sy < 0 || sy >= imageHeight) continue;
          const wy = Math.min(sy + 1, y1) - Math.max(sy, y0);
          for (let sx = Math.floor(x0); sx < x1; sx++) {
            if (sx < 0 || sx >= imageWidth) continue;
            const w = wy * (Math.min(sx + 1, x1) - Math.max(sx, x0));
            const at = (sy * imageWidth + sx) * 4;
            r += rgba[at] * w; g += rgba[at + 1] * w; b += rgba[at + 2] * w; a += rgba[at + 3] * w; weight += w;
          }
        }
      } else {
        const cx = clamp((x0 + x1) / 2 - 0.5, 0, imageWidth - 1);
        const cy = clamp((y0 + y1) / 2 - 0.5, 0, imageHeight - 1);
        const xa = Math.floor(cx), ya = Math.floor(cy);
        const xb = Math.min(xa + 1, imageWidth - 1), yb = Math.min(ya + 1, imageHeight - 1);
        const fx = cx - xa, fy = cy - ya;
        for (const [sx, sy, w] of [[xa, ya, (1 - fx) * (1 - fy)], [xb, ya, fx * (1 - fy)], [xa, yb, (1 - fx) * fy], [xb, yb, fx * fy]]) {
          const at = (sy * imageWidth + sx) * 4;
          r += rgba[at] * w; g += rgba[at + 1] * w; b += rgba[at + 2] * w; a += rgba[at + 3] * w; weight += w;
        }
      }
      const at = (oy * outWidth + ox) * 4;
      if (weight > 0) { out[at] = r / weight; out[at + 1] = g / weight; out[at + 2] = b / weight; out[at + 3] = a / weight; }
    }
  }
  return out;
}

/** Find the largest clear face in an RGBA picture; the box is in the picture's own pixels, or null. */
export function findFaceInPicture(rgba, imageWidth, imageHeight, classify) {
  const scale = Math.min(1, DETECT_SIZE / Math.max(imageWidth, imageHeight));
  const w = Math.max(1, Math.round(imageWidth * scale));
  const h = Math.max(1, Math.round(imageHeight * scale));
  const small = scale < 1 ? resample(rgba, imageWidth, imageHeight, { x: 0, y: 0, width: imageWidth, height: imageHeight }, w, h) : rgba;
  const found = findFace(small, w, h, classify);
  if (!found) return null;
  const back = imageWidth / w;
  return { x: found.x * back, y: found.y * back, width: found.width * back, height: found.height * back };
}

/** Paint the planned picture. Returns { data (RGBA), width, height }. Transparent parts take the background colour. */
export function renderShareImage(rgba, imageWidth, imageHeight, plan, options = {}) {
  const width = options.width ?? SHARE_WIDTH;
  const height = options.height ?? SHARE_HEIGHT;
  const [br, bg, bb] = options.background ?? NEUTRAL_BACKGROUND;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = br; data[i + 1] = bg; data[i + 2] = bb; data[i + 3] = 255; }
  const t = plan.target;
  const part = resample(rgba, imageWidth, imageHeight, plan.source, t.width, t.height);
  for (let y = 0; y < t.height; y++)
    for (let x = 0; x < t.width; x++) {
      const from = (y * t.width + x) * 4;
      const to = ((y + t.y) * width + x + t.x) * 4;
      const alpha = part[from + 3] / 255;
      data[to] = part[from] * alpha + br * (1 - alpha);
      data[to + 1] = part[from + 1] * alpha + bg * (1 - alpha);
      data[to + 2] = part[from + 2] * alpha + bb * (1 - alpha);
    }
  return { data, width, height };
}

/**
 * Whole job on raw pixels (server or browser): find the face, plan, paint.
 * cascade is the bytes of facefinder.bin (Uint8Array) or an already unpacked classifier.
 * Returns { data, width, height, plan, face }.
 */
export function makeShareImage(rgba, imageWidth, imageHeight, cascade, options = {}) {
  const classify = typeof cascade === "function" ? cascade : unpackCascade(cascade);
  const face = options.face === undefined ? findFaceInPicture(rgba, imageWidth, imageHeight, classify) : options.face;
  const plan = planShareImage(imageWidth, imageHeight, face, options);
  return { ...renderShareImage(rgba, imageWidth, imageHeight, plan, options), plan, face };
}

/**
 * Browser: make the sharing picture from an address, file or blob. Returns { blob (JPEG), plan, face }.
 * The picture's host must allow reading (CORS); Wikimedia Commons does.
 */
export async function shareImageBlob(source, cascadeUrl, options = {}) {
  const blob = typeof source === "string" ? await (await fetch(source, { mode: "cors" })).blob() : source;
  const bitmap = await createImageBitmap(blob);
  const limit = options.readSize ?? 1600;
  const shrink = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * shrink));
  const h = Math.max(1, Math.round(bitmap.height * shrink));
  const read = document.createElement("canvas");
  read.width = w; read.height = h;
  const context = read.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0, w, h);
  const pixels = context.getImageData(0, 0, w, h);
  const cascade = new Uint8Array(await (await fetch(cascadeUrl)).arrayBuffer());
  const made = makeShareImage(pixels.data, w, h, cascade, options);
  const out = document.createElement("canvas");
  out.width = made.width; out.height = made.height;
  out.getContext("2d").putImageData(new ImageData(made.data, made.width, made.height), 0, 0);
  const jpeg = await new Promise((resolve) => out.toBlob(resolve, "image/jpeg", options.quality ?? 0.88));
  return { blob: jpeg, plan: made.plan, face: made.face };
}

const NO_CHANGES = /(^|[\s-])ND([\s-]|$)|no[\s-]?deriv/i;
/** True when the licence forbids changed versions (for example CC BY-ND): such a picture is shared unchanged or not at all. */
export const forbidsChanges = (license) => NO_CHANGES.test(String(license ?? ""));

/**
 * The record to save beside a sharing picture. The original's creator, licence and source are carried over unchanged;
 * a picture without a creator or licence, or with a licence that forbids changed versions, is refused.
 * original: { url, creator, license, creator_url?, license_url?, source_url?, alt? }
 */
export function shareImageRecord(original, shareUrl, plan) {
  const need = (key) => { const v = String(original?.[key] ?? "").trim(); if (!v) throw new Error(`share-image: the original picture has no ${key}; record it before making a sharing picture`); return v; };
  const creator = need("creator");
  const license = need("license");
  const url = need("url");
  if (forbidsChanges(license)) throw new Error(`share-image: "${license}" forbids changed versions; use the original picture as the sharing picture`);
  const changes = plan?.mode === "fill" ? "Cut to 1200 x 630 around the person; nothing else changed." : "Whole picture placed on a plain background, 1200 x 630; nothing else changed.";
  const record = { url: shareUrl, width: SHARE_WIDTH, height: SHARE_HEIGHT, derived_from: url, creator, license, changes, credit: `${creator}, ${license}` };
  for (const key of ["creator_url", "license_url", "source_url", "alt"]) if (original[key]) record[key] = original[key];
  return record;
}

/** The link-preview tags for a page: [{ property | name, content }]. */
export function shareImageMeta(record) {
  const tags = [
    { property: "og:image", content: record.url },
    { property: "og:image:width", content: String(record.width) },
    { property: "og:image:height", content: String(record.height) },
    { property: "og:image:type", content: "image/jpeg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: record.url },
  ];
  if (record.alt) tags.push({ property: "og:image:alt", content: record.alt }, { name: "twitter:image:alt", content: record.alt });
  return tags;
}
