import { waapi } from 'animejs/waapi';
import { spring } from 'animejs/easings/spring';
import { seasons, seasonFor } from './seasons.js';
import { backdropOf, isDark } from './backdrop.js';
import css from './style.js';

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
const Base = isBrowser ? HTMLElement : class {}; // safe to import during SSR
const OUT = 'cubic-bezier(.16,1,.3,1)', DROP = 'cubic-bezier(.5,0,.85,.4)';
const config = {
  season: 'auto', festivals: 'on', theme: 'auto', background: 'site', effects: 'logo', size: '', logo: '', progress: '',
  text: 'Sensing Your Site, Please Wait', minDuration: 1200, maxDuration: 15000,
};
const SIZES = { sm: '96px', md: '', lg: '240px' };
/** 160, "160", "160px", "30vw", "clamp(...)" or sm | md | lg -> CSS length */
const toLength = (v) => {
  v = String(v ?? '').trim();
  if (v in SIZES) return SIZES[v];
  if (/^[\d.]+$/.test(v)) v += 'px';
  return CSS.supports('width', v) ? v : '';
};

const SHAPES = {
  snow: '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' + [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a} 12 12)" d="M12 12V2M12 6.4 9.4 4M12 6.4 14.6 4M12 9.4 10.2 7.8M12 9.4l1.8-1.6"/>`).join('') + '</g>',
  petal: '<path fill="currentColor" d="M12 2C19 7 20 15 12 22 4 15 5 7 12 2Z"/>',
  leaf: '<path fill="currentColor" d="M12 1C20 6 21 14 12.7 19.500V23h-1.400V19.500C3 14 4 6 12 1Z"/><path stroke="#0003" fill="none" d="M12 5v14M12 10l4-3M12 14l5-3.500M12 10 8 7M12 14l-5-3.500"/>',
  confetti: '<rect x="6" y="3" width="9" height="17" rx="1.5" fill="currentColor"/>',
  mote: '<circle cx="12" cy="12" r="5" fill="currentColor"/>',
  ember: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
};
/** Ashok Chakra with its 24 spokes, drawn so it stays sharp and can turn. Radius 100 around 0,0. */
const each24 = (f) => Array.from({ length: 24 }, (_, i) => f(i * 15)).join('');
const CHAKRA = `<circle r="100" fill="#F8F8FA"/><circle r="86" fill="none" stroke="#0A0A66" stroke-width="11"/><g fill="#0A0A66">${each24((a) => `<circle cy="-80" r="4.6" transform="rotate(${a + 7.5})"/><path transform="rotate(${a})" d="M-1.6-19L-4-38L0-77L4-38L1.6-19Z"/>`)}<circle r="20"/></g><circle r="16.5" fill="none" stroke="#F8F8FA" stroke-width="1.8"/>`;
const rnd = (a, b) => a + Math.random() * (b - a);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let uid = 0;

class QsLoader extends Base {
  static observedAttributes = ['season', 'theme', 'label', 'progress', 'logo', 'hidden', 'size', 'background', 'effects'];

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._id = this._id || 'qs' + ++uid;
    this._start();
  }
  disconnectedCallback() { this._stop(); this._root = null; }

  attributeChangedCallback(name, before, now) {
    if (!this._root || before === now) return;
    if (name === 'label') this._text();
    else if (name === 'progress') this._progress();
    else if (name === 'size') this._resize();
    else if (name === 'theme' || name === 'background') this._sync();
    else if (name === 'hidden') { if (now === null) this._start(); else this._stop(); }
    else this._start();
  }

  /** The season on screen right now, e.g. "winter". */
  get activeSeason() {
    const asked = this.getAttribute('season') || config.season;
    return seasons[asked] ? asked : seasonFor(new Date(), config.festivals !== 'off');
  }

  _stop() {
    clearTimeout(this._live); clearTimeout(this._hideTimer); clearInterval(this._watch);
    for (const a of this._anims || []) a.cancel();
    this._anims = [];
    if (this.hidden) this.shadowRoot.replaceChildren(); // nothing keeps running while hidden
  }

  _start() {
    this._stop(); this._leaving = null;
    if (this.hidden) { this._root = this._root || {}; return; }
    this._shownAt = performance.now();
    this._render();
    // styles, dark-mode toggles and app wrappers can arrive after the loader does
    this._watch = setInterval(() => this._sync(), this.hasAttribute('overlay') ? 150 : 600);
    this._still = matchMedia('(prefers-reduced-motion: reduce)').matches || !this.animate;
    if (this._still) this._root.classList.add('still'); else this._intro();
  }

  _render() {
    const S = seasons[this.activeSeason], logo = this.getAttribute('logo') || (this.hasAttribute('overlay') && config.logo) || S.logo;
    const A = logo ? null : S.art || seasons.original.art, id = this._id;
    const overlay = this.hasAttribute('overlay'), effects = this.getAttribute('effects') || (overlay ? config.effects : 'off');

    let mark, extra = '';
    if (A) {
      const layer = (n) => (A[n] ? `<img class="${n}" src="${A[n]}" alt="" draggable="false">` : '');
      const vb = `viewBox="0 0 ${A.box} ${A.box}"`, [wx, wy] = A.window, [ax, ay, ar] = A.arcs || [], k = A.box / 499;
      const arc = (r, side, i) => {
        const t = .5, x = ax + side * r * Math.cos(t), y = r * Math.sin(t);
        return `<path class="arc" style="--i:${i};transform-origin:${ax}px ${ay}px" stroke-width="${(5 - i) * k}" d="M${x} ${ay - y}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${x} ${ay + y}"/>`;
      };
      const [jx, jy, jw] = A.joint;
      const sparks = [-1, 1].flatMap((s) => [-34, -8, 18].map((deg) => {
        const a = deg * Math.PI / 180, c = Math.cos(a) * s, n = Math.sin(a), x = jx + s * jw * 1.08;
        return `<line class="spark" stroke-width="${4.5 * k}" x1="${x + c * 8 * k}" y1="${jy + n * 8 * k}" x2="${x + c * 26 * k}" y2="${jy + n * 26 * k}" data-dx="${c * 20}" data-dy="${n * 20}"/>`;
      })).join('');
      const pc = (v) => +(v / A.box * 100).toFixed(2) + '%';
      const sky = (A.sky || []).map(([n, l, t, r, b, x, y, f], i) => `<img class="sky ${n}" style="--i:${i};${f ? `--f:${f}%;` : ''}clip-path:inset(${pc(t)} ${pc(A.box - r)} ${pc(A.box - b)} ${pc(l)});transform-origin:${pc(x)} ${pc(y)}" src="${A[n]}" alt="" draggable="false">`).join('');
      const rockets = A.rockets ? `<svg class="rockets" ${vb} aria-hidden="true">${A.rockets.map((d, i) => `<path style="--i:${i}" pathLength="100" d="${d}" stroke-width="${4.5 * k}"/>`).join('')}</svg>` : '';
      // monsoon: water hitting the umbrella and the cord, and drops the umbrella shakes off
      const crown = ([x, y], i, c, n = 1) => `<path class="${c}" style="--i:${i};transform-origin:${x}px ${y}px" stroke-width="${3 * k * n}" d="M${x - 9 * k * n} ${y - 5 * k * n}l${-6 * k * n} ${-8 * k * n}M${x} ${y - 7 * k * n}v${-10 * k * n}M${x + 9 * k * n} ${y - 5 * k * n}l${6 * k * n} ${-8 * k * n}"/>`;
      const wet = A.canopy ? `<svg class="water" ${vb} aria-hidden="true">${A.splash.map((p, i) => crown(p, i, 'splash')).join('')}${A.fling.map(([x, y, dx, dy]) => `<circle class="fling" cx="${x}" cy="${y}" r="${4.2 * k}" style="--dx:${dx * 34 * k}px;--dy:${dy * 34 * k}px"/>`).join('')}${effects === 'off' ? '' : [1, 6, 3, 8, 5].map((c, i) => crown(A.canopy[c], i, 'patter', .7)).join('')}</svg>` : '';
      // Republic Day: strokes and ribbon are painted on through a mask, the wheel sits on top
      const painted = (n, paths) => `<div class="${n}" style="--_art:url(${A[n]})"><svg ${vb} aria-hidden="true"><defs><mask id="${id}${n[0]}" maskUnits="userSpaceOnUse" x="0" y="0" width="${A.box}" height="${A.box}">${paths.map(([d, width]) => `<path class="paint" pathLength="100" d="${d}" fill="none" stroke="#fff" stroke-width="${width}" stroke-dasharray="100 200"/>`).join('')}</mask></defs><image href="${A[n]}" width="${A.box}" height="${A.box}" mask="url(#${id}${n[0]})"/></svg><i></i></div>`;
      const [qx, qy, qr] = A.chakra || [];
      const wheel = A.chakra ? painted('ribbon', [A.wrap]) + `<svg class="seal" ${vb} aria-hidden="true" style="transform-origin:${pc(qx)} ${pc(qy)}"><defs><radialGradient id="${id}w"><stop offset=".84" stop-opacity=".5"/><stop offset="1" stop-opacity="0"/></radialGradient></defs><circle cx="${qx + 1}" cy="${qy + 2}" r="${qr * 1.13}" fill="url(#${id}w)"/><g transform="translate(${qx} ${qy}) scale(${qr / 100})"><g class="chakra">${CHAKRA}</g></g></svg>` : '';
      const light = A.light ? `<svg class="light" ${vb} aria-hidden="true"><defs><radialGradient id="${id}s"><stop stop-color="#FFD54A" stop-opacity=".75"/><stop offset=".45" stop-color="#FFD54A" stop-opacity=".25"/><stop offset="1" stop-color="#FFD54A" stop-opacity="0"/></radialGradient></defs><circle cx="${A.light[0]}" cy="${A.light[1]}" r="${A.light[2]}" fill="url(#${id}s)"/></svg>` : '';
      mark = `${light}${sky}${rockets}${layer('umbrella')}${A.strokes ? painted('brush', A.strokes) : ''}
        <svg ${vb} aria-hidden="true"><defs>
          <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${A.box}" height="${A.box}"><path class="draw" pathLength="100" d="${A.cord}" fill="none" stroke="#fff" stroke-width="${A.cordWidth}" stroke-dasharray="100 200"/></mask></defs>
          <image href="${A.cordImage}" width="${A.box}" height="${A.box}" mask="url(#${id}m)"/></svg>
        <svg class="pulse" ${vb} aria-hidden="true"><path pathLength="100" d="${A.cord}" stroke="#D2FF4D" stroke-opacity=".45" stroke-width="${A.pulse * 2.3}"/><path pathLength="100" d="${A.cord}" stroke="#FBFFE8" stroke-width="${A.pulse}"/></svg>
        ${layer('pins')}${layer('hatback')}
        <div class="lift"><svg ${vb} aria-hidden="true" style="position:absolute;inset:0">${A.panes.map(([x, y, w, h], i) => `<rect class="pane" x="${x}" y="${y}" width="${w}" height="${h}"/><rect class="lit" style="--i:${i}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</svg>
          <img class="house" src="${A.house}" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%">
          <svg ${vb} aria-hidden="true" style="position:absolute;inset:0"><defs><radialGradient id="${id}h"><stop stop-color="#FFE27A" stop-opacity=".85"/><stop offset="1" stop-color="#FFD23F" stop-opacity="0"/></radialGradient></defs><circle class="halo" style="fill:url(#${id}h)" cx="${wx}" cy="${wy}" r="${62 * k}"/></svg></div>
        ${wet}${layer('body')}<div class="charge"><i></i></div>${A.bow ? `<div class="bow" style="--_bow:url(${A.bow})"><img src="${A.bow}" alt="" draggable="false"><i></i></div>` : ''}${wheel}${layer('hat')}
        <svg ${vb} aria-hidden="true">${A.arcs ? arc(ar, -1, 0) + arc(ar, 1, 0) + arc(ar * 1.17, -1, 1) + arc(ar * 1.17, 1, 1) : ''}${sparks}</svg>`;
    } else {
      mark = `<img class="flat" src="${esc(logo)}" alt="" draggable="false">`;
      const d = 'M6 22C46 40 76 4 120 16S196 34 234 12';
      extra = `<svg class="flatcord pulse" viewBox="0 0 240 40" aria-hidden="true"><path class="wire draw" pathLength="100" d="${d}" style="animation:none;opacity:1;stroke-dasharray:100 200;stroke-dashoffset:0"/><path pathLength="100" d="${d}" stroke="#D2FF4D" stroke-width="5"/></svg>`;
    }

    const scene = effects === 'off' ? '' : S.scene === 'sun' ? `<svg class="sun" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="60" fill="currentColor" opacity=".55"/><g fill="currentColor" opacity=".6">${Array.from({ length: 16 }, (_, i) => `<rect x="98" y="${i % 2 ? 20 : 12}" width="4" height="${i % 2 ? 12 : 20}" rx="2" transform="rotate(${i * 22.5} 100 100)"/>`).join('')}</g></svg>`
      : S.scene === 'puddle' ? `<svg class="puddle" viewBox="0 0 499 499" aria-hidden="true">${[[90, 474, 60], [250, 484, 90], [410, 472, 64]].map(([x, y, r], i) => `<ellipse style="--i:${i}" cx="${x}" cy="${y}" rx="${r}" ry="${r * .17}"/>`).join('')}</svg>` : '';
    const fx = effects === 'off' ? ['', ''] : S.particle === 'shower' && A?.canopy ? this._shower(A, effects === 'full') : this._particles(S.particle === 'shower' ? 'rain' : S.particle, effects === 'full');
    const layer1 = `<div class="fx ${effects}" aria-hidden="true">${fx[0]}</div>`, layer2 = `<div class="fx front ${effects}" aria-hidden="true">${fx[1]}</div>`, full = effects === 'full';

    const dry = fx[2] ? `<div class="fx logo" aria-hidden="true">${fx[2]}</div>` : '';
    this.shadowRoot.innerHTML = `<style>${css}</style><div class="root" part="root"><div class="bg"></div>${full ? layer1 : ''}
      <div class="stack" part="stack">${full ? dry : layer1}<div class="mark" part="mark" style="--_shift:${A ? A.shift : 0}%${A ? `;--_bodymask:url(${A.glow || A.body})` : ''}">${scene}${mark}</div>${extra}<p class="label" part="label"><span></span><i>.</i><i>.</i><i>.</i></p>${full ? '' : layer2}</div>
      ${full ? layer2 : ''}</div>`;
    this._root = this.shadowRoot.querySelector('.root');
    this._art = A;
    this._root.classList.toggle('tip', !!A?.rockets);
    this._root.classList.toggle('sunny', !!A?.light);
    this._root.classList.toggle('wet', !!A?.canopy);
    this._season = S; this._look = '';
    this._resize(); this._sync(); this._text(); this._progress();
  }

  _resize() {
    const own = toLength(this.getAttribute('size')), shared = this.hasAttribute('overlay') ? toLength(config.size) : '';
    for (const [k, v] of [['--_want', own], ['--_conf', shared]]) v ? this._root.style.setProperty(k, v) : this._root.style.removeProperty(k);
  }

  /** Match whatever the loader sits on: background, light or dark, font. */
  _sync() {
    if (!this._root?.classList || this._leaving) return;
    const S = this._season, overlay = this.hasAttribute('overlay');
    const mode = this.getAttribute('background') || config.background, theme = this.getAttribute('theme') || config.theme;
    const site = backdropOf(this, overlay);
    const own = overlay && mode !== 'site' && mode !== 'none' && mode !== 'season';
    const dark = theme === 'auto' ? (own ? isDark(mode) : mode === 'season' && overlay ? false : site.dark) : theme === 'dark';
    const bg = !overlay || mode === 'none' ? '' : own ? `background:${mode}` : mode === 'season' ? `background:${(dark && S.bgDark) || S.bg || 'Canvas'}` : site.css;
    const look = [dark, bg, site.font].join('|');
    if (look === this._look) return;
    this._look = look;
    this._seeThrough = !bg;
    this._root.classList.toggle('dark', dark);
    this._root.querySelector('.bg').style.cssText = bg;
    if (site.font) this._root.style.setProperty('--_font', site.font);
    const accent = (dark && S.accentDark) || S.accent;
    if (accent) this._root.style.setProperty('--_accent', accent);
    const colors = (dark && S.colorsDark) || S.colors || ['#8FBE1E'];
    for (let i = 0; i < 3; i++) this._root.style.setProperty('--_c' + i, colors[i % colors.length]);
  }

  _particles(kind, full) {
    if (!kind || kind === 'none') return ['', ''];
    const small = innerWidth < 640, rain = kind === 'rain', n = full ? (rain ? (small ? 26 : 54) : small ? 16 : 30) : rain ? 24 : 16, out = ['', ''];
    for (let i = 0; i < n; i++) {
      const near = i % 6 === 0, x = (i + Math.random()) / n * 108 - (kind === 'rain' ? 0 : 4), c = `var(--_c${i % 3})`;
      const s = kind === 'rain' ? rnd(28, 64) : near ? rnd(22, 32) : rnd(8, 18), d = kind === 'rain' ? rnd(.7, 1.15) : near ? rnd(6, 8) : rnd(9, 15);
      // around the logo, sizes follow the logo; full screen, they are plain pixels
      const size = full ? s.toFixed(0) + 'px' : `calc(var(--_size)*${(s / 210).toFixed(3)})`, slow = full ? 1 : .7;
      const spin = kind === 'snow' ? 60 : 130;
      // near flakes only at the sides, so they never cover the logo
      const px = near && kind !== 'rain' ? (i % 12 ? rnd(80, 97) : rnd(1, 16)) : x;
      out[near ? 1 : 0] += `<span class="p ${kind}" style="--x:${px.toFixed(1)}%;--s:${size};--c:${c};--o:${near ? .95 : rnd(.45, .85).toFixed(2)};--d:${(d * slow).toFixed(2)}s;--w:-${rnd(0, d).toFixed(2)}s;--dx:${rnd(-8, 8).toFixed(1)}cqw;--sd:${rnd(2.4, 4.5).toFixed(1)}s;--r0:${rnd(-spin, 0).toFixed(0)}deg;--r1:${rnd(0, spin).toFixed(0)}deg">${kind === 'rain' ? '' : `<svg viewBox="0 0 24 24">${SHAPES[kind] || SHAPES.ember}</svg>`}</span>`;
    }
    return out;
  }

  /** Rain around the umbrella: outside it falls to the ground, above it stops at the canopy. */
  _shower(A, full) {
    const at = (u) => { const c = A.canopy, i = Math.max(1, c.findIndex((p) => p[0] >= u)), [a, b] = [c[i - 1], c[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
    const drop = (x, end, i) => {
      const s = rnd(26, 54), d = rnd(.75, 1.15) * (end + 24) / 136; // same speed, shorter way
      return `<span class="p rain" style="--x:${(x + (end + 24) * .087).toFixed(1)}%;--e:${end.toFixed(1)};--s:calc(var(--_size)*${(s / 210).toFixed(3)});--c:var(--_c${i % 3});--o:${rnd(.5, .9).toFixed(2)};--d:${d.toFixed(2)}s;--w:-${rnd(0, d).toFixed(2)}s"></span>`;
    };
    let out = '';
    const [l, r] = [A.canopy[0][0], A.canopy.at(-1)[0]], fx = (u) => 50 + (u / A.box - .5) / 2.1 * 100;
    for (let i = 0; i < 13; i++) { const u = l + (i + Math.random()) / 13 * (r - l); out += drop(fx(u), 50 + ((at(u) + 14) / A.box - .5) / 1.55 * 100, i); }
    for (let i = 0; i < 14; i++) out += drop(i % 2 ? rnd(fx(r) + 4, 96) : rnd(0, fx(l) - 7), 112, i);
    return full ? [this._particles('rain', true).join(''), '', out] : [out, ''];
  }

  /** Plug, cord, house drops onto the pins, sparks, text. About 1.1s. */
  _intro() {
    const $ = (s) => [...this._root.querySelectorAll(s)];
    const go = (sel, props) => { const t = $(sel); if (t.length) this._anims.push(waapi.animate(t, props)); };
    const land = 620, fade = { duration: 160, ease: 'linear' };
    if (this._art) {
      go('.body,.pins', { opacity: [0, 1], duration: 90, ease: 'linear' });
      go('.body,.pins', { transform: ['translateY(14%) scale(.86)', 'none'], duration: 420, ease: OUT });
      go('.draw', { strokeDashoffset: ['100', '0'], duration: 620, delay: 120, ease: OUT });
      go('.lift', { opacity: [0, 1], delay: 250, ...fade });
      go('.lift', { transform: ['translateY(-46%) rotate(-7deg)', 'translateY(-15%) rotate(0deg)', 'none'], duration: 370, delay: land - 370, ease: DROP });
      // the whole plug takes the hit, then settles
      go('.mark', { transform: ['none', 'translateY(2.6%) scale(1.025,.965)', 'translateY(-1%) scale(.992,1.012)', 'none'], duration: 420, delay: land, ease: 'ease-out' });
      for (const s of $('.spark')) this._anims.push(waapi.animate(s, { opacity: [0, 1, 1, 0], transform: ['translate(0,0)', `translate(${s.dataset.dx}px,${s.dataset.dy}px)`], duration: 380, delay: land, ease: OUT }));
      if (this._art.light) { this._sunrise(go, $, land); } else if (this._art.canopy) { this._umbrella(go, $, land); } else if (this._art.chakra) { this._salute(go, $, land); } else {
      go('.hat', { opacity: [0, 1], delay: land + 60, ...fade });
      go('.hat', { transform: ['translateY(-42%) rotate(24deg)', 'none'], duration: 760, delay: land + 60, ease: spring({ bounce: .42, duration: 420 }) });
      // the bow ties itself, then the first fireworks open
      go('.bow', { opacity: [0, 1], delay: land + 130, ...fade });
      go('.bow', { transform: ['scale(.35,.2)', 'none'], duration: 620, delay: land + 130, ease: spring({ bounce: .38, duration: 380 }) });
      $('.sky').forEach((s, i) => {
        const delay = land + 40 + i * 90;
        this._anims.push(waapi.animate(s, { opacity: [0, 1], delay, ...fade }), waapi.animate(s, { transform: ['scale(.08)', 'none'], duration: 520, delay, ease: OUT }));
      });
      }
    } else {
      go('.flat', { opacity: [0, 1], ...fade });
      go('.flat', { transform: ['translateY(-22%) scale(.9)', 'none'], duration: 760, ease: spring({ bounce: .4, duration: 420 }) });
      go('.draw', { strokeDashoffset: ['100', '0'], duration: 620, delay: 200, ease: OUT });
    }
    go('.label', { opacity: [0, 1], duration: 260, delay: 480, ease: 'linear' });
    go('.label', { transform: ['translateY(60%)', 'none'], duration: 560, delay: 480, ease: OUT });
    this._live = setTimeout(() => this._root?.classList?.add('live'), land + 480);
  }

  /** Republic Day: three strokes are painted out from the house, the ribbon wraps the plug, the wheel locks on. */
  _salute(go, $, land) {
    $('.brush .paint').forEach((p, i) => this._anims.push(waapi.animate(p, { strokeDashoffset: ['100', '0'], opacity: [1, 1], duration: 340, delay: land + 10 + i * 65, ease: 'cubic-bezier(.3,.2,.3,1)' })));
    go('.ribbon .paint', { strokeDashoffset: ['100', '0'], duration: 400, delay: land + 30, ease: 'cubic-bezier(.4,.1,.3,1)' });
    go('.seal', { opacity: [0, 1], delay: land + 230, duration: 80, ease: 'linear' });
    go('.seal', { transform: ['scale(.2) rotate(-120deg)', 'none'], duration: 680, delay: land + 230, ease: spring({ bounce: .36, duration: 400 }) });
  }

  /** Monsoon: a closed umbrella rises from behind the roof and springs open; the first drops fall. */
  _umbrella(go, $, land) {
    const pose = (x, y, sx, sy, turn = 0) => `translate(${x}%,${y}%) rotate(${turn - 20.6}deg) scale(${sx},${sy}) rotate(20.6deg)`;
    go('.umbrella', { opacity: [0, 1], delay: land + 40, duration: 60, ease: 'linear' });
    go('.umbrella', { transform: [pose(11, 29, .08, .9), pose(0, -1.5, .13, 1.08)], duration: 230, delay: land + 40, ease: OUT });
    go('.umbrella', { transform: [pose(0, -1.5, .13, 1.08), pose(0, .5, 1.12, .92, 3), pose(0, 0, .95, 1.03, -2), pose(0, 0, 1.02, .99, .6), pose(0, 0, 1, 1)], duration: 560, delay: land + 270, ease: 'ease-out' });
    $('.drop').forEach((d, i) => this._anims.push(waapi.animate(d, { opacity: [0, 1, 1, 0], transform: ['translateY(-34%)', 'translateY(var(--f))'], duration: 400, delay: land + 110 + i * 45, ease: 'cubic-bezier(.5,0,.9,.6)' })));
    go('.patter', { opacity: [0, 0], duration: land + 420 });
  }

  /** Summer: leaves sprout from the cord, the sun comes up behind them, the straw hat is thrown on. */
  _sunrise(go, $, land) {
    const pop = (el, from, delay, duration, ease) => this._anims.push(
      waapi.animate(el, { opacity: [0, 1], delay, duration: 140, ease: 'linear' }), waapi.animate(el, { transform: [from, 'none'], delay, duration, ease }));
    $('.sky.leaf').forEach((l, i) => pop(l, `scale(.05) rotate(${i ? -55 : 55}deg)`, land - 120 + i * 90, 640, spring({ bounce: .4, duration: 400 })));
    $('.sun').forEach((s) => pop(s, 'translateY(9%) scale(.6)', land + 60, 520, OUT));
    $('.ray').forEach((r, i) => pop(r, 'scale(.55)', land + 260 + i * 45, 320, OUT));
    go('.light', { opacity: [0, .5], delay: land + 200, duration: 500, ease: 'ease-out' });
    go('.hat,.hatback', { opacity: [0, 1], delay: land - 60, duration: 120, ease: 'linear' });
    go('.hat,.hatback', { transform: ['translate(52%,-34%) rotate(64deg)', 'translate(16%,-22%) rotate(20deg)', 'translate(0,-6%) rotate(-7deg)', 'translate(0,1%) rotate(2.5deg)', 'none'], duration: 700, delay: land - 60, ease: 'cubic-bezier(.3,.1,.3,1)' });
  }

  _text() {
    // label="" shows no text; the animated dots replace any typed ones
    const label = (this.getAttribute('label') ?? config.text).replace(/[\s.\u2026]+$/, ''), p = this.shadowRoot.querySelector('.label');
    if (p) { p.firstChild.textContent = label; p.hidden = !label; }
    this.setAttribute('role', this.hasAttribute('progress') ? 'progressbar' : 'status');
    this.setAttribute('aria-label', label || 'Loading');
  }

  _progress() {
    const raw = this.getAttribute('progress'), known = raw !== null && raw !== '' && !isNaN(raw);
    if (!this._root?.classList) return;
    this._root.classList.toggle('known', known);
    this.setAttribute('role', known ? 'progressbar' : 'status');
    if (!known) { for (const a of ['valuenow', 'valuemin', 'valuemax']) this.removeAttribute('aria-' + a); return; }
    const v = Math.min(100, Math.max(0, +raw));
    this.setAttribute('aria-valuemin', 0); this.setAttribute('aria-valuemax', 100); this.setAttribute('aria-valuenow', Math.round(v));
    this._root.style.setProperty('--p', v / 100);
    // four window panes, one per quarter
    this._root.querySelectorAll('.lit').forEach((e, i) => e.classList.toggle('on', v >= (i + 1) * 25));
  }

  show() {
    if (this._leaving) { this._leaving = null; this._start(); } else if (this.hidden) this.hidden = false;
    clearTimeout(this._hideTimer);
    return this;
  }

  /** Finishes the intro if needed, then opens the page through the lit window. */
  hide() {
    if (this.hidden || !this._root?.classList) return Promise.resolve();
    if (this._leaving) return this._leaving.done;
    const min = +(this.getAttribute('min-duration') ?? config.minDuration);
    const token = this._leaving = {};
    token.done = new Promise((resolve) => {
      const finish = () => { if (this._leaving === token) { this._leaving = null; this.hidden = true; this.dispatchEvent(new CustomEvent('qs-hidden', { bubbles: true })); } resolve(); };
      // background tabs freeze animations, so a timer always backs up the exit
      const after = (a, ms) => { this._anims.push(a); const t = setTimeout(finish, ms + 200); a.finished.then(finish, () => { clearTimeout(t); resolve(); }); };
      const wait = this._still || document.hidden ? 0 : Math.max(0, min - (performance.now() - this._shownAt));
      this._hideTimer = setTimeout(() => {
        if (this._leaving !== token) return resolve();
        this._root.classList.add('full');
        const iris = !document.hidden && !this._seeThrough && this.hasAttribute('overlay') && !this._still && this._art && irisReady();
        if (!iris) {
          const a = this._root.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
          if (a && !document.hidden) after(a, 220); else finish();
          return;
        }
        const m = this._root.querySelector('.mark').getBoundingClientRect(), r = this._root.getBoundingClientRect(), [wx, wy] = this._art.window;
        const x = m.left - r.left + m.width * wx / this._art.box, y = m.top - r.top + m.height * wy / this._art.box;
        const reach = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4;
        this._root.style.setProperty('--ix', x + 'px'); this._root.style.setProperty('--iy', y + 'px');
        this._root.classList.add('iris');
        const a = this._root.animate([{ '--qs-iris': 0 }, { '--qs-iris': reach }], { duration: 620, delay: 120, easing: 'cubic-bezier(.7,0,.6,1)', fill: 'both' });
        after(a, 740);
      }, wait);
    });
    return token.done;
  }
}

let iris = null;
function irisReady() {
  if (iris !== null) return iris;
  try { CSS.registerProperty({ name: '--qs-iris', syntax: '<number>', inherits: true, initialValue: '0' }); iris = true; }
  catch (e) { iris = e.name === 'InvalidModificationError'; }
  return iris;
}

/* ---------- one shared full-screen loader ---------- */
let shared = null, jobs = 0;
const ATTRS = { season: 'season', theme: 'theme', label: 'label', size: 'size', background: 'background', effects: 'effects', logo: 'logo', progress: 'progress', minDuration: 'min-duration' };
const QuickSenseLoader = {
  show(opts = {}) {
    if (!isBrowser) return null;
    if (!shared) { shared = document.createElement('qs-loader'); shared.setAttribute('overlay', ''); }
    for (const k in ATTRS) opts[k] == null ? shared.removeAttribute(ATTRS[k]) : shared.setAttribute(ATTRS[k], opts[k]);
    if (!shared.isConnected) { shared.hidden = false; (document.body || document.documentElement).append(shared); } else shared.show();
    return shared;
  },
  hide: () => (shared ? shared.hide() : Promise.resolve()),
  progress(value) { shared?.setAttribute('progress', value); },
  /** Shows the loader until the promise settles; overlapping calls share it. */
  async wrap(work, opts) {
    jobs++; if (jobs === 1) this.show(opts);
    try { return await (typeof work === 'function' ? work() : work); }
    finally { if (--jobs === 0) await this.hide(); }
  },
  configure(opts) { Object.assign(config, opts); if (isBrowser) document.querySelectorAll('qs-loader:not([hidden])').forEach((l) => l._root && l._start()); return this; },
  addSeason(name, def) { delete seasons[name]; seasons[name] = def; return this; },
  seasonFor: (date = new Date()) => seasonFor(date, config.festivals !== 'off'),
  get seasons() { return Object.keys(seasons); },
};

if (isBrowser) {
  const tag = document.currentScript;
  Object.assign(config, window.QuickSenseLoaderConfig);
  for (const k of ['season', 'festivals', 'theme', 'size', 'background', 'effects', 'text', 'logo', 'progress']) if (tag?.dataset[k] !== undefined) config[k] = tag.dataset[k];
  for (const k of ['minDuration', 'maxDuration']) if (+tag?.dataset[k] >= 0 && tag.dataset[k] !== '') config[k] = +tag.dataset[k];
  if (!customElements.get('qs-loader')) customElements.define('qs-loader', QsLoader);
  // data-auto: cover the page until it has loaded. data-auto="manual": until QuickSenseLoader.hide()
  if (tag && 'auto' in tag.dataset && document.readyState !== 'complete') {
    QuickSenseLoader.show();
    const stop = config.progress === 'page' ? trackPage() : () => {};
    const done = () => { stop(); QuickSenseLoader.hide(); };
    if (tag.dataset.auto !== 'manual') addEventListener('load', done, { once: true });
    setTimeout(done, config.maxDuration); // a stuck image must never trap the visitor
  }
}

/** Page progress from what the browser really reports: HTML parsed, then images finished. */
function trackPage() {
  let best = 0;
  const tick = () => {
    const imgs = [...document.images].filter((i) => i.loading !== 'lazy');
    const ready = document.readyState === 'loading' ? .1 : .4 + .55 * (imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1);
    best = Math.max(best, Math.round(ready * 100));
    QuickSenseLoader.progress(best);
  };
  tick();
  const timer = setInterval(tick, 120);
  return () => { clearInterval(timer); QuickSenseLoader.progress(100); };
}

export { QuickSenseLoader, QsLoader };
export default QuickSenseLoader;
