// Writes each heading font as a woff2 holding only the characters the built site can display.
// Text injected by scripts counts too, so every HTML and JS file in dist/ feeds the serif character set.
// The black sans is only used on the poster-style pages listed below, so it is fed by those pages alone.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import subsetFont from 'subset-font';

const FONTS = [
  { source: 'assets/fonts/NotoSerifTC-Bold.woff2', output: '/fonts/cablate-serif-700.woff2', maxBytes: 400 * 1024, uses: () => true },
  { source: 'assets/fonts/NotoSansTC-Black.woff2', output: '/fonts/cablate-black-900.woff2', maxBytes: 300 * 1024, uses: (path) => /^((index|404)\.html$|(books|ama|services|about|courses|expertise)[\\/])/.test(path) },
];

const dist = resolve(process.argv[2] ?? 'dist');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const files = walk(dist).filter((path) => /\.(html|js)$/.test(path));

for (const { source, output, maxBytes, uses } of FONTS) {
  const characters = new Set();
  for (const file of files.filter((path) => uses(relative(dist, path)))) {
    for (const character of readFileSync(file, 'utf8')) characters.add(character);
  }

  const font = await subsetFont(readFileSync(resolve(source)), [...characters].join(''), { targetFormat: 'woff2' });
  if (font.length > maxBytes) {
    throw new Error(`[subset-serif-font] ${output}: ${font.length} bytes exceeds the ${maxBytes} byte budget`);
  }

  const target = join(dist, output);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, font);
  console.log(`[subset-serif-font] ${characters.size} characters -> ${output} (${font.length} bytes)`);
}
