/**
 * Fails when the JavaScript the browser must load before the app starts is
 * over budget. Lazy-loaded chunks and the lint worker are not counted.
 *   node bench/bundle-size.ts        (after npm run build)
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const BUDGET_KB = 150;
const dist = path.resolve('apps/web/dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const entries = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="\/?(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
if (entries.length === 0) throw new Error('No JavaScript found in apps/web/dist/index.html. Run npm run build first.');

let total = 0;
for (const file of entries) {
  const gz = zlib.gzipSync(fs.readFileSync(path.join(dist, file))).length;
  total += gz;
  console.log(`${file}  ${(gz / 1024).toFixed(1)} KB gzip`);
}
const kb = total / 1024;
console.log(`Initial JavaScript: ${kb.toFixed(1)} KB gzip (budget ${BUDGET_KB} KB)`);
if (kb > BUDGET_KB) {
  console.error(`Over budget by ${(kb - BUDGET_KB).toFixed(1)} KB.`);
  process.exit(1);
}
