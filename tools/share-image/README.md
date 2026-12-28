# Sharing picture for link previews (1200 × 630)

Free for any site to use (MIT licence). From SocialPulse.com; it uses the face finder of [`../face-frame/`](../face-frame/) (OurMemorials.net).

Facebook, WhatsApp, X and other apps cut a page's sharing picture to a wide frame, which cuts the head off a tall portrait. This makes a 1200 × 630 picture that always shows the whole head:

1. Picture already has the frame's shape: it fills the frame.
2. A face is found and the whole head (hair or hat, chin, ears) fits a wide cut: the picture is cut around the person.
3. Otherwise (tall portrait, large face, no face found): the whole picture, smaller, centred on a plain neutral background. Nothing is cut.

No outside service, no paid call, no AI picture, no dependencies. It does not recognise who a person is.

## Files

Copy into your own project, in one folder (do not link to them here):

- `share-image.js` (this folder)
- `face-frame.js` and `facefinder.bin` from [`../face-frame/`](../face-frame/)
- `share-image.test.mjs` (optional): `node --test share-image.test.mjs`

## In the browser (staff page, at save or publish time)

```js
import { shareImageBlob, shareImageRecord, shareImageMeta } from "/tools/share-image.js";

const { blob, plan } = await shareImageBlob(pictureUrl, "/tools/facefinder.bin");
// upload `blob` (image/jpeg, 1200 × 630) to your own storage, then:
const record = shareImageRecord(original, uploadedUrl, plan); // keeps creator and licence
const tags = shareImageMeta(record);                          // og:image, twitter:image ...
```

The picture's host must allow reading (CORS); Wikimedia Commons does.

## On a server (automatic publishing, no browser)

The core works on raw RGBA pixels, so it runs anywhere JavaScript runs. Decode and encode with any JPEG library; `jpeg-js` is pure JavaScript and also runs on Cloudflare Workers:

```js
import jpeg from "jpeg-js";
import { makeShareImage } from "./share-image.js";

const picture = jpeg.decode(bytes, { useTArray: true });          // bytes: the original JPEG
const made = makeShareImage(picture.data, picture.width, picture.height, cascadeBytes); // facefinder.bin as Uint8Array
const out = jpeg.encode({ data: made.data, width: made.width, height: made.height }, 88).data;
```

Read a picture of about 1,000 to 1,600 pixels on its longer side, not the full original (for Wikimedia Commons ask for a `?width=1280` rendition): it is faster and keeps memory small. About 0.1 second per picture.

## Credit and licence

`shareImageRecord(original, shareUrl, plan)` returns the record to save beside the new picture. `original` is `{ url, creator, license, creator_url?, license_url?, source_url?, alt? }`.

- Creator, licence and their links are carried over unchanged, with `derived_from` (the original's address) and `changes` (what was done: cut, or placed on a background). Show the credit on the page exactly as for the original picture.
- A picture with no recorded creator or licence is refused: record them first.
- A licence that forbids changed versions (for example CC BY-ND) is refused: use the original picture as the sharing picture.

## Make once, reuse

Make the picture when the item is saved or published, store it in your own storage, save the record, and serve that address as `og:image` and `twitter:image`. Do not make it again on each page view. After changing the sharing picture of a page that was already shared, refresh it in Facebook's Sharing Debugger (https://developers.facebook.com/tools/debug/).

## Parts

- `planShareImage(width, height, face, options)`: the decision only (`mode` "fill" or "whole", source and target boxes). `options.noFace: "fill"` lets pictures without a face fill the frame (for pages not about a person).
- `findFaceInPicture(rgba, width, height, classify)`, `renderShareImage(...)`, `resample(...)`: the steps of `makeShareImage`.
- `options.background: [r, g, b]` changes the background colour (default 236, 234, 230).

## Tested

Version 1.0, 28 December 2026. Rule tests in `share-image.test.mjs`. Also run on real photographs through `jpeg-js` in Node, with the saved picture read back and the face found again inside the frame: five tall portraits from Wikimedia Commons, including the Michael Reagan portrait that was being cut (whole picture on the background), a wide picture with the person at the top edge (cut around the person, head whole), and a landscape without a face (whole picture). The browser helper `shareImageBlob` uses the same core but has not been run on a live site yet.

## Limits

- Finds faces looking roughly at the camera. Profiles and very small faces may be missed; the whole picture is then used.
- With several people it follows the clearest face; a wide group picture usually stays whole.
- JPEG in, JPEG out in the server example; other formats need their own decoder.
