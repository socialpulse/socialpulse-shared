# Face-aware picture framing

Free for any site to use (MIT licence). From OurMemorials.net.

It finds the face in a person's picture and positions the picture inside a fixed frame so the whole face and head show. When the head cannot fit a cropped view, or no face is found, the whole picture is shown smaller instead. Nothing is uploaded: it runs in the visitor's browser.

## Files

Copy both files to your own site (do not link to them here):

- https://ourmemorials.net/tools/face-frame.js — the code (about 8 KB, no dependencies)
- https://ourmemorials.net/tools/facefinder.bin — the face-finder data it needs (about 240 KB, loaded once)

## Simplest use

Give the image a fixed box, then call `applyFaceFraming`:

```html
<img id="portrait" src="person.jpg" alt="Jane Doe" style="width:160px; aspect-ratio:4/5">
<script type="module">
  import { applyFaceFraming } from "/tools/face-frame.js";
  applyFaceFraming(document.getElementById("portrait"), "/tools/facefinder.bin");
</script>
```

## Parts you can use on their own

- `frameFace(imageWidth, imageHeight, frameWidth, frameHeight, face)` returns `{ fit, position }` for CSS `object-fit` and `object-position`. `face` is `{ x, y, width, height }` in picture pixels, or `null`. It has no browser dependency, so it also runs on a server.
- `detectFace(imageElement, cascadeUrl)` returns the face box in the picture's natural pixels, or `null`.
- `findFace(rgbaPixels, width, height, classifier)` and `unpackCascade(bytes)` work on raw pixels, for server-side use.

## Rules it follows

1. Picture has the frame's shape: it fills the frame; nothing is cut.
2. A face is found and the whole head (with room for hair or a hat, chin and ears) fits: the picture fills the frame, moved so the head is inside it.
3. Otherwise: the whole picture, smaller, inside the frame.

## Limits

- It finds faces looking roughly at the camera. Profiles, heavy shadows and very small faces may be missed; the whole picture is then shown.
- The picture's host must allow other sites to read it (CORS). Wikimedia Commons does. If it does not, the whole picture is shown.
- It only positions pictures. It does not recognise who a person is and stores nothing.

The detector is a port of pico.js by Nenad Markuš (MIT licence).
