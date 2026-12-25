/**
 * 拍每一場的分享縮圖（貼連結時看到的那張，1200×630）。
 * 用法：node src/ama/card.mjs <場次，例如 1230>    改了大標、日期就重拍一次。
 * 用電腦裡現成的 Chrome 拍，不用另外安裝；Chrome 不在常見位置就設環境變數 CHROME。
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { render } from './page.mjs';

const CHROMES = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];

/** images、css、font 都給資料夾或檔案的路徑；out 是要存的 .jpg 或 .png */
export function shoot({ item, common, side, images, css, font, out }) {
  const chrome = CHROMES.find((path) => path && existsSync(path));
  if (!chrome) throw new Error('找不到 Chrome，請設環境變數 CHROME 指到 Chrome 的執行檔');
  const folder = mkdtempSync(join(tmpdir(), 'ama-card-'));
  const local = structuredClone(common);
  local.sides[side].images = `${pathToFileURL(resolve(images)).href}/`;
  const styles = css.map((file) => readFileSync(file, 'utf8')).join('\n').replace(/url\('[^']*cablate-black[^']*'\)/, `url('${pathToFileURL(resolve(font)).href}')`);
  const page = join(folder, 'card.html');
  writeFileSync(page, `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>*{box-sizing:border-box}html{--font-sans:'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif;font-family:var(--font-sans)}body{margin:0;overflow:hidden}${styles}</style>${render(item, { common: local, side }).card}</html>`);
  const shot = join(folder, 'card.png');
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', '--virtual-time-budget=6000', `--user-data-dir=${join(folder, 'profile')}`, '--window-size=1200,630', `--screenshot=${shot}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 45000 });
  const png = readFileSync(shot);
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  return out ? (writeFileSync(out, png), out) : png;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const slug = process.argv[2];
  if (!slug) throw new Error('用法：node src/ama/card.mjs <場次，例如 1230>');
  const { default: sharp } = await import('sharp');
  const json = (name) => JSON.parse(readFileSync(`src/ama/data/${name}.json`, 'utf8'));
  const png = shoot({ item: json(slug), common: json('common'), side: 'cab', images: 'public/images/ama', css: ['src/styles/books.css', 'src/styles/ama.css', 'src/ama/single.css'], font: 'assets/fonts/NotoSansTC-Black.woff2' });
  const out = `public/images/ama/og-${slug}.jpg`;
  await sharp(png).jpeg({ quality: 88 }).toFile(out);
  console.log(out);
}
