/**
 * Cab × Dustin AMA 專區（/ama/）的首頁文案，和每一場的資料入口。
 * 一場一個檔放在 src/ama/data/，首頁和單場頁都讀同一份：
 *   開新場：複製一份改內容，網址就是 /ama/<slug>/。
 *   回放好了：把那個檔的 replay 填起來，同一個網址會換成回放頁，首頁的回放也會跟著換。
 * 票價、名額、回放規則跟 Dustin 站上的報名頁一致；他那邊改了，這裡要跟著改。
 * 大標寫法跟賣書頁一樣：「／」換行，【 】裡的字變重點色。
 */
import commonData from '../ama/data/common.json';
import { filled, isOpen, nth, problems, when } from '../ama/page.mjs';

export const amaHref = '/ama/';
export const common = commonData;
export const amaName = common.name;

type AmaSession = typeof import('../ama/data/1230.json') | typeof import('../ama/data/1223.json');
const files = import.meta.glob<AmaSession>('../ama/data/[0-9]*.json', { eager: true, import: 'default' });
/** 有缺就停下來說是哪一格；圖片影片在不在，由單場頁檢查 */
const complete = ([path, session]: [string, AmaSession]) => {
  const missing = problems(session);
  if (missing.length) throw new Error(`${path.replace('..', 'src')} 還沒填好：\n- ${missing.join('\n- ')}`);
  return filled(session);
};
/** 新的在前 */
export const amaSessions = Object.entries(files).map(complete).sort((a, b) => Date.parse(b.start) - Date.parse(a.start));

export const pageHref = (session: AmaSession) => `${amaHref}${session.slug}/`;
const withReplay = amaSessions.filter((session) => session.replay !== null);
export const latestReplay = withReplay[0] ?? null;
/** 選單「看回放」：直接到最新一場的回放頁，還沒有回放就先到專區首頁 */
export const latestReplayHref = latestReplay ? pageHref(latestReplay) : amaHref;
/** 還沒開始的場次裡，最近的那一場 */
export const upcoming = amaSessions.filter((session) => isOpen(session)).at(-1) ?? null;

export const nextSession = upcoming?.session ? {
  ...when(upcoming),
  topic: upcoming.topic,
  pitch: upcoming.session.pitch,
  asks: upcoming.session.facts,
  price: upcoming.session.price,
  seats: upcoming.session.seats,
  url: upcoming.session.register,
  page: pageHref(upcoming),
  closesAt: upcoming.start,
} : null;

export const replays = withReplay.flatMap((session) => (session.replay ? [{
  id: session.slug,
  name: `${nth(session)}回放`,
  title: session.topic,
  price: session.replay.price,
  cover: { src: `/images/ama/${session.replay.cover.image}`, alt: session.replay.cover.alt },
  facts: session.replay.facts,
  questions: session.replay.chapters.list.map((chapter) => chapter.title),
  url: session.replay.buy,
  page: pageHref(session),
}] : []));

/** 網站首頁「AMA 問答」那一列。next 是下一場開始前的字，沒有下一場就是 null；rest 只講回放，不提日期 */
const replayInfo = latestReplay?.replay ? { name: nth(latestReplay), topic: latestReplay.topic, minutes: latestReplay.replay.minutes } : null;
export const amaRow = {
  next: nextSession && {
    closesAt: nextSession.closesAt,
    terms: `線上 ${nextSession.length} 分鐘`,
    fit: `直接問我和 Dustin。下一場 ${nextSession.md}（${nextSession.short}）${nextSession.from}，主題是${nextSession.topic}。${replayInfo ? `${replayInfo.name}有回放可以看。` : ''}`,
  },
  rest: replayInfo
    ? { terms: `${replayInfo.minutes} 分鐘回放`, fit: `${replayInfo.name}有回放可以看，我和 Dustin 一起答「${replayInfo.topic}」。` }
    : { terms: '線上問答', fit: '帶著卡住的問題，直接問我和 Dustin。' },
};

/** 首頁的片段、「同一題，兩種答案」和參加者的話，各自拿最新一場有放的 */
const answersFrom = withReplay.find((session) => session.replay?.answers);
const voicesFrom = withReplay.find((session) => session.replay?.voices);
export const twoAnswers = answersFrom?.replay?.answers.list ?? [];
const trailer = latestReplay?.replay?.trailer;

const art = (name: string) => `/images/ama/${name}.webp`;

export const amaPage = {
  hero: {
    line: '你帶問題來，／我們給你／【兩種答案】',
    sub: 'AI 用到卡住，不用再一個人摸。工程師出身的 Cab，和沒有程式背景的 Dustin，當場說各自會怎麼做。',
    says: { cab: '先想怎麼做完', dustin: '先問該不該做' },
  },
  proof: '第一場原本排 90 分鐘，／我們答了兩個多小時',
  worry: {
    line: '你是不是／【也這樣？】',
    scenes: [
      { src: art('w1'), alt: '一個人坐在書桌前抱著頭，被四面八方飛來的網頁和紙張包圍', text: '教學都看了，／怎麼還卡住' },
      { src: art('w2'), alt: '一個人站在岔路口，路標上的箭頭指向六個不同方向', text: '每個人教的／都不一樣' },
      { src: art('w3'), alt: '一個人累得趴在筆電前，旁邊堆著空咖啡杯，月曆一張張掉下來', text: '試了好幾週，／還是沒解決' },
    ],
    bar: '你現在卡住的地方，我們很可能也遇過',
  },
  answers: { line: '同一題，／我們常常／【答得不一樣】', sub: `選一題，看${answersFrom ? nth(answersFrom) : ''}當天我們各自怎麼答。` },
  trailer: {
    line: `${trailer?.seconds} 秒，／看我們【怎麼答】`,
    sub: `${latestReplay ? nth(latestReplay) : ''}的片段，有字幕，不開聲音也看得懂。`,
    from: latestReplay ? nth(latestReplay) : '',
    seconds: trailer?.seconds,
    poster: `/images/ama/${trailer?.poster}`,
    video: `/videos/${trailer?.video}`,
  },
  change: {
    line: '兩種做法，／哪種【適合你】？',
    scene: { src: art('go'), alt: '一個人拿著畫好路線的地圖，指著前方大步走' },
    rows: [
      ['只聽過一種做法', '聽完兩種，／挑一種先試'],
      ['照著教學做，換成自己的事就不通', '直接拿你的狀況來問'],
      ['不知道該從哪裡改', '聽聽我們會／從哪一步開始改'],
    ],
  },
  hosts: {
    cab: { name: 'Cab', line: '交給 AI，／讓它穩定做完', facts: ['工程師出身，每天用 Claude Code 工作', '教過 700 多人，講了 40 多場', 'Threads 上有 1.2 萬多人追蹤'], href: '/about/', more: '多認識 Cab' },
    dustin: { name: 'Dustin', line: '先砍掉不必做的，／剩下的給 AI', facts: ['沒有程式背景，AgentCrew Academy 創辦人', '教了 12 年 GMAT，帶過 1,000 多位學生', '現在也教 AI，帶過 150 多位學員'], href: 'https://www.agentcrew.cc/', more: '多認識 Dustin' },
  },
  voices: {
    from: voicesFrom ? nth(voicesFrom) : '',
    line: `${voicesFrom ? nth(voicesFrom) : ''}結束，／他們【自己發了文】`,
    posts: voicesFrom?.replay?.voices.posts ?? [],
  },
  how: common.how,
  shop: { line: '想問，來現場。／想先聽，【看回放】' },
  whom: {
    line: '這幾種人，／【最適合來】',
    scenes: [
      { src: art('p1'), alt: '一個人同時顧著五台筆電，每台都等著他回覆', text: '開了好幾個 AI，／自己反而更忙' },
      { src: art('p2'), alt: '一個人拿著扳手，無奈地看著冒煙的小機器人', text: '規則一直加，／AI 還是不照做' },
      { src: art('p3'), alt: '一個人在小攤位上同時主持、拍片、包貨', text: '一個人做生意，／什麼都自己來' },
    ],
  },
  last: {
    line: '下一個問題，／【換你來問】',
    body: ['我們就算一天各發 10 篇，可能發到明年，都還沒寫到你現在想解決的問題。', '乾脆直接問我們兩個。先聊你眼前的問題，再一起看接下來還能做什麼。'],
  },
} as const;

export const amaFaq = common.faq.filter(({ on }) => on.includes('home'));

/** 連去 Dustin 站的連結都帶來源，兩邊才對得出是從這頁來的 */
export function withAmaAttribution(url: string, campaign: 'ama_page_next' | 'ama_page_replay') {
  const [path, hash] = url.split('#');
  return `${path}?utm_source=cablate&utm_medium=personal_site&utm_campaign=${campaign}${hash ? `#${hash}` : ''}`;
}
