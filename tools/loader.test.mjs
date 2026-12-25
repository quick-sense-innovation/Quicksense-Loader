import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import loader from '../dist/quicksense-loader.mjs';

const on = (m, d) => loader.seasonFor(new Date(2027, m - 1, d, 12));
test('season changes on the right days', () => {
  for (const [m, d, s] of [[11, 14, 'autumn'], [11, 15, 'winter'], [1, 1, 'winter'], [2, 14, 'winter'], [2, 15, 'spring'], [2, 29, 'spring'], [4, 1, 'summer'], [7, 1, 'monsoon'], [10, 1, 'autumn']]) assert.equal(on(m, d), s, `${d}/${m}`);
});
test('every day of the year has a season', () => {
  for (let i = 0; i < 365; i++) assert.notEqual(loader.seasonFor(new Date(2027, 0, 1 + i, 12)), 'original');
});
test('a festival beats the season it falls in', () => {
  loader.addSeason('test-festival', { logo: '/x.png', from: '10-25', to: '11-10', bg: '#fff' });
  assert.equal(on(11, 1), 'test-festival'); assert.equal(on(11, 11), 'autumn');
});
test('safe to use on a server', async () => { assert.equal(loader.show(), null); await loader.hide(); });
test('every file named in package.json exists', () => {
  const p = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  for (const e of Object.values(p.exports)) for (const f of typeof e === 'string' ? [e] : Object.values(e)) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
});
test('installing from GitHub stays light', () => {
  // npm installs all dev tools on every website if a git package has one of these scripts
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  for (const s of ['build', 'prepare', 'prepack', 'install', 'preinstall', 'postinstall']) assert.ok(!(s in scripts), s);
});
