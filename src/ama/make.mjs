/**
 * 把 data/ 裡的每一場算成網頁，放進 out/。這支放在檔案包的最外層執行：node make.mjs
 * 資料有缺就說是哪個檔的哪一格，那一頁先不產，其他頁照常。
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isOpen, isReplay, problems, render } from './template/page.mjs';
import { shoot } from './template/card.mjs';

/** 這些頁面放上站之後的網址開頭，最後要有斜線。搜尋引擎和分享縮圖都靠它，換位置就改這一行再重跑。 */
const SITE = 'https://www.agentcrew.cc/ama/';
const TERMS = 'https://www.agentcrew.cc/terms';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SIDE = 'dustin';
const FONT = 'cablate-black-900.woff2';
const at = (...parts) => join(ROOT, ...parts);
const esc = (text) => String(text).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const FRAME = `
*,*::before,*::after{box-sizing:border-box}
html{--font-sans:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang TC','Microsoft JhengHei','Noto Sans TC',sans-serif;scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:#111;font-family:var(--font-sans);line-height:1.7}
a{color:inherit;text-decoration:none}
button{font:inherit;cursor:pointer}
img,video,svg{display:block;max-width:100%}
.site-top,.site-end{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem 1.8rem;width:min(100%,76rem);margin-inline:auto;padding:.5rem clamp(1.5rem,5vw,4rem)}
.site-top a,.site-end a{display:inline-flex;align-items:center;min-height:2.75rem;font-weight:700}
.site-end{padding-block:1.4rem 2rem}
.site-end a{text-decoration:underline;text-underline-offset:.3em}
.site-top a:focus-visible,.site-end a:focus-visible{outline:3px solid #111;outline-offset:3px}
@media (max-width:56rem){.site-end{padding-bottom:6.5rem}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;

/** 資料裡提到的圖片和影片檔名 */
const filesIn = (data) => [...new Set([...JSON.stringify(data).matchAll(/"([^"/\\]+\.(?:webp|png|jpe?g|mp4))"/g)].map(([, name]) => name))];

function readJson(name) {
  try {
    return { data: JSON.parse(readFileSync(at('data', name), 'utf8')) };
  } catch (error) {
    return { missing: [`檔案格式壞了，多半是少了逗號或引號（${error.message}）`] };
  }
}

function check(name, { data, missing }, taken) {
  if (missing) return missing;
  if (data.slug !== name.replace(/\.json$/, '')) return [`slug：要跟檔名一樣，檔名是 ${name}，slug 填的是 ${data.slug ?? '（沒填）'}`];
  try {
    const found = problems(data, (file) => existsSync(at('assets', file)));
    if (taken.has(data.number)) found.push(`number：第 ${data.number} 場已經是 ${taken.get(data.number)} 了`);
    taken.set(data.number, name);
    return found;
  } catch (error) {
    const main = data.replay ? 'replay' : 'session';
    if (typeof data[main]?.price !== 'number') return [`${main}.price：價格沒填，要填數字`];
    return [`有一格整個不見或填成 null，檢查到一半停住。拿 1230.json 或 1223.json 對照，把少掉的那一格補回來（${error.message}）`];
  }
}

function html(item, page, { common, styles, script, image, font }) {
  const url = SITE + item.slug;
  const absolute = (value) => new URL(value, SITE).href;
  const graph = { ...page.graph, url };
  for (const key of ['thumbnailUrl', 'contentUrl']) if (graph[key]) graph[key] = absolute(graph[key]);
  if (image && !isReplay(item)) graph.image = absolute(image);
  const faq = { '@type': 'FAQPage', mainEntity: page.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [graph, faq] }).replaceAll('<', '\\u003c');
  const og = [['og:type', 'website'], ['og:locale', 'zh_TW'], ['og:site_name', 'AgentCrew Academy'], ['og:title', page.title], ['og:description', page.description], ['og:url', url],
    ...(image ? [['og:image', absolute(image)], ['og:image:width', 1200], ['og:image:height', 630], ['og:image:alt', page.title]] : [])];
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${esc(url)}">
${og.map(([name, value]) => `<meta property="${name}" content="${esc(value)}">`).join('\n')}
<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<script type="application/ld+json">${json}</script>
<style>${FRAME}${styles.replace(/url\('[^']*cablate-black[^']*'\)/, () => `url('${font}')`)}</style>
</head>
<body>
<header class="site-top"><a href="https://www.agentcrew.cc/">AgentCrew Academy</a></header>
<main>${page.body}</main>
<footer class="site-end"><a href="mailto:${esc(common.support)}">${esc(common.support)}</a><a href="${TERMS}">服務條款</a></footer>
<script>${script}</script>
</body>
</html>
`;
}

/** subset：縮字型的函式，沒給就找有沒有裝 subset-font。回傳有沒有全部做成。 */
export async function make({ subset, now = Date.now(), say = console.log } = {}) {
  const shared = readJson('common.json');
  if (shared.missing) return say(`✗ data/common.json：${shared.missing[0]}`), false;
  const common = shared.data;
  const site = common.sides[SIDE];
  const photos = filesIn(common.hosts);
  const lost = photos.filter((file) => !existsSync(at('assets', file)));
  if (lost.length) return say(`✗ assets/ 裡少了兩位主持人的照片：${lost.join('、')}`), false;

  mkdirSync(at('out', 'assets'), { recursive: true });
  const items = [];
  const taken = new Map();
  let blocked = 0;
  for (const name of readdirSync(at('data')).filter((file) => file.endsWith('.json') && file !== 'common.json').sort()) {
    const file = readJson(name);
    const missing = check(name, file, taken);
    if (!missing.length) { items.push(file.data); continue; }
    blocked += 1;
    const old = name.replace(/\.json$/, '.html');
    say(`✗ data/${name} 還沒填好，這一頁先不產：\n${missing.map((line) => `  - ${line}`).join('\n')}${existsSync(at('out', old)) ? `\n  out/${old} 還是上一次的舊版，先不要放上站` : ''}`);
  }

  items.sort((a, b) => Date.parse(b.start) - Date.parse(a.start));
  const latest = items.find(isReplay) ?? null;
  const next = items.filter((item) => isOpen(item, now)).at(-1) ?? null;
  const styles = readFileSync(at('template', 'style.css'), 'utf8');
  const script = readFileSync(at('template', 'run.js'), 'utf8');

  for (const file of new Set([...photos, ...items.flatMap(filesIn)])) copyFileSync(at('assets', file), at('out', 'assets', file));

  let noCard = '';
  for (const { slug, ...rest } of items) {
    if (noCard) break;
    try {
      shoot({ item: { slug, ...rest }, common, side: SIDE, images: at('assets'), css: [at('template', 'style.css')], font: at('template', 'NotoSansTC-Black.woff2'), out: at('out', 'assets', `og-${slug}.png`) });
    } catch (error) {
      noCard = error.message.split('\n')[0];
    }
  }

  const build = (font) => items.map((item) => {
    const card = `og-${item.slug}.png`;
    const page = render(item, { common, side: SIDE, next, latest, now });
    return [`${item.slug}.html`, html(item, page, { common, styles, script, font, image: existsSync(at('out', 'assets', card)) ? site.images + card : '' })];
  });

  // 字型只留頁面用到的字；沒重產的舊頁面也算進去，才不會缺字
  const fresh = items.map((item) => `${item.slug}.html`);
  const kept = readdirSync(at('out')).filter((file) => file.endsWith('.html') && !fresh.includes(file)).map((file) => readFileSync(at('out', file), 'utf8'));
  const letters = [...new Set([...build('').map(([, text]) => text), ...kept, '0123456789abcdef'].join(''))].sort().join('');
  subset ??= await import('subset-font').then((module) => module.default, () => null);
  const full = readFileSync(at('template', 'NotoSansTC-Black.woff2'));
  const font = subset ? await subset(full, letters, { targetFormat: 'woff2' }) : full;
  writeFileSync(at('out', 'assets', FONT), font);
  const version = createHash('sha256').update(font).digest('hex').slice(0, 8);

  for (const [name, text] of build(`${site.images}${FONT}?v=${version}`)) {
    writeFileSync(at('out', name), text);
    say(`✓ out/${name}（${isReplay(items.find((item) => `${item.slug}.html` === name)) ? '回放頁' : '報名頁'}）`);
  }
  if (!subset) say(`提醒：沒裝 subset-font，先用整套字型（${(full.length / 1e6).toFixed(1)} MB），頁面會開得慢。跑一次 npm install 再重做就會變小。`);
  if (noCard) say(`提醒：這次沒拍分享縮圖，out/assets/ 裡原本有的就先沿用（${noCard}）`);
  return blocked === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = (await make()) ? 0 : 1;
