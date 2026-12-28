// Cuts the official logo PNGs into animatable layers -> src/assets.generated.js
// Run: npm run assets   (only needed when a logo file changes)
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';

const ORIGINAL = 'Logo/Original Logo/iconofqsi-removebg-preview.png';
const WINTER = 'Logo/Winter logo/Snowy Green House Plug Logo.png';
const NEWYEAR = 'Logo/New Year logo/Festive 2027 House Plug Icon.png';
const SUMMER = 'Logo/Summer logo/Quick_Sense_Summer_Icon_Minimal.png';
const MONSOON = 'Logo/Monsoon/Green Umbrella Energy House Icon.png';
const REPUBLIC = 'Logo/Republic day/Quick_Sense_Republic_Day_Icon_Transparent.png';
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

async function newyear() {
  const im = await load(NEWYEAR), W = im.w, at = (x, y) => (y * W + x) * 4;
  const parts = components(im, 40), of = (x, y) => parts.of[y * W + x];
  // faint specks left by the background remover
  const touches = (i) => [-1, 1, -W, W].some((s) => parts.of[i + s] > 0);
  for (let i = 0; i < parts.of.length; i++) if (parts.of[i] ? parts.boxes[parts.of[i] - 1].n < 120 : !touches(i)) im.d[i * 4 + 3] = 0;
  const [house, pins, body, bow, cord, hat, fire, stars, glow] = Array.from({ length: 9 }, () => blank(im));
  const warm = (i) => im.d[i + 3] > 20 && im.d[i] > im.d[i + 1] + 6 && im.d[i] > 70; // gold, red and their brown edges
  const STAR = [[384, 200, 454, 274], [288, 560, 356, 632], [830, 724, 882, 778]];

  // plug outline: straight sides, then the rounded bottom
  const inPlug = (x, y, m = 0) => { const c = 578, hw = 219 + m, top = 830; return y >= 700 && (y <= top ? Math.abs(x - c) <= hw : ((x - c) / hw) ** 2 + ((y - top) / (200 + m)) ** 2 <= 1); };
  const ribbon = new Uint8Array(W * im.h), brim = new Int16Array(W);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < W; x++) {
    const i = at(x, y); if (!im.d[i + 3]) continue;
    const main = of(x, y) === parts.biggest, near = !of(x, y);
    if (STAR.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d) && !main) { put(stars, im, x, y); continue; }
    // soft edges belong to the firework they touch
    if (!main && (!near || (x > 775 && y > 500 && y < 750 && !inPlug(x, y, 6)) || (x < 300 && y < 520))) { put(fire, im, x, y); continue; }
    if (x < 440 && y > 250 && y < 505 && warm(i)) { put(fire, im, x, y); continue; }
    if (y < 460 && x > 465 && (warm(i) || y < 275 || x > 858)) { put(hat, im, x, y); brim[x] = y; continue; }
    if (y > 676 && y < 1015 && !(y > 955 && x > 700) && (y > 706 || x < 385) && (warm(i) || (y > 700 && !inPlug(x, y, 4) && (x < 420 || x > 790)))) { ribbon[y * W + x] = 1; continue; }
    if (x < 500 && y < 480 && y < 296 + (500 - x) * .905) { put(fire, im, x, y); continue; } // soft edges of the sparks
    if (y >= 676 && y < 1015 && x < 352) { ribbon[y * W + x] = 1; continue; }
    const wire = y >= 1076 || (y >= 1034 && x > 640) || (y >= 960 && x >= 745);
    if (y < 697) put(house, im, x, y); else if (!wire) put(body, im, x, y);
    if (wire || (y >= 1050 && x > 536 && x < 604)) put(cord, im, x, y);
  }
  // the bow takes a soft rim of its own shadow with it; the plug underneath is healed
  const R = 14, rim = new Uint8Array(ribbon.length); // R + 1 on the ribbon, falling to 1 at the rim's edge
  for (let y = R; y < im.h - R; y++) for (let x = R; x < W - R; x++) if (ribbon[y * W + x])
    for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const near = R + 1 - Math.ceil(Math.hypot(a, b)), j = (y + b) * W + x + a; if (near > rim[j]) rim[j] = near; }
  for (let y = 676; y < 1030; y++) for (let x = 0; x < W; x++) if (rim[y * W + x] && (y >= 700 || ribbon[y * W + x]))
    if (ribbon[y * W + x] || inPlug(x, y)) put(bow, im, x, y, smooth(rim[y * W + x], 0, 9));
  const healed = [];
  for (let x = 340; x < 820; x++) for (let y = 700; y < 1030; y++) {
    if (!rim[y * W + x] || !inPlug(x, y)) continue;
    let a = y, b = y; while (a > 700 && rim[a * W + x]) a--; while (b < 1030 && rim[b * W + x]) b++;
    const okA = im.d[at(x, a) + 3] > 240 && !rim[a * W + x], okB = im.d[at(x, b) + 3] > 240 && !rim[b * W + x] && inPlug(x, b, -8);
    if (!okA && !okB) continue;
    const t = okA && okB ? (y - a) / (b - a) : okA ? 0 : 1, i = at(x, y);
    for (let k = 0; k < 3; k++) body.d[i + k] = im.d[at(x, a) + k] * (1 - t) + im.d[at(x, b) + k] * t;
    body.d[i + 3] = 255; healed.push([x, y]);
  }
  for (let pass = 0; pass < 3; pass++) { // even out the healed plastic, sideways only
    const from = Buffer.from(body.d);
    for (const [x, y] of healed) for (let k = 0; k < 3; k++) { let s = 0, n = 0; for (let a = -22; a <= 22; a++) { const j = at(x + a, y); if (from[j + 3] > 250) { s += from[j + k]; n++; } } if (n) body.d[at(x, y) + k] = s / n; }
  }
  // roof under the hat: slide along the left slope, then mirror, so the bevel stays real
  const C = 575, slope = 0.905, src = Buffer.from(house.d);
  const roof = (x, y) => { for (let k = 0; k < 240; k++) { const sx = x - k, sy = Math.round(y + k * slope); if (sx < 300) return -1; if (sx < 470) return at(sx, sy); } return -1; };
  for (let x = 470; x < 860; x++) for (let y = 215; y < brim[x] + 5; y++) {
    const j = roof(x > C ? 2 * C - x : x, y), i = at(x, y);
    for (let k = 0; k < 4; k++) house.d[i + k] = j < 0 ? 0 : src[j + k];
  }
  // slivers of old roof edge under the brim stay with the hat
  for (let x = 470; x < 860; x++) for (let y = brim[x] + 1; brim[x] && y < brim[x] + 34; y++) {
    const j = roof(x > C ? 2 * C - x : x, y), i = at(x, y);
    if (!src[i + 3] || (j >= 0 && src[j + 3] > 200)) continue;
    put(hat, im, x, y); if (j < 0 || src[j + 3] < 20) house.d[i + 3] = 0;
  }
  // the hat's shadow leaves the roof and travels with the hat
  for (let x = 470; x < 860; x++) for (let y = brim[x] + 1; brim[x] && y < brim[x] + 46; y++) {
    const j = roof(x > C ? 2 * C - x : x, y), i = at(x, y);
    if (j < 0 || src[j + 3] < 250 || src[i + 3] < 250) continue;
    const keep = smooth(y - brim[x], 26, 45), dark = Math.min(.8, Math.max(0, 1 - src[i + 1] / src[j + 1])) * (1 - keep);
    for (let k = 0; k < 3; k++) house.d[i + k] = src[j + k] * (1 - keep) + src[i + k] * keep;
    if (dark > .03) { hat.d[i] = 38; hat.d[i + 1] = 52; hat.d[i + 2] = 0; hat.d[i + 3] = dark * 255; }
  }
  const doors = [[446, 532, 545, 696], [614, 700, 545, 696]]; doors.pad = 16;
  splitDoors(im, house, pins, doors);
  // pins reach a little under the door frame, so no light shows through
  for (const [x0, x1, y0, y1] of doors) for (let y = y0 + 2; y <= y1 + 4; y++) for (let x = x0 + 2; x <= x1 - 2; x++)
    put(pins, im, x, y, 1, Math.min(x1 - 16, Math.max(x0 + 18, x)), Math.min(690, Math.max(y0 + 20, y)));
  for (const [x0, x1] of doors) for (let y = 688; y < 702; y++) for (let x = x0 - 5; x <= x1 + 5; x++) put(pins, im, x, y, 1, Math.min(x1 - 16, Math.max(x0 + 18, x)), 690);
  for (let i = 0; i < body.d.length; i += 4) if (body.d[i + 3] && rim[i / 4] < 8) glow.d[i + 3] = body.d[i + 3];
  return { house, pins, body, bow, cord, hat, fire, stars, glow };
}

async function summer() {
  const im = await load(SUMMER), W = im.w, at = (x, y) => (y * W + x) * 4;
  const parts = components(im, 40), touches = (i) => [-1, 1, -W, W].some((s) => parts.of[i + s] > 0);
  for (let i = 0; i < parts.of.length; i++) if (parts.of[i] ? parts.boxes[parts.of[i] - 1].n < 120 : !touches(i)) im.d[i * 4 + 3] = 0;
  const [house, pins, body, cord, hat, hatback, sun, ray, leaf] = Array.from({ length: 9 }, () => blank(im));
  const line = (pts) => (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return b[1] + (a[1] - b[1]) * Math.max(0, Math.min(1, (b[0] - x) / (b[0] - a[0]))); } return pts.at(-1)[1]; };

  // lower edge of the front brim: a rough line, then snapped to the first green pixel under it
  const rough = line([[164, 478], [188, 458], [200, 443], [230, 421], [270, 404], [322, 390], [342, 383], [430, 340], [510, 292], [574, 246], [610, 222], [640, 208], [700, 190], [812, 190]]);
  const snapped = Array.from({ length: W }, (_, x) => {
    const y0 = Math.round(rough(x)); if (x < 326 || x > 572) return y0;
    for (let y = y0 - 16; y < y0 + 20; y++) { const i = at(x, y); if (im.d[i + 1] >= im.d[i]) return y - 1; }
    return y0;
  });
  const brim = snapped.map((v, x) => (x < 326 || x > 572 ? v : snapped.slice(x - 7, x + 8).sort((a, b) => a - b)[7]));
  // straw = brown pixels connected to the hat, so the house's cream highlights stay on the house
  const straw = new Uint8Array(W * im.h), q = [[215, 470], [770, 260], [625, 260]];
  while (q.length) {
    const [x, y] = q.pop(), i = at(x, y); if (straw[i / 4] || y > 540 || im.d[i + 3] < 8 || im.d[i] <= im.d[i + 1] * 1.08) continue;
    straw[i / 4] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const wireTop = line([[735, 1100], [808, 1008], [848, 980], [886, 967], [913, 960], [960, 946], [1100, 946]]);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < W; x++) {
    const i = at(x, y); if (!im.d[i + 3]) continue;
    if (x > 755 && y > 660 && y < 890 && parts.of[i / 4] !== parts.biggest) { put((x > 798 && x < 1026 && y > 757 && !(x < 823 && y < 812) && !(x < 867 && y < 769) && !(x > 1003 && y < 789) && !(x > 960 && y < 761)) ? sun : ray, im, x, y); continue; }
    if ((x > 750 || (x > 730 && y > 900)) && y > 800 && y < Math.min(wireTop(x), x < 850 ? 971 : 9999)) { put(leaf, im, x, y); continue; }
    if (x < 815 && y < 540) {
      if (y <= brim[x]) { put(hat, im, x, y); if (y > brim[x] - 7) put(hatback, im, x, y); continue; }
      if (straw[i / 4] || x < 236 || (x > 724 && y < 372)) { put(hatback, im, x, y); continue; }
    }
    const wire = y >= 1054 || (x >= 600 && y >= 1000) || (x >= 750 && y > 692);
    if (y < 692) put(house, im, x, y); else if (!wire) put(body, im, x, y);
    if (wire || (y >= 1030 && x > 486 && x < 556)) put(cord, im, x, y);
  }
  // stems reach a little behind the cord
  for (let x = 884; x < 914; x++) { const t = Math.floor(wireTop(x)) - 2; for (let y = t; y < t + 14; y++) put(leaf, im, x, y, 1, x, t); }

  // the roof under the hat: both slopes continue up to a rounded top
  const C = 518, edge = (x) => 188 + 1.025 * Math.sqrt((x - C) ** 2 + 196) + 3 * smooth(x, C, 570), src = Buffer.from(house.d), LIME = [184, 217, 3];
  const clean = (x, y) => {
    const d = y - edge(x); if (d < -4) return null;
    const sx = x < C ? 288 : 606, j = at(sx, Math.round(edge(sx) + Math.min(d, 47))), t = smooth(d, 30, 46), a = d < 0 ? 1 + d / 4 : 1;
    return [0, 1, 2].map((k) => im.d[j + k] * (1 - t) + LIME[k] * t).concat(255 * a);
  };
  for (let x = 322; x < 612; x++) for (let y = 180; y <= brim[x] + 2; y++) {
    const c = clean(x, y); if (c) house.d.set(c.map(Math.round), at(x, y));
  }
  // its shadow leaves the roof and travels with the hat
  for (let x = 300; x < 590; x++) for (let y = brim[x] + 1; y < brim[x] + 100; y++) {
    const i = at(x, y), c = clean(x, y); if (!c || c[3] < 250 || src[i + 3] < 250) continue;
    const win = smooth(x, 441, 456) * smooth(y, 334, 347), keep = Math.max(win, 1 - smooth(x, 300, 350), smooth(y - brim[x], 55, 98));
    const dark = Math.min(.85, Math.max(0, 1 - src[i + 1] / c[1])) * (1 - keep);
    for (let k = 0; k < 3; k++) house.d[i + k] = c[k] * (1 - keep) + src[i + k] * keep;
    if (dark > .03) hat.d.set([28, 46, 0, Math.round(dark * 255)], i);
  }
  // the inside of the hat continues behind the house, for the moment it flies in
  const under = (x) => { let lo = 0, hi = 1; for (let n = 0; n < 24; n++) { const t = (lo + hi) / 2, u = 1 - t; (312 * u ** 3 + 3 * 440 * u * u * t + 3 * 640 * u * t * t + 724 * t ** 3 < x) ? lo = t : hi = t; } const u = 1 - lo; return 528 * u ** 3 + 3 * 528 * u * u * lo + 3 * 460 * u * lo * lo + 373 * lo ** 3; };
  const seen = Buffer.from(hatback.d);
  for (let x = 236; x < 736; x++) for (let y = brim[x] - 6; y < (x < 312 ? 526 : x > 724 ? 370 : under(x)); y++) {
    const i = at(x, y); if (seen[i + 3] > 250) continue;
    const e = (x < 312 ? 526 : x > 724 ? 370 : under(x)) - y, t = smooth(e, 4, 60), n = Math.sin(x * .21 + y * .33) * Math.sin(x * .27 - y * .19) * 9;
    hatback.d.set([178, 124, 58].map((v, k) => Math.max(0, Math.round(v * (1 - t) + [84, 52, 14][k] * t + n))).concat(255), i);
  }
  const doors = [[396, 479, 536, 691], [571, 655, 536, 691]]; doors.pad = 16;
  splitDoors(im, house, pins, doors);
  for (const [x0, x1, y0] of doors) for (let y = y0; y < 700; y++) for (let x = x0 - 4; x <= x1 + 4; x++)
    put(pins, im, x, y, 1, Math.min(x1 - 18, Math.max(x0 + 18, x)), Math.min(682, Math.max(y0 + 22, y)));
  return { house, pins, body, cord, hat, hatback, sun, ray, leaf };
}

async function monsoon() {
  const im = await load(MONSOON), W = im.w, at = (x, y) => (y * W + x) * 4;
  const parts = components(im, 40), touches = (i) => [-1, 1, -W, W].some((s) => parts.of[i + s] > 0);
  for (let i = 0; i < parts.of.length; i++) if (parts.of[i] ? parts.boxes[parts.of[i] - 1].n < 120 : !touches(i)) im.d[i * 4 + 3] = 0;
  const [house, pins, body, cord, umbrella, drop] = Array.from({ length: 6 }, () => blank(im));
  // top of the house, seen from the umbrella behind it
  const pts = [[0, 1254], [376, 1254], [377, 622], [540, 470], [550, 461], [560, 452], [570, 443], [580, 437], [590, 434], [600, 434], [610, 440], [620, 443], [660, 428], [760, 424], [1254, 424]];
  const roof = (x) => { const k = pts.findIndex((p) => x <= p[0]), [a, b] = [pts[Math.max(0, k - 1)], pts[k]]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  for (let y = 0; y < im.h; y++) for (let x = 0; x < W; x++) {
    const i = at(x, y); if (!im.d[i + 3]) continue;
    if (x > 780 && y > 350 && y < 585 && im.d[i + 2] > im.d[i + 1] * .9 && parts.of[i / 4] !== parts.biggest) { put(drop, im, x, y); continue; }
    if (y < roof(x) || (x > 760 && y < 424)) { put(umbrella, im, x, y); continue; }
    const wire = y >= 1058 || (y >= 940 && x >= 762) || (y >= 1022 && x >= 645);
    if (y < 781) put(house, im, x, y); else if (!wire) put(body, im, x, y);
    if (wire || (y >= 1036 && x > 570 && x < 616)) put(cord, im, x, y);
  }
  // canopy and pole continue behind the roof, so they stay whole while the umbrella moves
  for (let x = 548; x < 616; x++) {
    const top = Math.floor(roof(x)) - 3, low = 463 - (x - 550) * .4;
    for (let y = top; y < low; y++) put(umbrella, im, x, y, 1, x > 560 && x < 604 ? (x < 582 ? 558 : 606) : x, x > 560 && x < 604 ? 430 : top);
  }
  for (let y = 427; y < 520; y++) for (let sx = 562; sx <= 599; sx++) { const x = Math.round(sx + (y - 426) * .376); if (y > roof(x) - 4) put(umbrella, im, x, y, 1, sx, 426); }
  const doors = [[495, 554, 664, 780], [626, 686, 664, 780]]; doors.pad = 12;
  splitDoors(im, house, pins, doors);
  for (const [x0, x1, y0] of doors) for (let y = y0; y < 788; y++) for (let x = x0 - 3; x <= x1 + 3; x++)
    put(pins, im, x, y, 1, Math.min(x1 - 14, Math.max(x0 + 14, x)), Math.min(772, Math.max(y0 + 16, y)));
  // the icon has wide empty margins: keep the artwork as large as the other seasons
  const out = { house, pins, body, cord, umbrella, drop }, S = 1060;
  for (const k in out) { const c = { d: Buffer.alloc(S * S * 4), w: S, h: S }; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) put(c, out[k], x, y, 1, x + 122, y + 130); out[k] = c; }
  return out;
}

async function republic() {
  const im = await load(REPUBLIC), W = im.w, H = im.h, at = (x, y) => (y * W + x) * 4;
  const parts = components(im, 40);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // faint specks left by the background remover
    const id = parts.of[y * W + x], brush = x > 330 && y > 78 && y < 300;
    if (id ? parts.boxes[id - 1].n < (brush ? 4 : 120) : !brush && ![-1, 1, -W, W].some((s) => parts.of[y * W + x + s] > 0)) im.d[at(x, y) + 3] = 0;
  }
  const area = async (d, extra = '') => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${d}" fill="#fff" ${extra}/></svg>`)).ensureAlpha().raw().toBuffer()).filter((_, i) => i % 4 === 3);
  const HOUSE = 'M0 0H300V104L322 118L340 138.500L365 162.500Q371 167 374.5 162Q376 159 376 154V134Q376 121.5 388 121.500H409Q421 121.5 421 134V195Q421 200 425 204.500L440 218L461 239Q467 246 466.5 253Q465 266 452 269.500H440Q431 271 431 282V372H0Z';
  const RIBBON = 'M168 561C160 530 166 508 176 489C186 471 196 462 207 453C222 443 236 435.5 250 430C272 421 292 416 313 412.500C340 407 372 403.5 400 398.500C414 395 425 392 436 388.500C452 384 468 378 477 371L475 366C467 354 455 348 431 348V314C440 312 450 311.5 457 311.500C472 312 484 316 495 325C502 333 504 341 503 350C502 368 499 388 494 415C490 432 487 443 480 452C466 470 447 480 425 487C410 492 398 494.5 385 497C345 501 300 506 275 511C245 516 222 523 205 530C188 538 176 548 168 561Z';
  const inHouse = await area(HOUSE), band = await area(RIBBON), wide = await area(RIBBON, 'stroke="#fff" stroke-width="12"'), rim = await area(RIBBON, 'stroke="#fff" stroke-width="5"');
  const [house, pins, body, cord, brush, ribbon] = Array.from({ length: 6 }, () => blank(im));
  // plug outline: straight sides, then the rounded bottom, then the collar
  const inPlug = (x, y, g = 0) => { const dx = Math.abs(x - 316); return y >= 372 && (y <= 410 ? dx <= 120 + g : y <= 523 + g && (dx / (120 + g)) ** 2 + ((y - 410) / (113 + g)) ** 2 <= 1); };
  const collar = (x, y) => y >= 520 && y < 542 && x > 284 && x < 347;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = at(x, y), j = i / 4; if (!im.d[i + 3]) continue;
    if (x > 336 && y < 304) {
      if (inHouse[j]) put(house, im, x, y, inHouse[j] / 255);
      if (inHouse[j] < 255) put(brush, im, x, y);
      continue;
    }
    if (y < 372 && x < 432 && inHouse[j]) { put(house, im, x, y); continue; }
    const plug = inPlug(x, y, 1) || collar(x, y) || (y > 495 && y < 530 && x > 255 && x < 395 && !band[j]);
    if (wide[j] && !plug) { put(ribbon, im, x, y); continue; }
    if (plug) put(body, im, x, y);
    // on the plug the ribbon takes its own soft shadow along
    if (wide[j] && plug) put(ribbon, im, x, y, Math.max(band[j], rim[j] * .75, wide[j] * .35) / 255);
    if ((y >= 541 || (x > 400 && y > 440) || (y >= 531 && x > 300 && x < 332)) && !wide[j]) put(cord, im, x, y);
  }
  // the strokes continue a little behind the house, so no gap opens while they move
  const grow = (layer, times, ok) => { for (let n = 0; n < times; n++) { const from = Buffer.from(layer.d); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = at(x, y); if (from[i + 3] || !ok(x, y)) continue; for (const s of [4, -W * 4, W * 4, -4]) if (from[i + s + 3] > 200) { layer.d.set(from.subarray(i + s, i + s + 4), i); break; } } } };
  for (let y = 78; y < 304; y++) for (let x = 337; x < 480; x++) { const i = at(x, y); if (inHouse[i / 4] && brush.d[i + 3]) brush.d[i + 3] = 0; }
  grow(brush, 14, (x, y) => inHouse[at(x, y) / 4] > 0);

  // ribbon under the wheel: carry its three stripes across
  const L = 295, E = 416, mix = (a, b, t) => a + (b - a) * t, src = Buffer.from(im.d);
  const knots = [[415.5, 395], [450, 427.5], [478.5, 458.5], [507.5, 491]];
  for (let y = 380; y < 510; y++) for (let x = L + 1; x < E; x++) if (Math.hypot(x - 355.25, y - 444.7) <= 62) ribbon.d[at(x, y) + 3] = 0;
  for (let x = L + 1; x < E; x++) {
    const t = (x - L) / (E - L), k = knots.map(([a, b]) => mix(a, b, t) + Math.sin(t * Math.PI) * 1.5);
    for (let y = Math.floor(k[0]) - 1; y < k[3] + 1; y++) {
      if (Math.hypot(x - 355.25, y - 444.7) > 62) continue;
      const s = Math.max(0, y < k[1] ? 0 : y < k[2] ? 1 : 2), v = Math.min(1, Math.max(0, (y - k[s]) / (k[s + 1] - k[s])));
      const a = at(L, Math.round(mix(knots[s][0], knots[s + 1][0], v))), b = at(E, Math.round(mix(knots[s][1], knots[s + 1][1], v)));
      ribbon.d.set([0, 1, 2].map((c) => Math.round(mix(src[a + c], src[b + c], t))).concat(Math.round(255 * Math.min(1, Math.max(0, Math.min(y + 1 - k[0], k[3] - y))))), at(x, y));
    }
  }
  // the plug under ribbon and wheel is healed from the clean plastic above and below
  const covered = (x, y) => wide[y * W + x] || Math.hypot(x - 355.25, y - 444.7) < 60, healed = [];
  for (let x = 195; x <= 437; x++) for (let y = 373; y < 530; y++) {
    if (!covered(x, y) || !body.d[at(x, y) + 3]) continue;
    let a = y, b = y; while (a > 373 && covered(x, a)) a--; while (b < 530 && covered(x, b)) b++;
    a -= 2; const low = (inPlug(x, b, -3) || collar(x, b)) && im.d[at(x, b) + 3] > 240, t = low ? (y - a) / (b - a) : 0, i = at(x, y);
    const shade = low ? 1 : 1 - .45 * smooth(y, a, 523);
    for (let c = 0; c < 3; c++) body.d[i + c] = mix(im.d[at(x, a) + c] * shade, low ? im.d[at(x, b) + c] : 0, t);
    body.d[i + 3] = 255; healed.push([x, y]);
  }
  for (let pass = 0; pass < 3; pass++) { const from = Buffer.from(body.d); for (const [x, y] of healed) for (let c = 0; c < 3; c++) { let s = 0, n = 0; for (let a = -9; a <= 9; a++) { const j = at(x + a, y); if (from[j + 3] > 250) { s += from[j + c]; n++; } } if (n) body.d[at(x, y) + c] = s / n; } }

  const doors = [[247, 290, 283, 371], [338, 381, 283, 371]]; doors.pad = 8;
  splitDoors(im, house, pins, doors);
  for (const [x0, x1, y0] of doors) for (let y = y0 + 1; y < 376; y++) for (let x = x0; x <= x1; x++)
    put(pins, im, x, y, 1, Math.min(x1 - 9, Math.max(x0 + 9, x)), Math.min(366, Math.max(y0 + 11, y)));
  const out = { house, pins, body, cord, brush, ribbon }, S = 500;
  for (const k in out) { const c = { d: Buffer.alloc(S * S * 4), w: S, h: S }; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) put(c, out[k], x, y, 1, x + 139, y + 82); out[k] = c; }
  return out;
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

const layers = async (set, width, quality) => { const o = {}; for (const k in set) { const b = await webp(set[k], width, quality); o[k] = uri(b); if (PREVIEW) preview.push(b); } return o; };
const preview = [];
const o = await layers(await original(), 499), w = await layers(await winter(), 640), n = await layers(await newyear(), 600, 70), s = await layers(await summer(), 600, 70), r = await layers(await monsoon(), 600, 70), b = await layers(await republic(), 500, 82);

const out = { original: o, winter: w, newyear: n, summer: s, monsoon: r, republicday: b };
writeFileSync('src/assets.generated.js', '// Generated by tools/make-assets.mjs - do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
for (const k in out) console.log(k, (JSON.stringify(out[k]).length / 1024).toFixed(0) + ' KB');

if (PREVIEW) {
  mkdirSync(PREVIEW, { recursive: true });
  const cells = await Promise.all(preview.map((b) => sharp(b).resize(300, 300).flatten({ background: '#c33bd6' }).toBuffer()));
  await sharp({ create: { width: 1800, height: Math.ceil(cells.length / 6) * 305, channels: 3, background: '#fff' } })
    .composite(cells.map((input, i) => ({ input, left: (i % 6) * 300, top: Math.floor(i / 6) * 305 }))).png().toFile(PREVIEW + '/layers.png');
}
