/** Works out what the loader is sitting on, so it can wear the website's own background. */
let ctx; const cache = new Map();
/** Any CSS colour (rgb, oklch, named...) -> [r, g, b, alpha 0-1] */
function rgba(color) {
  if (!cache.has(color)) {
    if (!ctx) { const c = document.createElement('canvas'); c.width = c.height = 1; ctx = c.getContext('2d', { willReadFrequently: true }); }
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#0000'; ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (cache.size > 200) cache.clear();
    cache.set(color, [r, g, b, a / 255]);
  }
  return cache.get(color);
}
const light = ([r, g, b]) => (r * 299 + g * 587 + b * 114) / 255000;
export const isDark = (color) => { const c = rgba(color); return c[3] > .5 && light(c) < .5; };

export function backdropOf(host, overlay) {
  const html = document.documentElement, body = document.body;
  const parentOf = (n) => n.parentElement || n.getRootNode().host || null;
  const layers = [], start = parentOf(host), page = !start || start === body || start === html;
  if (!page) for (let n = start; n && n !== body && n !== html; n = parentOf(n)) layers.push(n);
  else if (overlay && body) {
    // apps often paint a full-screen wrapper instead of <body>
    for (const n of document.elementsFromPoint(innerWidth / 2, innerHeight / 2)) {
      if (n === host || n === body || n === html || n.localName === 'qs-loader') continue;
      const b = n.getBoundingClientRect();
      if (b.width >= innerWidth * .95 && b.height >= innerHeight * .95 && getComputedStyle(n).backgroundImage === 'none') layers.push(n);
    }
  }
  const text = getComputedStyle(body || html), family = text.fontFamily;
  const font = /^"?times/i.test(family) ? '' : family; // unstyled page: use the system font instead
  for (const n of [...layers, body, html]) {
    if (!n) continue;
    const s = getComputedStyle(n), solid = rgba(s.backgroundColor)[3] > .95, image = s.backgroundImage !== 'none';
    if (!solid && !image) continue;
    const dark = solid && !image ? isDark(s.backgroundColor) : light(rgba(s.color)) > .5;
    let css = `background-color:${solid ? s.backgroundColor : 'Canvas'};`;
    if (image) {
      css += `background-image:${s.backgroundImage};background-size:${s.backgroundSize};background-position:${s.backgroundPosition};background-repeat:${s.backgroundRepeat};`;
      // a page background runs the length of the page, so line the copy up with it
      if ((n === body || n === html) && s.backgroundAttachment !== 'fixed') css += `bottom:auto;top:${-Math.round(scrollY)}px;height:${Math.max(html.offsetHeight, innerHeight)}px`;
    }
    return { css, dark, font };
  }
  return { css: 'background-color:Canvas', dark: light(rgba(getComputedStyle(html).color)) > .5, font };
}
