// npm run bundle -> dist/
import { build } from 'esbuild';
import { copyFileSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const common = { entryPoints: ['src/index.js'], bundle: true, minify: true, target: 'es2020', legalComments: 'none' };
await Promise.all([
  build({ ...common, format: 'iife', globalName: '__qs', outfile: 'dist/quicksense-loader.js', footer: { js: 'window.QuickSenseLoader=__qs.QuickSenseLoader;' } }),
  build({ ...common, format: 'esm', outfile: 'dist/quicksense-loader.mjs' }),
]);
copyFileSync('src/index.d.ts', 'dist/quicksense-loader.d.ts');
copyFileSync('src/react.mjs', 'dist/react.mjs');
copyFileSync('src/react.d.ts', 'dist/react.d.ts');
for (const f of ['quicksense-loader.js', 'quicksense-loader.mjs']) { const b = readFileSync('dist/' + f); console.log(f, (b.length / 1024).toFixed(0) + ' KB,', (gzipSync(b).length / 1024).toFixed(0) + ' KB gzip'); }
