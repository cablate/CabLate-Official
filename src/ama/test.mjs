/**
 * AMA 單場頁模板的驗收：node --test src/ama/test.mjs
 * 每一項都同時放一份壞資料，確認檢查真的抓得到，不是怎樣都過。
 * 內容不寫死，跟著 data/ 走；改字、改價格不用改這裡。
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { isOpen, isReplay, nth, problems, render, when } from './page.mjs';

const folder = new URL('./data/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, folder), 'utf8'));
const common = read('common.json');
const all = readdirSync(folder).filter((name) => /^\d.*\.json$/.test(name)).map(read);
const old = all.find((item) => item.session);
const played = all.find((item) => item.replay);
assert.ok(old && played, 'data/ 裡至少要有一場留著 session、一場填好 replay，測試才有東西可以改');

const SIDES = ['cab', 'dustin'];
const change = (item, edit) => { const copy = structuredClone(item); edit(copy); return copy; };
const session = change(old, (item) => { item.replay = null; });
const MINUTE = 6e4;
const start = Date.parse(session.start);
const page = (item, side = 'cab', more = {}) => render(item, { common, side, latest: played, now: Date.parse(item.start) - 864e5, ...more });

const VOID = new Set(['img', 'br', 'wbr', 'input', 'source', 'meta', 'link', 'hr']);
/** 拿掉帶 hidden 的區塊，剩下的才是讀者看得到的 */
function visible(html) {
  let hidden = 0;
  let out = '';
  for (const [token, close, name, attributes] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>|[^<]+/g)) {
    const leaf = name && (VOID.has(name) || token.endsWith('/>'));
    if (hidden) {
      if (name && !leaf) hidden += close ? -1 : 1;
      continue;
    }
    if (name && !close && / hidden(?=\s|$)/.test(attributes)) { if (!leaf) hidden = 1; continue; }
    out += token;
  }
  assert.equal(hidden, 0, '標籤沒有成對關好');
  return out;
}
const text = (html) => html.replace(/<small\b[^>]*>/g, '\n').replace(/<\/?(?:i|em|small|span|mark|wbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, '\n').replaceAll('&nbsp;', ' ').replaceAll('\u00a0', ' ');
const see = (html) => text(visible(html));
const numbers = (html) => see(html).match(/NT\$[\d,]+|\d+\/\d+|\d+:\d{2}|\d+ *(?:位|分鐘|天|題)/g).sort();
const money = (value) => `NT$${value.toLocaleString('en-US')}`;

/** 舊場次的日期、價格、名額、主題、報名連結，還有哪些留在頁面上 */
const leftovers = (result, item) => {
  const everything = `${result.title}\n${result.description}\n${result.body}\n${text(result.body)}\n${JSON.stringify(result.graph)}\n${JSON.stringify(result.faq)}`;
  const has = (value) => new RegExp(`(?<![\\d,])${value.replace(/[$/.?]/g, '\\$&')}(?![\\d,])`).test(everything);
  return [when(item).md, item.start.slice(0, 10), money(item.session.price), `${item.session.seats} 位`, item.topic, item.session.register].filter(has);
};

const third = change(session, (item) => {
  Object.assign(item, { slug: '0115', number: 3, topic: '測試用的第三場主題', start: '2027-01-15T19:30:00+08:00', end: '2027-01-15T20:45:00+08:00' });
  Object.assign(item.session, { price: 2345, seats: 7, register: 'https://example.com/third/register' });
});

test('現有的每一場都填好了，兩邊都算得出來', () => {
  for (const item of all) {
    assert.deepEqual(problems(item), [], `${item.slug}.json`);
    for (const side of SIDES) assert.doesNotMatch(see(page(item, side).body), /undefined|NaN|\{[^}\n]*\}/, `${item.slug} ${side}`);
  }
});

test('1. 第三場：換成新日期、新星期、新價格，舊場次的都不見', () => {
  assert.deepEqual(problems(third), []);
  for (const side of SIDES) {
    const result = page(third, side);
    const shown = see(result.body);
    for (const value of ['1/15', '星期五', '19:30–20:45', '75 分鐘', 'NT$2,345', '7 位', '第三場', third.topic]) assert.ok(shown.includes(value), `${side} 少了 ${value}`);
    assert.ok(visible(result.body).includes(third.session.register), `${side} 沒有新的報名連結`);
    assert.deepEqual([result.graph.startDate, result.graph.offers.price], [third.start, 2345]);
    assert.deepEqual(leftovers(result, session), [], `${side} 還留著舊場次的資料`);
  }
  const { md } = when(session);
  const stale = change(third, (item) => { item.session.pitch = `${md} 見，${money(session.session.price)}`; });
  assert.deepEqual(leftovers(page(stale), session), [md, money(session.session.price)], '故意留下舊日期、舊價格，要抓得到');
});

const mustName = (item, edit, expected, exists) => {
  const broken = change(item, edit);
  let found;
  try { found = problems(broken, exists); } catch (error) { assert.fail(`應該說缺 ${expected}，結果檢查自己當掉：${error.message}`); }
  assert.ok(found.some((line) => line.includes(expected)), `應該指出 ${expected}，實際是 ${JSON.stringify(found)}`);
};

test('2. 拿掉必填的格子，會說是哪一格', async (t) => {
  assert.deepEqual([problems(session), problems(played)], [[], []], '沒動過的資料不能被擋');
  const cases = [
    ['報名價格', session, (item) => { delete item.session.price; }, 'session.price'],
    ['報名連結', session, (item) => { delete item.session.register; }, 'session.register'],
    ['名額', session, (item) => { delete item.session.seats; }, 'session.seats'],
    ['開始時間', session, (item) => { delete item.start; }, 'start'],
    ['回放價格', played, (item) => { delete item.replay.price; }, 'replay.price'],
    ['購買連結', played, (item) => { delete item.replay.buy; }, 'replay.buy'],
    ['兩個人先看什麼的那張圖', session, (item) => { delete item.session.looks.image; }, 'session.looks.image'],
    ...session.session.worry.scenes.map((_, index) => [`第 ${index + 1} 張情境圖`, session, (item) => { delete item.session.worry.scenes[index].image; }, `第 ${index + 1} 個情境的圖`]),
  ];
  for (const [name, item, edit, expected] of cases) await t.test(name, () => mustName(item, edit, expected));
  for (const { image } of session.session.worry.scenes) await t.test(`圖檔 ${image} 不存在`, () => mustName(session, () => {}, image, (file) => file !== image));
});

test('2. 放「待補」會被擋', async (t) => {
  const cases = [
    ['價格', (item) => { item.session.price = '待補'; }, 'session.price'],
    ['報名連結', (item) => { item.session.register = '待補'; }, 'session.register'],
    ['名額', (item) => { item.session.seats = '待補'; }, 'session.seats'],
    ['開始時間', (item) => { item.start = '待補'; }, 'start'],
    ['票上的一句話', (item) => { item.session.pitch = '待補'; }, '待補'],
  ];
  for (const [name, edit, expected] of cases) await t.test(name, () => mustName(session, edit, expected));
});

test('2. 打錯的 {欄位} 會被擋', async (t) => {
  assert.deepEqual(problems(change(session, (item) => { item.session.facts[0] = '{price} {seats} {date} {md}'; })), [], '打對的不能被擋');
  for (const key of ['{pirce}', '{Price}', '{價格}']) await t.test(key, () => mustName(session, (item) => { item.session.facts[0] = key; }, key));
});

/** 用假的頁面跑 run.js，看時間到了會不會換 */
function runInBrowser(closesAt, now) {
  const blocks = ['open', 'none'].map((amaState) => ({ dataset: { amaState }, hidden: amaState === 'none' }));
  const root = { dataset: { closesAt }, hasAttribute: () => false };
  class FakeDate extends Date { static now() { return now; } }
  vm.runInNewContext(readFileSync(new URL('./run.js', import.meta.url), 'utf8'), {
    Date: FakeDate, URLSearchParams, location: { search: '' }, setTimeout: () => {},
    document: { querySelector: (query) => (query === '[data-ama]' ? root : null), querySelectorAll: (query) => (query === '[data-ama-state]' ? blocks : []) },
  });
  return blocks.filter((block) => !block.hidden).map((block) => block.dataset.amaState);
}

test('3. 開始前一分鐘還能報名，開始那一刻就關', () => {
  assert.deepEqual([start - MINUTE, start, start + MINUTE].map((now) => isOpen(session, now)), [true, false, false]);
  for (const side of SIDES) {
    const { register } = session.session;
    const link = common.sides[side].page.replace('{slug}', played.slug);
    const before = page(session, side, { now: start - MINUTE }).body;
    const after = page(session, side, { now: start }).body;
    const replay = new RegExp(`class="buy[^"]*" href="${link}"[^>]*>[^<]*${nth(played)}回放`);
    assert.ok(visible(before).includes(register));
    assert.doesNotMatch(see(before), /報名已截止/);
    assert.ok(after.includes(register), '藏起來的按鈕還在原始碼裡，才證明下一行真的在看有沒有藏');
    assert.ok(!visible(after).includes(register), `${side} 開始後還看得到報名按鈕`);
    assert.ok(!see(after).includes('報名這場'), `${side} 開始後還寫著報名這場`);
    assert.match(see(after), /報名已截止/);
    assert.match(see(before), /報名後先填問卷/);
    assert.ok(!/報名後先填問卷|晚上，換你來問/.test(see(after).replace(/\s+/g, '')), `${side} 開始後還在叫人報名`);
    assert.match(visible(after), replay, `${side} 開始後沒有看回放的連結`);
    assert.doesNotMatch(visible(before), replay);
  }
  assert.deepEqual([start - MINUTE, start, start + MINUTE].map((now) => runInBrowser(session.start, now)), [['open'], ['none'], ['none']], '頁面早就產好，打開時也要照當下時間');
});

/** 用假的頁面跑 run.js，看連去 Dustin 站的網址變成什麼 */
function linksAfter(search, hrefs) {
  const links = hrefs.map((href) => ({ href }));
  vm.runInNewContext(readFileSync(new URL('./run.js', import.meta.url), 'utf8'), {
    URL, URLSearchParams, location: { search }, setTimeout: () => {},
    document: { querySelector: (query) => (query === '[data-ama]' ? { dataset: {}, hasAttribute: () => false } : null), querySelectorAll: (query) => (query.startsWith('a[href^="https://www.agentcrew.cc/"') ? links : []) },
  });
  return links.map((link) => link.href);
}

test('來源跟著帶去 Dustin 站：只收乾淨的 utm_content，其他參數不動', () => {
  const before = ['https://www.agentcrew.cc/a?utm_source=cablate&utm_medium=personal_site&utm_campaign=ama_1223_replay#buy'];
  assert.deepEqual(linksAfter('?utm_content=17901409689654626', before), ['https://www.agentcrew.cc/a?utm_source=cablate&utm_medium=personal_site&utm_campaign=ama_1223_replay&utm_content=17901409689654626#buy']);
  for (const bad of ['', '?utm_content=', '?utm_content=%3Cscript%3E', '?utm_content=a%20b', `?utm_content=${'1'.repeat(41)}`, '?utm_source=x']) assert.deepEqual(linksAfter(bad, before), before, bad);
});

test('回放頁每一題都有自己的錨點，文章才連得到那一題', () => {
  const { body } = page(played);
  assert.deepEqual([...body.matchAll(/<li id="q(\d+)">/g)].map(([, number]) => Number(number)), played.replay.chapters.list.map((_, index) => index + 1));
});

test('4. 兩邊的日期、時間、價格、名額、題目、分鐘數一樣', () => {
  for (const [item, key] of [[session, 'session'], [played, 'replay']]) {
    // 大標本來就可以不同，先換成同一份，其他數字就該一個不差
    const same = change(item, (copy) => { copy[key].hero.dustin = copy[key].hero.cab; });
    const [cab, dustin] = SIDES.map((side) => page(same, side).body);
    assert.ok(numbers(cab).length > 8);
    assert.deepEqual(numbers(dustin), numbers(cab));
    const other = change(same, (copy) => { copy[key].price += 1; });
    assert.notDeepEqual(numbers(page(other, 'dustin').body), numbers(cab), '只改一邊的價格，要比得出來');

    for (const side of SIDES) {
      const shown = see(page(item, side).body);
      assert.deepEqual([...new Set(shown.match(/NT\$[\d,]+/g))], [money(item[key].price)], `${side} 出現別的價格`);
      assert.ok(shown.includes(item.topic));
      for (const chapter of item.replay?.chapters.list ?? []) assert.ok(shown.includes(chapter.title.replaceAll('／', '')), `${side} 少了題目 ${chapter.title}`);
    }
    const title = (side) => text(/<h1[\s\S]*?<\/h1>/.exec(page(item, side).body)[0]);
    assert.ok(title('cab').indexOf('Cab') < title('cab').indexOf('Dustin') && title('dustin').indexOf('Dustin') < title('dustin').indexOf('Cab'), '各自的網站把自己排前面');
  }
});

test('5. 同一個檔填好 replay，就從報名頁變成回放頁', () => {
  const filled = change(session, (item) => { item.replay = structuredClone(played.replay); });
  assert.deepEqual([isReplay(session), isReplay(filled)], [false, true]);
  assert.deepEqual(problems(filled), []);
  mustName(filled, (item) => { delete item.replay.buy; }, 'replay.buy');
  for (const side of SIDES) {
    const [before, after] = [session, filled].map((item) => page(item, side));
    const buy = filled.replay.buy.split(/[?#]/)[0];
    assert.match(before.body, /data-ama="session"/);
    assert.match(after.body, /data-ama="replay"/);
    assert.deepEqual([before.graph['@type'], after.graph['@type']], ['Event', 'VideoObject']);
    assert.ok(visible(before.body).includes(session.session.register) && !before.body.includes(`href="${buy}`));
    assert.ok(visible(after.body).includes(`href="${buy}`) && !after.body.includes(session.session.register));
  }
});

test('6. 特殊字元會轉換，不會變成 HTML', () => {
  const nasty = '<b data-bad>&"';
  const skip = new Set(['slug', 'start', 'end', 'register', 'buy', 'url', 'image', 'video', 'poster', 'at', 'seo', 'note']);
  const poison = (value, key) => (skip.has(key) ? value : typeof value === 'string' ? value + nasty : Array.isArray(value) ? value.map((entry) => poison(entry)) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([name, entry]) => [name, poison(entry, name)])) : value);
  const escaped = '&lt;b data-bad&gt;&amp;&quot;';
  const local = { ...common, how: poison(common.how), faq: common.faq.map((entry) => ({ ...entry, q: entry.q + nasty, a: entry.a + nasty })) };
  for (const item of [session, played]) {
    for (const side of SIDES) {
      const { body, card } = render(poison(item), { common: local, side, latest: played, next: null, now: start - MINUTE });
      assert.ok(body.split(escaped).length > 20, '壞字元真的有放進去');
      assert.ok(!(body + card).includes('<b data-bad'), `${side} 有一格沒轉換：${/.{60}<b data-bad/s.exec(body + card)?.[0]}`);
      assert.ok(!(body + card).includes('&"'), `${side} 有一格的 & 或 " 沒轉換`);
    }
  }
});

test('7. 下一場已經過期，回放頁不會叫人去報名那一場', () => {
  for (const side of SIDES) {
    const link = `href="${common.sides[side].page.replace('{slug}', session.slug)}"`;
    const at = (now, next = session) => visible(page(played, side, { next, now }).body);
    const invites = (html) => html.includes(link) || text(html).includes(session.topic) || text(html).includes('看下一場');
    assert.ok(invites(at(start - MINUTE)), '還沒開始的時候要看得到');
    assert.ok(!invites(at(start)), `${side} 過期了還在推那一場`);
    assert.ok(!invites(at(start, null)));
    assert.match(page(played, side, { next: session, now: start - MINUTE }).body, new RegExp(`data-closes-at="${session.start.replace('+', '\\+')}"`), '頁面開著時要知道什麼時候該收');
  }
});
