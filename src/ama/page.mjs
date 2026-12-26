/**
 * AMA 單場頁的模板，cablate.com 和 Dustin 的網站共用這一份，不依賴任何套件。
 * 一場一個檔（data/<場次>.json）、一個網址：還沒有回放是報名頁，填好 replay 就換成回放頁。
 * 日期、星期、時間都從 start／end 算，價格、名額、分鐘、天數只填一次，其他地方用 {price} {seats} {minutes} {days} {date} {md} 帶入。
 * 大標寫法跟賣書頁一樣：「／」換行，【 】裡的字變重點色。
 */

const KEYS = ['cab', 'dustin'];
const NUMBERS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const ICON = {
  arrow: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  play: '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>',
};

const esc = (text) => String(text).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
const join = (list, make) => list.map(make).join('');
const money = (value) => value.toLocaleString('en-US');

/** 內文只在詞和詞之間換行（配 .words 的 keep-all），數字和後面的單位不拆開 */
const segmenter = new Intl.Segmenter('zh-Hant', { granularity: 'word' });
const HAN = /^\p{Script=Han}+$/u;
const words = (text) => {
  const list = Array.from(segmenter.segment(text.replace(/(\d) (?=\p{Script=Han})/gu, '$1\u00a0')), ({ segment }) => segment);
  const html = list.map((word, index) => {
    const [last = '', next = ''] = [list[index - 1], list[index + 1]];
    // 單獨一個字多半是詞的一部分，跟著前後的字走；標點前只剩一個字也不換行
    const alone = word.length === 1 && (!HAN.test(next) || '的了嗎呢著過書裡上下到得出成流多家個件題場次位種段事'.includes(word));
    const split = HAN.test(last) && HAN.test(word) && (last.length > 1 || '的了在'.includes(last)) && !alone;
    return (split ? '<wbr>' : '') + esc(word);
  });
  return `<span class="words">${html.join('')}</span>`;
};

/** 短句先在「／」和標點後面換行，一段放不下才在詞和詞之間換 */
const phrase = (text) => `<span class="phrase">${join(text.split(/／|(?<=[，。？；])/).filter(Boolean), words)}</span>`;

const big = (text, { as = 'h2', id = '', before = '' } = {}) => {
  const line = (value) => {
    const parts = value.split(/(【.+?】)/).filter(Boolean);
    return `<span${/^【.{1,5}】$/.test(value) ? ' class="loud"' : ''}>${parts.map((part, index) => (part.startsWith('【') ? `<em${index ? ' class="mid"' : ''}>${esc(part.slice(1, -1))}</em>` : esc(part))).join('')}</span>`;
  };
  return `<${as}${id ? ` id="${id}"` : ''} class="big">${before}${join(text.split('／'), line)}</${as}>`;
};

const seconds = (at) => at.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);

export const when = ({ start, end }) => {
  const short = '日一二三四五六'[new Date(`${start.slice(0, 10)}T00:00:00Z`).getUTCDay()];
  const [from, to] = [start.slice(11, 16), end.slice(11, 16)];
  const [month, day] = [String(Number(start.slice(5, 7))), String(Number(start.slice(8, 10)))];
  const length = (Date.parse(end) - Date.parse(start)) / 6e4;
  const night = Number(from.slice(0, 2)) >= 18;
  return { month, day, md: `${month}/${day}`, short, weekday: `星期${short}`, from, time: `${from}–${to}`, length, night };
};

/** 十以內寫國字，超過就用數字 */
export const han = (number) => NUMBERS[number - 1] ?? String(number);
export const nth = (item) => `第${han(item.number)}場`;
export const isReplay = (item) => Boolean(item.replay);
export const isOpen = (item, now = Date.now()) => !isReplay(item) && now < Date.parse(item.start);

const variables = (item) => {
  const { md, short, from } = when(item);
  const main = item.replay ?? item.session;
  return { md, date: `${md}（${short}）${from}`, price: Number.isFinite(main.price) ? `NT$${money(main.price)}` : undefined, seats: item.session?.seats, minutes: item.replay?.minutes, days: item.replay?.days };
};

/** {price} 這種欄位名稱。中文和大寫也抓，打錯才擋得到 */
const FIELD = /\{([^{}":,\s]+)\}/g;
/** 認不得的欄位原樣留著，problems() 才看得到 */
const put = (text, values) => text.replace(FIELD, (whole, key) => values[key] ?? whole);
/** 把整份資料裡的 {price}、{date} 換成這一場的數字 */
export const filled = (item) => JSON.parse(put(JSON.stringify(item), variables(item)));

/** 沒填好就說清楚缺哪一格。exists(檔名) 有給的話，連圖片影片在不在都查。 */
export function problems(item, exists = () => true) {
  const found = [];
  const need = (ok, message) => { if (!ok) found.push(message); };
  const link = (value) => /^https:\/\/[^\s]+$/.test(value ?? '');
  const file = (name, where) => need(name && exists(name), `${where}：找不到檔案 ${name || '（沒填）'}`);
  const time = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+08:00$/;

  need(/^[a-z0-9-]+$/.test(item.slug ?? ''), 'slug：網址用的短名，只能用小寫英文、數字和 -');
  need(Number.isInteger(item.number) && item.number > 0, 'number：第幾場，填數字');
  need(item.topic, 'topic：這場的主題');
  const timed = time.test(item.start ?? '') && time.test(item.end ?? '');
  need(timed, 'start、end：開始和結束時間，寫成 2026-12-30T20:00:00+08:00');
  need(!timed || Date.parse(item.end) > Date.parse(item.start), 'end：結束時間要比開始晚');
  need(item.session || item.replay, 'session、replay：至少要填一個');
  if (found.length) return found;

  const main = item.replay ?? item.session;
  const label = item.replay ? 'replay' : 'session';
  need(Number.isInteger(main.price) && main.price > 0, `${label}.price：價格，填數字`);
  for (const side of KEYS) {
    need(main.hero?.[side]?.line && main.hero[side].sub, `${label}.hero.${side}：第一屏的大標和說明`);
    need(item.seo?.[side]?.title && item.seo[side].description, `seo.${side}：搜尋和分享用的標題、說明`);
  }

  if (item.replay) {
    const { buy, minutes, days, facts, trailer, cover, chapters, answers, voices } = item.replay;
    need(link(buy), 'replay.buy：購買連結，https 開頭');
    need(minutes > 0, 'replay.minutes：回放幾分鐘');
    need(days > 0, 'replay.days：可以看幾天');
    need(facts?.length, 'replay.facts：買之前要知道的事');
    file(trailer?.video, 'replay.trailer.video');
    file(trailer?.poster, 'replay.trailer.poster');
    need(trailer?.seconds > 0, 'replay.trailer.seconds：片段幾秒');
    file(cover?.image, 'replay.cover.image');
    const list = chapters?.list ?? [];
    need(list.length > 1, 'replay.chapters.list：至少兩題');
    list.forEach((chapter, index) => {
      need(/^\d+(:\d{2}){1,2}$/.test(chapter.at ?? '') && chapter.title && chapter.body, `replay.chapters 第 ${index + 1} 題：開始時間、題目、一句話`);
      file(chapter.image, `replay.chapters 第 ${index + 1} 題的圖`);
      if (index) need(seconds(chapter.at) > seconds(list[index - 1].at), `replay.chapters 第 ${index + 1} 題：時間要比上一題晚`);
    });
    need(!list.length || seconds(list.at(-1).at) < minutes * 60, 'replay.minutes：比最後一題開始的時間還短');
    need(!answers || answers.list?.length === 3, 'replay.answers：放三題，沒有就整段填 null');
    need(!voices || voices.posts?.every((post) => post.text?.length && link(post.url)), 'replay.voices：每則要有原句和原文連結，沒有就整段填 null');
  } else {
    const { register, seats, pitch, facts, says, worry, looks, asks } = item.session;
    need(link(register), 'session.register：報名連結，https 開頭');
    need(Number.isInteger(seats) && seats > 0, 'session.seats：名額，填數字');
    need(pitch, 'session.pitch：票上的一句話');
    need(facts?.length, 'session.facts：票上的說明');
    need(worry?.line && worry.bar && worry.scenes?.length === 3, 'session.worry：大標、三個情境、一句收尾');
    worry?.scenes?.forEach((scene, index) => { need(scene.text && scene.alt, `session.worry 第 ${index + 1} 個情境：文字和圖片說明`); file(scene.image, `session.worry 第 ${index + 1} 個情境的圖`); });
    need(looks?.line && looks.sub && looks.alt, 'session.looks：大標、說明、圖片說明');
    file(looks?.image, 'session.looks.image');
    for (const side of KEYS) {
      need(says?.[side], `session.says.${side}：第一屏對話框裡的話`);
      need(looks?.[side]?.line && looks[side].points?.length > 1, `session.looks.${side}：這位會先看什麼，至少兩點`);
    }
    need(asks?.line && asks.sub && asks.list?.length >= 4, 'session.asks：至少四個可以拿來問的題目');
  }

  const known = Object.keys(variables(item)).filter((key) => variables(item)[key] !== undefined);
  for (const [, key] of JSON.stringify(item).matchAll(FIELD)) need(known.includes(key), `{${key}}：沒有這個欄位可以帶入，這一場能用的是 ${known.map((name) => `{${name}}`).join(' ')}`);
  if (/待補|TODO|○○|＿/.test(JSON.stringify(item))) found.push('還有「待補」「TODO」或空格沒填');
  return [...new Set(found)];
}

/**
 * 算出一頁。side 是放在誰的網站；next 是下一場還沒開始的場次；latest 是最新一場有回放的場次。
 * 回傳標題、說明、內文 HTML、常見問題和結構化資料，外框由各自的網站提供。
 */
export function render(source, { common, side, next = null, latest = null, now = Date.now() }) {
  const item = filled(source);
  const site = common.sides[side];
  const order = site.first === 'dustin' ? ['dustin', 'cab'] : KEYS;
  const date = when(item);
  const replay = isReplay(item);
  const values = variables(item);
  const fill = (text) => put(text, values);
  const image = (name) => site.images + name;
  const pageOf = (other) => site.page.replace('{slug}', other.slug);
  const faces = Object.fromEntries(KEYS.map((key) => [key, common.hosts[key]]));
  const out = 'target="_blank" rel="noopener"';

  /** 去付款那一步的連結都帶來源；# 後面的位置要留在最後 */
  const pay = (url, kind) => {
    if (!site.query) return esc(url);
    const [path, hash] = url.split('#');
    return esc(`${path}${path.includes('?') ? '&' : '?'}${site.query.replace('{slug}', item.slug).replace('{kind}', kind)}${hash ? `#${hash}` : ''}`);
  };
  const buy = (url, kind, text, place, more = '') => `<a class="buy${more}" href="${pay(url, kind)}" ${out} data-analytics-placement="${place}">${text} ${ICON.arrow}</a>`;
  /** 手機底部那一條 */
  const bottom = (price, note, url, kind, text, attribute = '') => `<div class="buybar buybar--ama"${attribute}><p>NT$${money(price)}<small>${note}</small></p><a href="${pay(url, kind)}" ${out} data-analytics-placement="ama_${kind}_bar">${text}</a></div>`;

  const names = `<small class="hero__book"><span class="duo-name">${order.map((key) => `<i class="duo-name__${key}">${faces[key].name}</i>`).join(' × ')} AMA</span><span>${nth(item)}${replay ? '回放' : ''}</span></small>`;
  const half = (key, says) => {
    const [width, height] = faces[key].size;
    return `<figure class="duo-half duo-half--${key}">${says ? `<p class="duo-say">${esc(says)}</p>` : ''}<img src="${image(faces[key].photo)}" alt="${says ? esc(faces[key].alt) : ''}" width="${width}" height="${height}" ${says ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>${says ? `<figcaption>${faces[key].name}</figcaption>` : ''}</figure>`;
  };
  const stage = (says) => `<div class="duo-hero__stage duo-hero__stage--${order[0]}"${says ? '' : ' aria-hidden="true"'}>${join(order, (key) => half(key, says?.[key]))}</div>`;
  const face = (key) => `<span><img src="${image(faces[key].photo)}" alt="" width="120" height="120" loading="lazy" decoding="async"></span>${faces[key].name}`;
  const strip = (main, cells) => `<dl class="one-strip"><div class="one-strip__main"><dt>${main[0]}</dt><dd>${main[1]}</dd></div>${join(cells, ([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>`;
  /** 還能報名時顯示 whenOpen，時間過了換成 whenOver；run.js 會在瀏覽器裡再判斷一次 */
  const state = (shownWhileOpen) => `data-ama-state="${shownWhileOpen ? 'open' : 'none'}"${shownWhileOpen === live ? '' : ' hidden'}`;

  const target = replay ? next : item;
  const live = Boolean(target) && isOpen(target, now);
  const [whenOpen, whenOver] = [state(true), state(false)];
  const faq = common.faq.filter(({ on }) => on.includes(replay ? 'replay' : 'session')).map((entry) => ({ q: entry.q, a: fill(entry[side] ?? entry.a) }));
  const questions = `<section class="sheet duo-ask" aria-labelledby="faq">
    ${big(replay ? '買之前，／你可能【想問這些】' : '報名前，／你可能【想問這些】', { id: 'faq' })}
    <div class="ask">${join(faq, ({ q, a }) => `<details${q === faq[0].q ? ' open' : ''}><summary>${esc(q)}</summary><p>${words(a)}</p></details>`)}<details><summary>還有別的問題？</summary><p>寫信到 <a href="mailto:${common.support}">${common.support}</a>。</p></details></div>
  </section>`;

  const card = `<div class="sheets duo one one-card"><div class="sheet sheet--ink duo-hero">
    <div class="duo-hero__text">${big((item.replay ?? item.session).hero[side].line, { as: 'h1', before: names })}<p class="one-card__when">${replay ? `${values.minutes} 分鐘回放` : `${values.date} 線上`}</p></div>
    ${replay ? `<div class="one-card__film"><img src="${image(item.replay.cover.image)}" alt=""><b>${ICON.play}</b></div>` : stage(item.session.says)}
  </div></div>`;
  const body = replay ? replayBody() : sessionBody();
  const attribute = target ? ` data-closes-at="${target.start}"` : '';
  const seo = item.seo[side];
  return {
    title: seo.title,
    description: seo.description,
    body: `<article class="sheets duo one" data-ama="${replay ? 'replay' : 'session'}"${attribute}>${body.main}</article>${body.bar}`,
    /** 1200×630 的分享縮圖，由 card.mjs 拍成圖檔 */
    card,
    faq,
    graph: replay ? replayGraph() : sessionGraph(),
  };

  function sessionBody() {
    const { price, seats, register, pitch, facts, hero, says, worry, looks, asks } = item.session;
    const cost = `<small>NT$</small>${money(price)}`;
    const past = latest ? `<a class="buy buy--big" href="${pageOf(latest)}">先看${nth(latest)}回放 ${ICON.arrow}</a>` : `<a class="buy buy--big" href="${site.home}">看其他場次 ${ICON.arrow}</a>`;
    const main = `
  <header class="sheet sheet--ink duo-hero" data-ama-rest>
    <div class="duo-hero__text">
      ${big(hero[side].line, { as: 'h1', before: names })}
      <p class="sheet__sub">${words(hero[side].sub)}</p>
      <div class="duo-hero__go" ${whenOpen}>${buy(register, 'session', '報名這場', 'ama_session_hero', ' buy--big')}${latest ? '<a class="hero__more" href="#see">先看我們怎麼答</a>' : ''}</div>
      <div class="duo-hero__go" ${whenOver}>${past}</div>
    </div>
    ${stage(says)}
  </header>
  ${strip([date.weekday, `${date.month}<i>/</i>${date.day}`], [[`${date.night ? '晚上，' : ''}${date.length} 分鐘`, date.time], ['在家就能來', '線上直播'], ['只收', `${seats} 位`], ['一張票', `NT$${money(price)}`]])}

  <section class="sheet" aria-labelledby="worry">
    <div class="sheet__head">${big(worry.line, { id: 'worry' })}</div>
    <ul class="scenes scenes--talk">${join(worry.scenes, (scene) => `<li><p>${phrase(scene.text)}</p><img src="${image(scene.image)}" alt="${esc(scene.alt)}" width="760" height="760" loading="lazy" decoding="async"></li>`)}</ul>
    <p class="bar">${esc(worry.bar)}</p>
  </section>

  <section class="sheet one-looks" aria-labelledby="looks">
    <div class="one-looks__head">
      <div>${big(looks.line, { id: 'looks' })}<p class="sheet__sub">${esc(looks.sub)}</p></div>
      <img src="${image(looks.image)}" alt="${esc(looks.alt)}" width="760" height="760" loading="lazy" decoding="async">
    </div>
    <div class="one-looks__two">${join(order, (key) => `<div class="one-look one-look--${key}">
      <p class="duo-answer__who">${face(key)}<small>${esc(faces[key].who)}</small></p>
      ${big(looks[key].line, { as: 'h3' })}
      <ul class="option__facts">${join(looks[key].points, (point) => `<li>${words(point)}</li>`)}</ul>
    </div>`)}</div>
  </section>

  <section class="sheet sheet--ink one-asks" aria-labelledby="asks">
    <div class="sheet__head">${big(asks.line, { id: 'asks' })}<p class="sheet__sub">${esc(asks.sub)}</p></div>
    <ul>${join(asks.list, (ask) => `<li><p>${phrase(ask)}</p></li>`)}</ul>
  </section>

  <section class="sheet duo-how one-how" aria-labelledby="how">
    <div class="sheet__head">${big(common.how.line, { id: 'how' })}</div>
    <ol>${join(common.how.steps, (step) => `<li><h3>${phrase(step.title)}</h3><p>${words(step.body)}</p></li>`)}</ol>
  </section>
${latest ? `
  <section class="sheet sheet--mist one-see" id="see" aria-labelledby="see-title">
    <a href="${pageOf(latest)}"><img src="${image(latest.replay.trailer.poster)}" alt="${nth(latest)}的片段畫面" width="1280" height="720" loading="lazy" decoding="async"><b>${ICON.play}</b></a>
    <div>${big('先看片段，／聽我們【怎麼答】', { id: 'see-title' })}<p class="sheet__sub">${words(`${nth(latest)}剪了一段 ${latest.replay.trailer.seconds} 秒的片段，有字幕，不開聲音也看得懂。`)}</p><a class="buy buy--ink" href="${pageOf(latest)}">看${nth(latest)}片段 ${ICON.arrow}</a></div>
  </section>
` : ''}
  <section class="sheet duo-shop" id="ticket" aria-labelledby="ticket-title" data-ama-rest>
    <div class="sheet__head" ${whenOpen}>${big(`${date.md}，／【帶問題來】`, { id: 'ticket-title' })}</div>
    <div class="duo-ticket">
      <div class="duo-ticket__open" ${whenOpen}>
        <div class="duo-ticket__date"><p>${nth(item)}</p><p class="duo-ticket__day"><span>${date.month}</span><i>/</i><span>${date.day}</span></p><p>${date.weekday}<br>${date.time}</p></div>
        <div class="duo-ticket__body"><h3>${words(item.topic)}</h3><p class="duo-ticket__pitch">${words(pitch)}</p><ul class="option__facts">${join(facts, (fact) => `<li>${words(fact)}</li>`)}</ul></div>
        <div class="duo-ticket__stub"><p class="duo-ticket__seats">只收 ${seats} 位</p><p class="price">${cost}</p>${buy(register, 'session', '報名這場', 'ama_session_ticket')}<p class="buy__note" data-ama-countdown>開始前都可以報名，額滿就關</p></div>
      </div>
      <div class="duo-ticket__none" ${whenOver}><h3>${phrase('這場報名已截止')}</h3><p>${words(latest ? `想聽我們怎麼答，可以先看${nth(latest)}的回放。` : '下一場時間定了會再公布。')}</p>${past}</div>
    </div>
  </section>

  ${questions}

  <section class="sheet sheet--ink duo-last" aria-labelledby="last" data-ama-rest>
    <div class="duo-last__text">
      <div ${whenOpen}>${big(`${date.md}${date.night ? ' 晚上' : ''}，／【換你來問】`, { id: 'last' })}<p>${words('報名後先填問卷，寫下最想解決的事和 AI 用到什麼程度，我們兩個會先讀過。')}</p>${buy(register, 'session', `報名 ${date.md} 這場`, 'ama_session_last', ' buy--big')}</div>
      <div ${whenOver}>${big('下一場，／【換你來問】')}<p>${words(`時間定了會公布在 ${site.homeName}。`)}</p>${past}</div>
    </div>
    ${stage()}
  </section>`;
    const bar = bottom(price, `${date.md}（${date.short}）${date.from}`, register, 'session', '報名這場', ` ${whenOpen}`);
    return { main, bar };
  }

  function replayBody() {
    const { price, minutes, days, facts, hero, trailer, cover, chapters, answers, voices } = item.replay;
    const url = item.replay.buy;
    const list = chapters.list.map((chapter, index, all) => {
      const length = (index + 1 < all.length ? seconds(all[index + 1].at) : minutes * 60) - seconds(chapter.at);
      return { ...chapter, number: index + 1, length, minutes: Math.max(1, Math.round(length / 60)) };
    });
    const main = `
  <header class="sheet sheet--ink duo-hero one-play" data-ama-rest>
    <div class="duo-hero__text">
      ${big(hero[side].line, { as: 'h1', before: names })}
      <p class="sheet__sub">${words(hero[side].sub)}</p>
      <div class="duo-hero__go">${buy(url, 'replay', '買這場回放', 'ama_replay_hero', ' buy--big')}</div>
    </div>
    <div class="one-play__film">
      <div class="duo-film__box">
        <video controls playsinline preload="none" poster="${image(trailer.poster)}" width="1280" height="720" aria-label="${nth(item)} AMA 的 ${trailer.seconds} 秒片段，畫面上有中文字幕"><source src="${site.videos}${trailer.video}" type="video/mp4"></video>
        <button class="buy" type="button" data-ama-play hidden>${ICON.play} 播放片段</button>
      </div>
      <p>${trailer.seconds} 秒片段，有字幕，不開聲音也看得懂</p>
    </div>
  </header>
  ${strip(['精修版', `${minutes}<i>分鐘</i>`], [['一次講', `${list.length} 題`], ['全片都有', '字幕、圖解'], ['可以看', `${days} 天`], ['價格', `NT$${money(price)}`]])}

  <section class="sheet one-nine" aria-labelledby="nine">
    <div class="sheet__head">${big(chapters.line, { id: 'nine' })}<p class="sheet__sub">${words(chapters.sub)}</p></div>
    <div class="one-nine__bar" aria-hidden="true">${join(list, (chapter) => `<span style="flex-grow:${chapter.length}">${chapter.number}</span>`)}</div>
    <ol>${join(list, (chapter) => `<li id="q${chapter.number}"><img src="${image(chapter.image)}" alt="" width="800" height="450" loading="lazy" decoding="async"><div><p><b>${chapter.number}</b><span>${chapter.minutes} 分鐘</span></p><h3>${phrase(chapter.title)}</h3><p>${words(chapter.body)}</p></div></li>`)}</ol>
  </section>
${answers ? `
  <section class="sheet sheet--mist duo-qa" aria-labelledby="answers">
    <div class="sheet__head">${big(answers.line, { id: 'answers' })}<p class="sheet__sub">${esc(answers.sub)}</p></div>
    <fieldset class="duo-qa__box">
      <legend class="duo-hide">選一題</legend>
      ${join(answers.list, (answer) => { const id = `ama-q${answers.list.indexOf(answer)}`; return `<input class="duo-hide" type="radio" name="ama-question" id="${id}"${answer === answers.list[0] ? ' checked' : ''}><label for="${id}">${phrase(answer.tab)}</label>`; })}
      ${join(answers.list, (answer) => `<div class="duo-qa__panel"><h3>${phrase(answer.question)}</h3>${join(order, (key) => `<div class="duo-answer duo-answer--${key}"><p class="duo-answer__who">${face(key)}</p><blockquote>${words(`「${answer[key].quote}」`)}</blockquote><p>${words(answer[key].body)}</p></div>`)}<p class="duo-qa__gap">${phrase(answer.difference)}</p></div>`)}
    </fieldset>
  </section>
` : ''}${voices ? `
  <section class="sheet one-voices" aria-labelledby="voices">
    <div class="sheet__head">${big(voices.line, { id: 'voices' })}</div>
    <ul class="posts duo-voices">${join(voices.posts, (post) => `<li><blockquote>${post.text.map((line, index) => `<span>${index === post.hot ? `<mark>${words(line)}</mark>` : words(line)}</span>`).join('')}</blockquote><p>${nth(item)}的參加者</p><a href="${esc(post.url)}" ${out}>到 Threads 看原文</a></li>`)}</ul>
  </section>
` : ''}
  <section class="sheet duo-shop" id="buy" aria-labelledby="buy-title" data-ama-rest>
    <div class="sheet__head">${big('不用等下一場，／【回放在這裡】', { id: 'buy-title' })}</div>
    <div class="duo-replay">
      <img src="${image(cover.image)}" alt="${esc(cover.alt)}" width="1280" height="720" loading="lazy" decoding="async">
      <div class="duo-replay__text">
        <p class="duo-replay__name">${nth(item)}回放</p>
        <h3>${words(item.topic)}</h3>
        <ul class="option__facts">${join(facts, (fact) => `<li>${words(fact)}</li>`)}</ul>
        <p class="price"><small>NT$</small>${money(price)}</p>
        ${buy(url, 'replay', '買這場回放', 'ama_replay_card', ' buy--ink')}
      </div>
    </div>
  </section>

  ${questions}

  <section class="sheet sheet--ink duo-last" aria-labelledby="last" data-ama-rest>
    <div class="duo-last__text">
      ${big('聽完還有問題，／【換你來問】', { id: 'last' })}
      ${next ? `<div ${whenOpen}><p>${words(`下一場 ${when(next).md}（${when(next).short}）${when(next).from}，主題是${next.topic}，只收 ${next.session.seats} 位。`)}</p><a class="buy buy--big" href="${pageOf(next)}">看下一場 ${ICON.arrow}</a></div>` : ''}
      <div ${whenOver}><p>下一場時間定了會公布在 ${site.homeName}。</p><a class="buy buy--big" href="${site.home}">回 ${site.homeName} ${ICON.arrow}</a></div>
    </div>
    ${stage()}
  </section>`;
    const bar = bottom(price, `${minutes} 分鐘回放`, url, 'replay', '買這場回放');
    return { main, bar };
  }

  function sessionGraph() {
    return {
      '@type': 'Event',
      name: `${common.name} ${nth(item)}：${item.topic}`,
      description: seo.description,
      startDate: item.start,
      endDate: item.end,
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      location: { '@type': 'VirtualLocation', url: item.session.register },
      performer: { '@type': 'PerformingGroup', name: order.map((key) => faces[key].name).join(' × ') },
      offers: { '@type': 'Offer', price: item.session.price, priceCurrency: 'TWD', url: item.session.register, validThrough: item.start },
    };
  }

  function replayGraph() {
    return {
      '@type': 'VideoObject',
      name: `${common.name} ${nth(item)}片段：${item.topic}`,
      description: seo.description,
      thumbnailUrl: image(item.replay.trailer.poster),
      contentUrl: `${site.videos}${item.replay.trailer.video}`,
      uploadDate: item.end,
      duration: `PT${item.replay.trailer.seconds}S`,
    };
  }
}
