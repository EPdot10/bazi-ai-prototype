// Copies only the Noto Serif SC chunks needed for the CJK characters used in the source,
// and rewrites public/fonts/fonts.css. Run after adding Chinese copy: node scripts/build-fonts.mjs
import { copyFileSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const PKG = join(ROOT, 'node_modules/@fontsource/noto-serif-sc');
const OUT = join(ROOT, 'public/fonts');

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, acc);
    else if (/\.(tsx?|mjs)$/.test(name)) acc.push(path);
  }
  return acc;
}

const used = new Set();
for (const file of ['app', 'components', 'lib'].flatMap((d) => walk(join(ROOT, d)))) {
  for (const ch of readFileSync(file, 'utf8')) if (/[　-鿿＀-￯]/.test(ch)) used.add(ch.codePointAt(0));
}

function ranges(text) {
  return text.split(',').map((r) => {
    const [a, b] = r.trim().replace(/^U\+/i, '').split('-');
    return [parseInt(a, 16), parseInt(b ?? a, 16)];
  });
}

const keep = [];
const files = new Set();
for (const weight of [500, 700]) {
  const css = readFileSync(join(PKG, `${weight}.css`), 'utf8');
  for (const block of css.split('@font-face').slice(1)) {
    const file = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!file || !range) continue;
    const r = ranges(range);
    if (![...used].some((cp) => r.some(([a, b]) => cp >= a && cp <= b))) continue;
    files.add(file);
    keep.push(`@font-face { font-family: 'Noto Serif SC'; font-style: normal; font-display: swap; font-weight: ${weight}; src: url('/fonts/${file}') format('woff2'); unicode-range: ${range.trim()}; }`);
  }
}

const current = readFileSync(join(OUT, 'fonts.css'), 'utf8');
const latin = current.split('\n').filter((line) => line.includes('@font-face') && !line.includes('Noto Serif SC'));
for (const name of readdirSync(OUT)) {
  if (name.startsWith('noto-serif-sc-') && !files.has(name)) unlinkSync(join(OUT, name));
}
for (const file of files) copyFileSync(join(PKG, 'files', file), join(OUT, file));
writeFileSync(join(OUT, 'fonts.css'), [...latin, ...keep].join('\n') + '\n');
console.log(`${used.size} CJK characters → ${files.size} font files`);
