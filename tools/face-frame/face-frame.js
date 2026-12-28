/* Face-aware picture framing, from OurMemorials.net. MIT licence; includes a port of pico.js by Nenad Markus (MIT). Guide: https://ourmemorials.net/tools/face-frame.md */
// src/lib/face-frame.ts
var WHOLE_PICTURE = { fit: "contain", position: "50% 50%" };
var HEAD = { above: 0.6, below: 0.3, beside: 0.3 };
var MIN_SCORE = 5;
var DETECT_SIZE = 320;
var clamp = (value, low, high) => Math.min(Math.max(value, low), high);
function frameFace(imageWidth, imageHeight, frameWidth, frameHeight, face) {
  if (!(imageWidth > 0 && imageHeight > 0 && frameWidth > 0 && frameHeight > 0))
    return WHOLE_PICTURE;
  const scale = Math.max(frameWidth / imageWidth, frameHeight / imageHeight);
  const viewWidth = frameWidth / scale;
  const viewHeight = frameHeight / scale;
  if (viewWidth >= imageWidth * 0.98 && viewHeight >= imageHeight * 0.98)
    return { fit: "cover", position: "50% 50%" };
  if (!face)
    return WHOLE_PICTURE;
  const left = clamp(face.x - face.width * HEAD.beside, 0, imageWidth);
  const right = clamp(face.x + face.width * (1 + HEAD.beside), 0, imageWidth);
  const top = clamp(face.y - face.height * HEAD.above, 0, imageHeight);
  const bottom = clamp(face.y + face.height * (1 + HEAD.below), 0, imageHeight);
  if (right - left > viewWidth || bottom - top > viewHeight)
    return WHOLE_PICTURE;
  let offsetX = (left + right) / 2 - viewWidth / 2;
  let offsetY = face.y + face.height / 2 - viewHeight * 0.42;
  offsetX = clamp(clamp(offsetX, right - viewWidth, left), 0, imageWidth - viewWidth);
  offsetY = clamp(clamp(offsetY, bottom - viewHeight, top), 0, imageHeight - viewHeight);
  const percent = (offset, spare) => spare > 0.5 ? Math.round(offset / spare * 1000) / 10 : 50;
  return { fit: "cover", position: `${percent(offsetX, imageWidth - viewWidth)}% ${percent(offsetY, imageHeight - viewHeight)}%` };
}
function unpackCascade(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 8;
  const depth = view.getInt32(at, true);
  const trees = view.getInt32(at + 4, true);
  at += 8;
  const leaves = 1 << depth;
  const codes = new Int8Array(trees * 4 * leaves);
  const predictions = new Float32Array(trees * leaves);
  const thresholds = new Float32Array(trees);
  for (let tree = 0;tree < trees; tree++) {
    codes.set(new Int8Array(bytes.buffer, bytes.byteOffset + at, 4 * leaves - 4), tree * 4 * leaves + 4);
    at += 4 * leaves - 4;
    for (let leaf = 0;leaf < leaves; leaf++, at += 4)
      predictions[tree * leaves + leaf] = view.getFloat32(at, true);
    thresholds[tree] = view.getFloat32(at, true);
    at += 4;
  }
  return (row, column, size, pixels, stride) => {
    const r = 256 * row;
    const c = 256 * column;
    let root = 0;
    let score = 0;
    for (let tree = 0;tree < trees; tree++) {
      let index = 1;
      for (let level = 0;level < depth; level++) {
        const code = root + 4 * index;
        const first = pixels[(r + codes[code] * size >> 8) * stride + (c + codes[code + 1] * size >> 8)];
        const second = pixels[(r + codes[code + 2] * size >> 8) * stride + (c + codes[code + 3] * size >> 8)];
        index = 2 * index + (first <= second ? 1 : 0);
      }
      score += predictions[leaves * tree + index - leaves];
      if (score <= thresholds[tree])
        return -1;
      root += 4 * leaves;
    }
    return score - thresholds[trees - 1];
  };
}
function findFace(rgba, width, height, classify) {
  const gray = new Uint8Array(width * height);
  for (let i = 0;i < gray.length; i++)
    gray[i] = (2 * rgba[4 * i] + 7 * rgba[4 * i + 1] + rgba[4 * i + 2]) / 10;
  const smaller = Math.min(width, height);
  const found = [];
  for (let size = Math.max(24, smaller * 0.12);size <= smaller; size *= 1.1) {
    const step = Math.max(0.1 * size, 1) >> 0;
    const offset = size / 2 + 1 >> 0;
    for (let row = offset;row <= height - offset; row += step)
      for (let column = offset;column <= width - offset; column += step) {
        const score = classify(row, column, size, gray, width);
        if (score > 0)
          found.push([row, column, size, score]);
      }
  }
  found.sort((a, b) => b[3] - a[3]);
  const overlap = (a, b) => {
    const rows = Math.max(0, Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2));
    const columns = Math.max(0, Math.min(a[1] + a[2] / 2, b[1] + b[2] / 2) - Math.max(a[1] - a[2] / 2, b[1] - b[2] / 2));
    return rows * columns / (a[2] * a[2] + b[2] * b[2] - rows * columns);
  };
  const used = new Uint8Array(found.length);
  let best = null;
  for (let i = 0;i < found.length; i++) {
    if (used[i])
      continue;
    let row = 0, column = 0, size = 0, score = 0, count = 0;
    for (let j = i;j < found.length; j++) {
      if (used[j] || overlap(found[i], found[j]) <= 0.2)
        continue;
      used[j] = 1;
      row += found[j][0];
      column += found[j][1];
      size += found[j][2];
      score += found[j][3];
      count++;
    }
    if (!best || score > best[3])
      best = [row / count, column / count, size / count, score];
  }
  if (!best || best[3] < MIN_SCORE)
    return null;
  return { x: best[1] - best[2] / 2, y: best[0] - best[2] / 2, width: best[2], height: best[2] };
}
var cascades = new Map;
function loadCascade(url) {
  let cascade = cascades.get(url);
  if (!cascade) {
    cascade = fetch(url).then(async (response) => response.ok ? unpackCascade(new Uint8Array(await response.arrayBuffer())) : null).catch(() => null);
    cascades.set(url, cascade);
  }
  return cascade;
}
function readPixels(image) {
  const scale = Math.min(1, DETECT_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context)
    return null;
  try {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return context.getImageData(0, 0, canvas.width, canvas.height);
  } catch {
    return null;
  }
}
var loadReadable = (url) => new Promise((resolve) => {
  const image = new Image;
  image.crossOrigin = "anonymous";
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = url;
});
var faces = new Map;
function detectFace(image, cascadeUrl) {
  const key = image.currentSrc || image.src;
  let face = faces.get(key);
  if (!face) {
    face = (async () => {
      const classify = await loadCascade(cascadeUrl);
      if (!classify || !image.naturalWidth)
        return null;
      let source = image;
      let data = readPixels(image);
      if (!data) {
        const readable = await loadReadable(key);
        if (!readable)
          return null;
        source = readable;
        data = readPixels(readable);
      }
      if (!data)
        return null;
      const found = findFace(data.data, data.width, data.height, classify);
      const scale = source.naturalWidth / data.width;
      return found ? { x: found.x * scale, y: found.y * scale, width: found.width * scale, height: found.height * scale } : null;
    })().catch(() => null);
    faces.set(key, face);
  }
  return face;
}
async function applyFaceFraming(image, cascadeUrl) {
  image.style.objectFit = "contain";
  if (!image.complete || !image.naturalWidth)
    await new Promise((resolve) => image.addEventListener("load", resolve, { once: true }));
  const face = await detectFace(image, cascadeUrl);
  const framing = frameFace(image.naturalWidth, image.naturalHeight, image.clientWidth, image.clientHeight, face);
  image.style.objectFit = framing.fit;
  image.style.objectPosition = framing.position;
  return framing;
}
export {
  WHOLE_PICTURE,
  applyFaceFraming,
  detectFace,
  findFace,
  frameFace,
  loadCascade,
  unpackCascade
};
