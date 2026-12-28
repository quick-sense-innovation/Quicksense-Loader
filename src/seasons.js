import art from './assets.generated.js';

/** Artwork geometry, in the pixel units of each source logo. */
const ORIGINAL_ART = {
  ...art.original, box: 499, shift: 3,
  cordImage: art.original.cord, cord: 'M196 384C198 426 230 456 268 456C322 456 345 417 392 417C420 417 442 428 460 446', cordWidth: 46, pulse: 7,
  panes: [[170, 78, 20, 17], [195, 78, 20, 17], [170, 95, 20, 17], [195, 95, 20, 17]],
  window: [193, 95], joint: [196, 217, 86], arcs: [193, 120, 142],
};
const WINTER_ART = {
  ...art.winter, box: 1254, shift: 2,
  cordImage: art.winter.cord, cord: 'M386 985C388 1100 470 1172 590 1165C745 1156 800 1062 960 1046C1045 1040 1100 1072 1150 1125', cordWidth: 190, pulse: 17,
  panes: [[354, 304, 54, 50], [422, 304, 54, 50], [354, 362, 54, 50], [422, 362, 54, 50]],
  window: [415, 358], joint: [415, 600, 250], arcs: [415, 400, 385],
};

const NEWYEAR_ART = {
  ...art.newyear, box: 1254, shift: 1,
  cordImage: art.newyear.cord, cord: 'M568 1040C566 1110 592 1160 655 1160C770 1160 800 1010 925 1010C965 1010 995 1026 1022 1052', cordWidth: 130, pulse: 17,
  panes: [[518, 366, 56, 52], [586, 366, 56, 52], [518, 420, 56, 52], [586, 420, 56, 52]],
  window: [580, 418], joint: [578, 698, 222],
  // the logo's own fireworks and stars: [layer, left, top, right, bottom, centre x, centre y]
  sky: [
    ['fire', 180, 240, 445, 505, 340, 392], ['fire', 775, 510, 1020, 745, 888, 628],
    ['stars', 380, 195, 458, 278, 419, 237], ['stars', 284, 555, 360, 636, 322, 596], ['stars', 826, 720, 886, 782, 856, 751],
  ],
  // each rocket leaves the plug and ends where its firework opens
  rockets: ['M268 930C150 830 150 560 340 392', 'M822 900C950 860 985 740 888 628'],
};

const SUMMER_ART = {
  ...art.summer, box: 1254, shift: -1,
  cordImage: art.summer.cord, cord: 'M521 1040C524 1112 568 1150 635 1150C765 1150 815 990 960 990C1012 988 1056 1008 1100 1056', cordWidth: 130, pulse: 18,
  panes: [[465, 354, 54, 50], [534, 354, 54, 50], [465, 415, 54, 52], [534, 415, 54, 52]],
  window: [527, 413], joint: [525, 692, 222],
  // the sun and its five rays, then the two leaves on the cord: [layer, left, top, right, bottom, pivot x, pivot y]
  sky: [
    ['sun', 795, 750, 1035, 895, 915, 890],
    ['ray', 755, 768, 824, 816, 915, 890], ['ray', 806, 696, 872, 772, 915, 890], ['ray', 894, 664, 934, 756, 915, 890], ['ray', 956, 686, 1018, 766, 915, 890], ['ray', 1003, 744, 1072, 794, 915, 890],
    ['leaf', 730, 885, 893, 990, 890, 968], ['leaf', 893, 830, 1095, 990, 905, 964],
  ],
  // sunlight behind the sun: [centre x, centre y, radius]
  light: [915, 850, 250],
};

const MONSOON_ART = {
  ...art.monsoon, box: 1060, shift: 0,
  cordImage: art.monsoon.cord, cord: 'M466 910C470 960 503 986 554 986C663 986 708 858 823 858C863 858 893 870 930 908', cordWidth: 95, pulse: 12,
  panes: [[424, 398, 38, 37], [476, 398, 39, 37], [424, 444, 38, 39], [476, 444, 39, 39]],
  window: [469, 440], joint: [469, 651, 168],
  // three drops: [layer, left, top, right, bottom, pivot x, pivot y, fall to the cord in % of the logo]
  sky: [['drop', 676, 220, 742, 325, 727, 230, 52], ['drop', 735, 285, 790, 374, 776, 294, 45], ['drop', 662, 344, 733, 450, 718, 354, 40]],
  // where those drops hit the cord
  splash: [[712, 868], [762, 846], [700, 876]],
  // top edge of the umbrella: rain stops here, so the house stays dry
  canopy: [[132, 420], [168, 320], [223, 220], [288, 145], [348, 104], [438, 82], [518, 75], [618, 85], [708, 125], [786, 200]],
  // drops the umbrella shakes off: [x, y, direction x, direction y]
  fling: [[140, 390, -1, -.15], [208, 220, -.9, -.6], [328, 95, -.45, -1], [518, 65, .2, -1], [678, 95, .7, -.85], [795, 190, 1, -.35]],
};

const REPUBLIC_ART = {
  ...art.republicday, box: 500, shift: 0,
  cordImage: art.republicday.cord, cord: 'M171 452C174 474 195 486 223 486C291 486 323 430 361 404C391 385 436 382 465 410', cordWidth: 54, pulse: 6.5,
  panes: [[147, 105, 26, 24], [180, 105, 26, 24], [147, 136, 26, 25], [180, 136, 26, 25]],
  window: [177, 133], joint: [177, 289, 120],
  // the three brush strokes behind the house, in painting order: [path, width]
  strokes: [['M190 70C250 20 340 0 480 78', 84], ['M268 126C320 86 400 66 474 104', 56], ['M286 204C320 150 400 110 486 152', 84]],
  // the way the ribbon wraps round the plug
  wrap: ['M288 249C340 240 366 252 356 290C346 345 270 360 216 366C130 380 40 396 28 484', 118],
  // Ashok Chakra: [centre x, centre y, radius]
  chakra: [216.25, 362.7, 51.6],
};

/**
 * One entry per season. `art` is the logo, everything else is mood.
 *   from / to   : 'MM-DD' every year, or 'YYYY-MM-DD' for one time only; inclusive, used by season="auto"
 *   festival    : true = a website can switch it off with festivals="off"
 *   bg / bgDark : only used with background="season"; normally the site's own background stays
 *   particle    : snow | petal | rain | shower (rain that stops at the logo's umbrella) | leaf | ember | confetti | mote | none
 *   scene       : optional extra behind the logo: sun | puddle
 * New seasonal logo? Swap `art`, or use { logo: 'https://.../diwali.png' }.
 */
export const seasons = {
  original: { art: ORIGINAL_ART, bg: '#F5FAEE', bgDark: '#0C1D12', particle: 'none' },
  winter:   { art: WINTER_ART, from: '11-15', to: '02-14', bg: '#DFECF6', bgDark: '#0E2032', particle: 'snow', colors: ['#5B9DC4', '#8DBEDB', '#A9CFE4'], colorsDark: ['#CFE6F5', '#8DBEDB', '#FFFFFF'] },
  spring:   { art: ORIGINAL_ART, from: '02-15', to: '03-31', bg: '#EDF7E6', bgDark: '#10231A', particle: 'petal', colors: ['#F29BB4', '#F7BDCB', '#E9789A'] },
  summer:   { art: SUMMER_ART, from: '04-01', to: '06-30', bg: '#FFF3C4', bgDark: '#2A2008', particle: 'mote', colors: ['#F5A800', '#FFC62E', '#A9CF1B'], colorsDark: ['#FFD25A', '#FFE9A3', '#C4EE3F'], accent: '#B06F00', accentDark: '#FFD25A' },
  monsoon:  { art: MONSOON_ART, from: '07-01', to: '09-30', bg: '#D7E7EA', bgDark: '#0F2229', particle: 'shower', colors: ['#3E9BD0', '#6DB6DC', '#5AA7C8'], colorsDark: ['#7CC8F2', '#A9DCF7', '#5FB2E0'], accent: '#1676AD', accentDark: '#6CC7F5' },
  autumn:   { art: ORIGINAL_ART, from: '10-01', to: '11-14', bg: '#FCEBD3', bgDark: '#28180B', particle: 'leaf', colors: ['#E07A1F', '#C9501C', '#EBA92B'] },
  // every year from 23 January to Beating Retreat on the 29th
  republicday: { art: REPUBLIC_ART, festival: true, from: '01-23', to: '01-29', bg: '#FFF6EA', bgDark: '#0B1A3A', particle: 'petal', colors: ['#FF8A1F', '#F7B52C', '#2E9E44'], colorsDark: ['#FF9A3C', '#FFFFFF', '#4DBF62'], accent: '#C75300', accentDark: '#FFB066' },
  // the hat says 2027, so this one carries full dates and never comes back with an old year on it
  newyear:  { art: NEWYEAR_ART, festival: true, from: '2026-12-26', to: '2027-01-07', bg: '#FFF4DA', bgDark: '#10231A', particle: 'confetti', colors: ['#D99A0B', '#C8201E', '#2C8A35'], colorsDark: ['#FFD25A', '#F0524B', '#7CC93F'], accent: '#B06F00', accentDark: '#FFD25A' },
};
export function seasonFor(date, festivals = true, table = seasons) {
  const today = String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  const full = date.getFullYear() + '-' + today;
  // Later entries win, so a festival added with addSeason() beats the season it falls in.
  let hit = 'original';
  for (const [name, s] of Object.entries(table)) {
    if (!s.from || !s.to || (s.festival && !festivals)) continue;
    const day = s.from.length > 5 ? full : today;
    if (s.from <= s.to ? day >= s.from && day <= s.to : day >= s.from || day <= s.to) hit = name;
  }
  return hit;
}
