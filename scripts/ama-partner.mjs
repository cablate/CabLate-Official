/**
 * 組出給合作夥伴的 AMA 頁模板檔案包，並先把每一頁產好。
 * 用法：node scripts/ama-partner.mjs [輸出資料夾]    改了模板或資料就重跑一次，同名檔會覆蓋，不刪任何檔。
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import subsetFont from 'subset-font';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACK = resolve(process.argv[2] ?? 'D:/CabLate/desks/經營/projects/AgentCrew/交付/AMA頁模板');
const from = (...parts) => join(REPO, ...parts);
const read = (...parts) => readFileSync(from(...parts), 'utf8');
const written = new Set();
const place = (name) => { const path = join(PACK, name); mkdirSync(dirname(path), { recursive: true }); written.add(name); return path; };
const write = (name, text) => writeFileSync(place(name), text);
const copy = (source, name) => copyFileSync(from(source), place(name));

copy('src/ama/make.mjs', 'make.mjs');
copy('src/ama/先讀我.md', '先讀我.md');
write('package.json', `${JSON.stringify({ name: 'ama-pages', private: true, type: 'module', engines: { node: '>=18' }, scripts: { make: 'node make.mjs' }, dependencies: { 'subset-font': JSON.parse(read('package.json')).dependencies['subset-font'] } }, null, 2)}\n`);

copy('src/ama/page.mjs', 'template/page.mjs');
copy('src/ama/run.js', 'template/run.js');
// card.mjs 最後那段「直接執行」只適用這個 repo 的資料夾，檔案包裡由 make.mjs 呼叫
const [card, cli] = read('src/ama/card.mjs').split(/^if \(process\.argv\[1\]/m);
if (!cli || !card.includes('export function shoot')) throw new Error('src/ama/card.mjs 的結構變了，回來改這支怎麼拆');
write('template/card.mjs', `${card.replace(/^ \* 用法：.*$/m, ' * 由 make.mjs 呼叫，改了大標、日期重跑 make 就會重拍。').trimEnd()}\n`);
write('template/style.css', ['src/styles/books.css', 'src/styles/ama.css', 'src/ama/single.css'].map((file) => read(file).trimEnd()).join('\n\n') + '\n');
copy('assets/fonts/NotoSansTC-Black.woff2', 'template/NotoSansTC-Black.woff2');
// repo 裡只有 Serif 那份授權；條文相同，著作權那行換成 Noto Sans TC 字型檔裡寫的
const license = read('assets/fonts/NotoSerifTC-OFL.txt');
if (!/^Copyright .*$/m.test(license)) throw new Error('找不到授權文字裡的著作權那一行');
write('template/NotoSansTC-OFL.txt', license.replace(/^Copyright .*$/m, "Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'."));

const names = readdirSync(from('src/ama/data')).filter((file) => file.endsWith('.json'));
const common = JSON.parse(read('src/ama/data/common.json'));
delete common.sides.cab; // 只有 Cab 的網站用得到，裡面有他的追蹤參數
write('data/common.json', `${JSON.stringify(common, null, 2)}\n`);
const sessions = names.filter((file) => file !== 'common.json');
for (const file of sessions) copy(`src/ama/data/${file}`, `data/${file}`);

const used = new Set([...[JSON.stringify(common.hosts), ...sessions.map((file) => read('src/ama/data', file))].join('\n').matchAll(/"([^"/\\]+\.(?:webp|png|jpe?g|mp4))"/g)].map(([, name]) => name));
for (const name of used) copy(`public/${name.endsWith('.mp4') ? 'videos' : 'images/ama'}/${name}`, `assets/${name}`);

const { make } = await import(pathToFileURL(join(PACK, 'make.mjs')).href);
const done = await make({ subset: subsetFont });

const walk = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.name === 'node_modules' ? [] : entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)]));
const files = walk(PACK);
const expected = new Set([...written, 'out/assets/cablate-black-900.woff2', ...[...used].map((name) => `out/assets/${name}`), ...sessions.flatMap((file) => [`out/${file.replace('.json', '.html')}`, `out/assets/og-${file.replace('.json', '.png')}`])]);

// 交出去之前的最後一關：不能帶出本機路徑、追蹤參數、金鑰、發文者的帳號（原文連結除外）
const texts = files.filter((file) => /\.(md|json|mjs|js|css|html|txt)$/.test(file)).map((file) => [relative(PACK, file).replaceAll('\\', '/'), readFileSync(file, 'utf8')]);
const handles = [...new Set(texts.flatMap(([, text]) => [...text.matchAll(/threads\.com\/@([\w.]+)/g)].map(([, handle]) => handle)))];
const secret = /[CD]:[\\/]+(?:Users|CabLate)|utm_source=cablate|scratchpad|sk-[\w-]{16,}|AIza[\w-]{20,}|gh[pousr]_\w{20,}|-----BEGIN/i;
const leaks = texts.flatMap(([name, text]) => {
  const rest = text.replace(/https:\/\/www\.threads\.com\/@[^\s"<]+/g, '');
  return [secret.exec(text)?.[0], /cablate\.com[^"'\s]*(?:buy|register|checkout)/.exec(text)?.[0], ...handles.filter((handle) => rest.includes(handle))].filter(Boolean).map((hit) => `${name}：${hit}`);
});
if (leaks.length) console.log(`✗ 檔案包裡有不該交出去的東西：\n${leaks.map((leak) => `  - ${leak}`).join('\n')}`);
const extra = files.map((file) => relative(PACK, file).replaceAll('\\', '/')).filter((name) => !expected.has(name));
if (extra.length) console.log(`提醒：這些檔不是這次產的，用不到就自己刪：${extra.join('、')}`);
console.log(`${done && !leaks.length ? '✓ 檔案包好了' : '✗ 檔案包還不能交'}：${PACK}（${files.length} 個檔，${(files.reduce((sum, file) => sum + statSync(file).size, 0) / 1e6).toFixed(1)} MB）`);
process.exitCode = done && !leaks.length ? 0 : 1;
