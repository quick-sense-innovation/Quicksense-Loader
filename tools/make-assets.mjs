// Cuts the official logo PNGs into animatable layers -> src/assets.generated.js
// Run: npm run assets   (only needed when a logo file changes)
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';

const ORIGINAL = 'Logo/Original Logo/iconofqsi-removebg-preview.png';
const WINTER = 'Logo/Winter logo/Snowy Green House Plug Logo.png';
const PREVIEW = process.argv[2]; // optional folder for a visual check

const load = async (file, crop) => {
  let s = sharp(file).ensureAlpha();
  if (crop) s = s.extract(crop);
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
};
const blank = (im) => ({ d: Buffer.alloc(im.d.length), w: im.w, h: im.h });
const put = (dst, src, x, y, a = 1, sx = x, sy = y) => {
  const i = (y * dst.w + x) * 4, j = (sy * src.w + sx) * 4;
  dst.d[i] = src.d[j]; dst.d[i + 1] = src.d[j + 1]; dst.d[i + 2] = src.d[j + 2];
  dst.d[i + 3] = Math.round(src.d[j + 3] * a);
};
const smooth = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const webp = async (im, width, quality = 80) =>
  sharp(im.d, { raw: { width: im.w, height: im.h, channels: 4 } })
    .resize({ width, withoutEnlargement: true }).webp({ quality, alphaQuality: 90, effort: 6 }).toBuffer();
const uri = (b) => 'data:image/webp;base64,' + b.toString('base64');

/** Doorways: lime pixels stay on the house, dark green ones become plug pins behind it. */
function splitDoors(im, house, pins, doors, isBelow) {
  for (const [x0, x1, y0, y1] of doors) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (isBelow?.(x, y)) continue;
    const i = (y * im.w + x) * 4;
    const lime = smooth(im.d[i], 60, 125);
    house.d[i + 3] = Math.round(house.d[i + 3] * lime);
    // fill the pin right up to (and slightly under) the lime frame from its nearest clean pixel
    const cx = Math.round((x0 + x1) / 2), inX = Math.min(x1 - doors.pad, Math.max(x0 + doors.pad, x));
    const inY = Math.max(y0 + doors.pad, y);
    if (x >= x0 + doors.pad / 2 && x <= x1 - doors.pad / 2 && y >= y0 + doors.pad / 2) put(pins, im, x, y, 1, lime < .02 ? x : inX, lime < .02 ? y : inY);
  }
}

async function original() {
  const im = await load(ORIGINAL), seam = 217, collar = 392;
  const [house, pins, body, cord] = [0, 0, 0, 0].map(() => blank(im));
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    if (y < seam) put(house, im, x, y);
    else if (y < collar) put(body, im, x, y);
    if (y >= 372 && !(y < collar && (x < 176 || x > 215))) put(cord, im, x, y);
  }
  const doors = [[140, 173, 153, 216], [209, 243, 153, 216]]; doors.pad = 6;
  splitDoors(im, house, pins, doors);
  return { house, pins, body, cord };
}

async function winter() {
  const im = await load(WINTER);
  const at = (x, y) => im.d.subarray((y * im.w + x) * 4, (y * im.w + x) * 4 + 4);
  // drop stray specks left by the background remover
  const label = components(im, 40);
  for (let i = 0; i < label.of.length; i++) if (label.of[i] !== label.biggest) im.d[i * 4 + 3] = 0;

  const [house, pins, body, cord, hat] = [0, 0, 0, 0, 0].map(() => blank(im));
  const red = (p) => p[3] > 120 && p[0] > p[1] + 70 && p[0] > 120;
  // hat: everything above its lowest knitted pixel in each column
  const brim = new Array(im.w).fill(-1);
  for (let x = 130; x < 524; x++) for (let y = 0; y < 352; y++) if (red(at(x, y))) brim[x] = y;
  const raw = brim.slice(); // knit ribs leave gaps, so take the lowest neighbour
  for (let x = 140; x < 522; x++) brim[x] = Math.max(...raw.slice(x - 8, x + 9)) - 2;
  // scarf: first non-green pixel under the doors
  const cut = new Array(im.w).fill(0);
  const scarf = (p) => p[3] > 60 && (p[0] > p[1] + 30 || Math.min(p[0], p[1], p[2]) > 165);
  for (let x = 190; x <= 645; x++) { let y = 530; while (y < 660 && !scarf(at(x, y))) y++; cut[x] = y - 1; }

  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const p = at(x, y), knitEdge = y > brim[x] && y < brim[x] + 16 && brim[x] > 0 && Math.max(p[0], p[1], p[2]) < 170 && p[1] < p[0] + 25;
    if (y <= brim[x] + 1 || knitEdge) { put(hat, im, x, y); continue; }
    const wall = x >= 190 && x <= 645;
    if (wall ? y < cut[x] : y < 540) put(house, im, x, y);
    else if (y < 1024 && (x < 700 || y < 960)) put(body, im, x, y);
    if (y >= 985 && (x > 325 && x < 446 || x >= 700 || y >= 1024)) put(cord, im, x, y);
  }
  // continue the walls behind the scarf so nothing looks sliced while the house is in the air
  for (let x = 206; x <= 628; x++) for (let y = cut[x] - 4; y < 690; y++) put(house, im, x, y, 1, x, cut[x] - 5);
  const ext = { ...im, d: Buffer.from(im.d) };
  for (let x = 206; x <= 628; x++) for (let y = cut[x] - 4; y < 690; y++) put(ext, im, x, y, 1, x, cut[x] - 5);
  const doors = [[270, 366, 466, 689], [460, 554, 466, 689]]; doors.pad = 16;
  splitDoors(ext, house, pins, doors);
  // the current lights up the plastic only, never the scarf
  const glow = blank(im);
  for (let i = 0; i < body.d.length; i += 4) if (body.d[i + 3] && body.d[i + 1] > body.d[i] + 25 && body.d[i + 1] > 45) glow.d[i + 3] = body.d[i + 3];
  return { house, pins, body, cord, hat, glow };
}

function components(im, min) {
  const of = new Int32Array(im.w * im.h), boxes = []; let biggest = 0, best = 0;
  for (let s = 0; s < of.length; s++) {
    if (of[s] || im.d[s * 4 + 3] < min) continue;
    const id = boxes.length + 1, q = [s], b = { id, x0: im.w, x1: 0, y0: im.h, y1: 0, n: 0 }; of[s] = id;
    while (q.length) {
      const p = q.pop(), x = p % im.w, y = (p / im.w) | 0; b.n++;
      b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const n = ny * im.w + nx;
        if (nx >= 0 && ny >= 0 && nx < im.w && ny < im.h && !of[n] && im.d[n * 4 + 3] >= min) { of[n] = id; q.push(n); }
      }
    }
    boxes.push(b); if (b.n > best) { best = b.n; biggest = id; }
  }
  return { of, boxes, biggest };
}

const layers = async (set, width) => { const o = {}; for (const k in set) { const b = await webp(set[k], width); o[k] = uri(b); if (PREVIEW) preview.push(b); } return o; };
const preview = [];
const o = await layers(await original(), 499), w = await layers(await winter(), 640);

const out = { original: o, winter: w };
writeFileSync('src/assets.generated.js', '// Generated by tools/make-assets.mjs - do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
console.log('original KB', (JSON.stringify(out.original).length / 1024).toFixed(0), 'winter KB', (JSON.stringify(out.winter).length / 1024).toFixed(0));

if (PREVIEW) {
  mkdirSync(PREVIEW, { recursive: true });
  const cells = await Promise.all(preview.map((b) => sharp(b).resize(300, 300).flatten({ background: '#c33bd6' }).toBuffer()));
  await sharp({ create: { width: 1800, height: 610, channels: 3, background: '#fff' } }).composite([
    ...cells.map((input, i) => ({ input, left: (i < 4 ? i : i - 4) * 300, top: i < 4 ? 0 : 305 }
))]).png().toFile(PREVIEW + "/layers.png");
}
