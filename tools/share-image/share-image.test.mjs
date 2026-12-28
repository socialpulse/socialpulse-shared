// Run: node --test share-image.test.mjs   (no dependencies)
import test from "node:test";
import assert from "node:assert/strict";
import { planShareImage, headBox, renderShareImage, shareImageRecord, shareImageMeta, forbidsChanges, NEUTRAL_BACKGROUND } from "./share-image.js";

const headInside = (plan, face, w, h) => {
  const head = headBox(face, w, h);
  const s = plan.source;
  return head.left >= s.x - 0.01 && head.right <= s.x + s.width + 0.01 && head.top >= s.y - 0.01 && head.bottom <= s.y + s.height + 0.01;
};

test("tall portrait with a large face: whole picture on the background, never cut", () => {
  const plan = planShareImage(800, 1000, { x: 250, y: 120, width: 300, height: 300 });
  assert.equal(plan.mode, "whole");
  assert.deepEqual(plan.target, { x: 348, y: 0, width: 504, height: 630 });
});

test("face at the very top of a wide picture: cut view keeps the whole head", () => {
  const face = { x: 900, y: 60, width: 200, height: 200 };
  const plan = planShareImage(2000, 1500, face);
  assert.equal(plan.mode, "fill");
  assert.ok(headInside(plan, face, 2000, 1500));
  assert.ok(Math.abs(plan.source.width / plan.source.height - 1200 / 630) < 0.001);
});

test("every face position in a 4:3 picture: head inside the cut, or whole picture", () => {
  for (let x = 0; x <= 1300; x += 100) for (let y = 0; y <= 900; y += 100) for (const size of [120, 300, 600]) {
    const face = { x, y, width: size, height: size };
    const plan = planShareImage(1600, 1200, face);
    assert.ok(plan.mode === "whole" || headInside(plan, face, 1600, 1200), `${x},${y},${size}`);
  }
});

test("no face: whole picture; frame-shaped picture: fills", () => {
  assert.equal(planShareImage(1000, 1500, null).mode, "whole");
  assert.equal(planShareImage(2400, 1260, null).mode, "fill");
});

test("painting: 1200 x 630, plain background beside a tall picture", () => {
  const w = 40, h = 80, red = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < red.length; i += 4) { red[i] = 200; red[i + 3] = 255; }
  const out = renderShareImage(red, w, h, planShareImage(w, h, null));
  assert.equal(out.data.length, 1200 * 630 * 4);
  assert.deepEqual([...out.data.slice(0, 3)], NEUTRAL_BACKGROUND);
  const mid = (315 * 1200 + 600) * 4;
  assert.deepEqual([...out.data.slice(mid, mid + 4)], [200, 0, 0, 255]);
});

test("credit and licence are carried over; missing or no-changes licences are refused", () => {
  const original = { url: "https://example.org/a.jpg", creator: "Jane Doe", license: "CC BY-SA 4.0", license_url: "https://creativecommons.org/licenses/by-sa/4.0/", alt: "John Smith" };
  const record = shareImageRecord(original, "https://site.example/share/a.jpg", { mode: "whole" });
  assert.equal(record.creator, "Jane Doe");
  assert.equal(record.license, "CC BY-SA 4.0");
  assert.equal(record.derived_from, original.url);
  assert.equal(record.credit, "Jane Doe, CC BY-SA 4.0");
  assert.throws(() => shareImageRecord({ ...original, creator: "" }, "x"));
  assert.throws(() => shareImageRecord({ ...original, license: undefined }, "x"));
  assert.throws(() => shareImageRecord({ ...original, license: "CC BY-ND 4.0" }, "x"));
  assert.equal(forbidsChanges("CC BY 4.0"), false);
  const tags = shareImageMeta(record);
  assert.equal(tags.find((t) => t.property === "og:image:width").content, "1200");
  assert.equal(tags.find((t) => t.name === "twitter:image").content, record.url);
});
