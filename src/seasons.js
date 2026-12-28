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

/**
 * One entry per season. `art` is the logo, everything else is mood.
 *   from / to   : 'MM-DD' every year, or 'YYYY-MM-DD' for one time only; inclusive, used by season="auto"
 *   festival    : true = a website can switch it off with festivals="off"
 *   bg / bgDark : only used with background="season"; normally the site's own background stays
 *   particle    : snow | petal | rain | leaf | ember | confetti | none
 *   scene       : optional extra behind the logo: sun | puddle
 * New seasonal logo? Swap `art`, or use { logo: 'https://.../diwali.png' }.
 */
export const seasons = {
  original: { art: ORIGINAL_ART, bg: '#F5FAEE', bgDark: '#0C1D12', particle: 'none' },
  winter:   { art: WINTER_ART, from: '11-15', to: '02-14', bg: '#DFECF6', bgDark: '#0E2032', particle: 'snow', colors: ['#5B9DC4', '#8DBEDB', '#A9CFE4'], colorsDark: ['#CFE6F5', '#8DBEDB', '#FFFFFF'] },
  spring:   { art: ORIGINAL_ART, from: '02-15', to: '03-31', bg: '#EDF7E6', bgDark: '#10231A', particle: 'petal', colors: ['#F29BB4', '#F7BDCB', '#E9789A'] },
  summer:   { art: ORIGINAL_ART, from: '04-01', to: '06-30', bg: '#FFF3C4', bgDark: '#2A2008', particle: 'none', scene: 'sun', colors: ['#FFC62E'] },
  monsoon:  { art: ORIGINAL_ART, from: '07-01', to: '09-30', bg: '#D7E7EA', bgDark: '#0F2229', particle: 'rain', scene: 'puddle', colors: ['#4F93A8', '#7FB4C4'] },
  autumn:   { art: ORIGINAL_ART, from: '10-01', to: '11-14', bg: '#FCEBD3', bgDark: '#28180B', particle: 'leaf', colors: ['#E07A1F', '#C9501C', '#EBA92B'] },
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
