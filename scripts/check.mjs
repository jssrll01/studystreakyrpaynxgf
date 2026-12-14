import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { transformSync } from 'esbuild';

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

let bad = 0;
for (const f of walk('src')) {
  const src = readFileSync(f, 'utf8');
  if (f.endsWith('.css')) {
    const o = (src.match(/{/g) || []).length;
    const c = (src.match(/}/g) || []).length;
    if (o !== c) { bad++; console.log('CSS BRACES', f, o, c); }
    continue;
  }
  try { transformSync(src, { loader: 'jsx' }); }
  catch (e) { bad++; console.log('SYNTAX', f, String(e.message).split('\n')[0]); }
}
try { JSON.parse(readFileSync('package.json', 'utf8')); }
catch (e) { bad++; console.log('BAD package.json'); }
const html = readFileSync('index.html', 'utf8');
if (/var\(--|user-select|\.btn/.test(html)) { bad++; console.log('STRAY CSS in index.html'); }
console.log(bad ? bad + ' problem file(s)' : 'All files OK');
