/**
 * Cab × Dustin AMA 專區（/ama/）的場次和文案。
 * 開新場：改 nextSession。結束後：把那場加進 replays（最新的放前面），nextSession 設成 null 或換下一場。
 * 票價、名額、回放規則跟 Dustin 站上的報名頁一致；他那邊改了，這裡要跟著改。
 * 大標寫法跟賣書頁一樣：「／」換行，【 】裡的字變重點色。
 */

export const amaHref = '/ama/';
export const amaName = 'Cab × Dustin AMA';

export interface NextSession {
  id: string;
  /** 票面上的日期：月、日、星期、時間分開排 */
  month: string;
  day: string;
  weekday: string;
  time: string;
  topic: string;
  pitch: string;
  asks: readonly string[];
  price: number;
  seats: number;
  url: string;
  /** 報名截止的時間點；過了這一刻，頁面自動換成「下一場還沒定」 */
  closesAt: string;
}

export const nextSession: NextSession | null = {
  id: 'ama-cablate-1230',
  month: '12',
  day: '30',
  weekday: '星期三',
  time: '20:00–21:30',
  topic: '經營一人品牌',
  pitch: '一個人要寫內容、接案、賣東西，哪些交給 AI，哪些自己來？',
  asks: ['線上 Google Meet，在家就能來', '你的問題，我們兩個會前先讀過', '想問主題以外的，也可以'],
  price: 1000,
  seats: 10,
  url: 'https://www.agentcrew.cc/events/ama-cablate-1230',
  closesAt: '2026-12-30T20:00:00+08:00',
};

export const replays = [
  {
    id: 'ama-cablate-1223',
    name: '第一場回放',
    title: 'AI 用到卡住的九個問題',
    price: 1000,
    cover: { src: '/images/ama/ama-1223-trailer.webp', alt: '第一場回放裡的九格圖解畫面' },
    facts: ['重新剪成 73 分鐘，全片有字幕和圖解', '付款後 1 個工作天內寄給你，可以看 30 天'],
    questions: [
      '規則越寫越多，AI 還是不照做',
      '換了模型，怎麼知道品質沒掉',
      'AI 做出來的東西，敢安心上線嗎',
      '事情一直堆，全部卡在自己身上',
      '好幾家 AI 一起用，讓它自己跑到底',
      '資料、筆記，怎麼變成找得到的知識',
      '決策模型跟地端模型，用在哪裡',
      '自動抓資料，還有帶團隊一起做',
      '現場問答',
    ],
    url: 'https://www.agentcrew.cc/events/ama-cablate-1223/recording',
  },
] as const;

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
  answers: { line: '同一題，／我們常常／【答得不一樣】', sub: '選一題，看第一場當天我們各自怎麼答。' },
  trailer: { line: '75 秒，／看我們【怎麼答】', sub: '第一場的片段，有字幕，不開聲音也看得懂。' },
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
    line: '第一場結束，／他們【自己發了文】',
    /** 公開貼文原句，不寫名字、附原文連結；本人說不要就拿掉那一則 */
    posts: [
      { text: ['尤其是在資安方面的分享，', '讓我非資工背景且無相關產業經驗的程式小白比較有信心可以去試試!'], hot: 1, url: 'https://www.threads.com/@kibashuu/post/DhS3WdmmdKQ' },
      { text: ['展示了個人知識庫的流程 怎麼從日常對話紀錄去分析出自己的標準，', '把模糊的需求、對於好的定義、對模型常見的抱怨落地成明確的解法'], hot: 1, url: 'https://www.threads.com/@fake_til_make/post/DhTPTyuI7sw' },
    ],
  },
  how: {
    line: '沒有簡報，／沒有課綱，／【只回答問題】',
    steps: [
      { title: '報名後，寫下你卡在哪', body: '會前問卷只問兩件事：最想解決什麼、AI 用到什麼程度。' },
      { title: '我們兩個先讀過', body: '會先看你的問卷，當天直接從問題聊起。' },
      { title: '當場答，聽不懂就追問', body: '聽兩個人各自會怎麼做，不懂的地方可以接著問。' },
    ],
  },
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

/** 引號裡的話逐字取自第一場回放的字幕，只補標點；換題或改字要回字幕核對 */
export const twoAnswers = [
  {
    tab: '事情全卡在我身上',
    question: 'AI 做得很快，事情卻全部卡在我身上，怎麼辦？',
    cab: { quote: '每次我審、我寫的時候，我都會寫下我為什麼要這麼做。', body: '下次 AI 送東西來之前，先讀過我上次審核的理由。一開始麻煩，之後就會越審越輕鬆。' },
    dustin: { quote: '我們還是要勇敢的砍線。', body: '手上同時只留兩到三件事。做壞了能還原的，讓 AI 先做完再報告；回不了頭的，才留給自己決定。' },
    difference: 'Cab 讓每次審核變快，／Dustin 讓要審的東西變少',
  },
  {
    tab: '換模型，品質會掉嗎',
    question: '換了模型，怎麼知道品質沒掉？',
    cab: { quote: '千萬不要讓你的新模型根據它的強度來去做任何的調整。', body: '用最強的模型出題，拿低一階的模型來考。它也考得過，哪天模型變笨，工作還是做得完。' },
    dustin: { quote: '你真實的工作才是 benchmark。', body: '從對話紀錄找出每週最常做的三件事當考題，從最便宜的模型開始考。提示詞讓 AI 照官方指南自己改。' },
    difference: 'Cab 用最強的模型出題，／Dustin 用日常工作出題',
  },
  {
    tab: '要用好幾家 AI 嗎',
    question: '要不要好幾家 AI 一起用？',
    cab: { quote: '要開一個子代理來檢查，作為第三者。', body: 'AI 曾經只做完一大項，就以為全部做完了。後來我直接寫明，要另外開一個 AI 檢查進度，也可以找別家的來做。' },
    dustin: { quote: '你要先了解這件事情有什麼必要。', body: '程式檢查得出來的，就不用再請一個 AI。只有它自己改不掉的毛病，才找另一家來盯。' },
    difference: 'Cab 多找一個 AI 檢查，／Dustin 先用程式檢查',
  },
] as const;

export const amaFaq = [
  { q: '不會寫程式，聽得懂嗎？', a: '聽得懂，Dustin 自己就沒有程式背景。不過我們不會從安裝開始教，平常已經在用 AI 的人會比較有收穫。' },
  { q: '沒有特別想問的，也可以來嗎？', a: '可以。聽別人問，常常也會聽到自己正在煩惱的事。' },
  { q: '報名後臨時不能到，怎麼辦？', a: '開始前 6 天內不退費，名額可以轉給別人，或保留到下一場。更早取消可以退款，會扣 150 元金流手續費。寫信到 support@agentcrew.cc 處理。' },
  { q: '報名和回放怎麼付款？', a: '按鈕會帶你到 Dustin 的 AgentCrew 網站，在那邊刷卡付款。' },
  { q: '回放可以問問題嗎？', a: '回放只有影片，不含一對一提問和講義。想問自己的狀況，報名下一場比較適合。' },
] as const;

/** 連去 Dustin 站的連結都帶來源，兩邊才對得出是從這頁來的 */
export function withAmaAttribution(url: string, campaign: 'ama_page_next' | 'ama_page_replay') {
  return `${url}?utm_source=cablate&utm_medium=personal_site&utm_campaign=${campaign}`;
}
