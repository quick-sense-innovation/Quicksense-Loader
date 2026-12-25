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

/**
 * One entry per season. `art` is the logo, everything else is mood.
 *   from / to   : 'MM-DD', inclusive, used by season="auto"
 *   bg / bgDark : only used with background="season"; normally the site's own background stays
 *   particle    : snow | petal | rain | leaf | ember | none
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
};
export function seasonFor(date, table = seasons) {
  const day = String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  // Later entries win, so a festival added with addSeason() beats the season it falls in.
  let hit = 'original';
  for (const [name, s] of Object.entries(table)) {
    if (!s.from || !s.to) continue;
    if (s.from <= s.to ? day >= s.from && day <= s.to : day >= s.from || day <= s.to) hit = name;
  }
  return hit;
}
