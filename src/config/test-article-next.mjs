/**
 * 文章讀完接什麼的驗收：node --test src/config/test-article-next.mjs
 * 前半查設定，每一項都放一份壞資料；後半看 dist 裡建好的頁面，先 npx astro build 再跑。
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { isOpen } from '../ama/page.mjs';
import { articleNext } from './articleNext.ts';
import { articleNextProblems } from './articleNextCheck.ts';
import { DEFAULT_OFFER_SLUG, offers } from './offers.ts';

const root = new URL('../../', import.meta.url);
const at = (path) => new URL(path, root);
const articles = readdirSync(at('src/content/articles/'))
  .filter((name) => name.endsWith('.md') && !/^draft:\s*true/m.test(readFileSync(at(`src/content/articles/${name}`), 'utf8').split(/^---$/m)[1]))
  .map((name) => name.slice(0, -3));
const sessions = readdirSync(at('src/ama/data/')).filter((name) => /^\d.*\.json$/.test(name)).map((name) => JSON.parse(readFileSync(at(`src/ama/data/${name}`), 'utf8')));
const known = { articles, sessions, offers: offers.map((offer) => offer.slug) };
const check = (config) => articleNextProblems(config, known);

test('現在的設定：文章、題號、PDF 都對得到', () => {
  assert.deepEqual(check(articleNext), []);
});

test('填錯會被擋，而且說得出是哪裡', async (t) => {
  const played = sessions.find((item) => item.replay);
  const slug = articles[0];
  const good = { kind: 'replay', session: played.slug, question: 1, line: '一句話', body: '說明' };
  assert.deepEqual(check({ [slug]: good }), [], '填對的不能被擋');
  const cases = [
    ['文章 slug 打錯', { [`${slug}-x`]: good }, '沒有這篇'],
    ['題號 12', { [slug]: { ...good, question: 12 } }, 'question 是 12'],
    ['題號 0', { [slug]: { ...good, question: 0 } }, 'question 是 0'],
    ['沒寫哪一場', { [slug]: { ...good, session: undefined } }, 'session'],
    ['PDF 打錯', { [slug]: { gift: 'no-such-pdf' } }, 'gift「no-such-pdf」'],
    ['少了一句話', { [slug]: { ...good, line: '' } }, 'line'],
  ];
  for (const [name, config, expected] of cases) await t.test(name, () => assert.ok(check(config).some((line) => line.includes(expected)), JSON.stringify(check(config))));
});

test('建好的文章：有設定的才有小塊，PDF 是指定的那份', { skip: !existsSync(at('dist/articles/')) && '還沒有 dist，先跑 npx astro build' }, () => {
  for (const slug of articles) {
    const html = readFileSync(at(`dist/articles/${slug}/index.html`), 'utf8');
    const entry = articleNext[slug];
    const session = sessions.find((item) => item.slug === entry?.session);
    const blocks = html.match(/<section class="article-next"[\s\S]*?<\/section>/g) ?? [];
    assert.equal(blocks.length, entry?.kind === 'replay' || (entry?.kind === 'session' && isOpen(session)) ? 1 : 0, `${slug} 的小塊數量不對`);
    if (entry?.kind === 'replay') {
      const anchor = `q${entry.question}`;
      assert.ok(blocks[0].includes(`href="/ama/${entry.session}/#${anchor}"`), `${slug} 沒連到第 ${entry.question} 題`);
      assert.ok(readFileSync(at(`dist/ama/${entry.session}/index.html`), 'utf8').includes(`id="${anchor}"`), `回放頁沒有 #${anchor}`);
    }

    const end = html.slice(html.indexOf('<section class="article-end"'));
    const box = end.slice(0, end.indexOf('</section>'));
    const offer = offers.find((item) => item.slug === (entry?.gift ?? DEFAULT_OFFER_SLUG));
    assert.ok(box.includes(`免費下載${offer.name}`), `${slug} 文末框沒寫會拿到哪一份`);
    for (const other of offers) assert.equal(box.includes(other.file.href), other === offer, `${slug} 文末框的下載檔不對：${other.slug}`);
  }
});
