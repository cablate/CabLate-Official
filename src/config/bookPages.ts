/**
 * /books/<slug>/ 的圖卡文案。一屏一張圖卡，一張只講一件事。
 * 大標用「／」換行、用【 】標紅字、〔 〕加紅底，由 src/components/BigLine.astro 排出來；其他粗字的「／」是可以換行的地方（Phrase.astro）。
 * 文案由 ChatGPT 照 Cab 的素材寫，書裡的句子（quotes）一字不改。
 */
import { books, formatDay, formatPrice } from './books';

const [handoff, posting] = books;
const art = (name: string) => `/images/books/sheet/${name}.webp`;

interface Scene { src: string; alt: string; text: string }
interface Photo { src: string; width: number; height: number; alt: string }

export interface BookPageCopy {
  description: string;
  hero: { line: string; sub: string; photo: Photo; proof: string };
  buy: string;
  worry: { line: string; scenes: Scene[]; bar: string };
  contrast: { line: string; sub: string };
  change: { line: string; scene: Omit<Scene, 'text'>; rows: [string, string][]; bar: string };
  inside: { line: string; sub: string; photo: Photo; notes: string[] };
  toc: { line: string; sub: string; parts: { name?: string; chapters: number[] }[] };
  quotes: { line: string; photo: Photo; items: { text: string; from: string }[] };
  take: { line: string; sub: string; photo: Photo };
  whom: { line: string; scenes: Scene[]; skip: string };
  writer: { line: string; body: string[] };
}

export const bookPages: Record<string, BookPageCopy> = {
  'ai-handoff': {
    description: 'AI 做完的東西，怎麼確認可以交出去？Cab 寫的電子書，從一個資料夾開始，教你交代工作、驗收成果，把做法留給下次用。不用會寫程式。',
    hero: {
      line: 'AI 做完，／你敢【直接交出去】',
      sub: '上班、接案都能跟著書裡的做法練習，不用會寫程式。',
      photo: { src: art('hero-a'), width: 1400, height: 1241, alt: '《AI 做完了，可以交出去嗎？》立在白色桌面上' },
      proof: '作者的 AgentSkill 課，200 多人買過，評價 4.6 / 5',
    },
    buy: '買書學會驗收 AI',
    worry: {
      line: '你是不是／【也這樣？】',
      scenes: [
        { src: art('a1'), alt: '一個人抱著一疊紙，手忙腳亂地從左邊的筆電搬到右邊的筆電', text: '在文件和 AI 之間／貼來貼去' },
        { src: art('a2'), alt: '一個人蹲著跟小機器人費力解釋，機器人頭上冒出問號', text: '開新對話／又要重講一遍' },
        { src: art('a3'), alt: '一個人拿著文件站在辦公室門口，舉起手卻不敢敲門', text: 'AI 做完了，我卻不敢交' },
      ],
      bar: '這本書就從這些麻煩開始',
    },
    contrast: { line: '不用再貼了，／讓 AI〔直接改檔〕', sub: '把工作資料夾交給 AI，讓它在裡面做事。' },
    change: {
      line: '以後用 AI／【可以這樣做】',
      scene: { src: art('a6'), alt: '一個人抬頭挺胸把文件遞給主管，主管比了一個讚' },
      rows: [
        ['每開一次對話就重教一次', '資料和規則留著，／新對話接著做'],
        ['AI 說做完了，就自己慢慢查', '照自己訂的／驗收標準檢查'],
        ['換個人做就要重新教', '同事也能／照你的做法完成'],
      ],
      bar: '做對一次，以後不用從頭來',
    },
    inside: {
      line: '翻開書，／看看【實際怎麼做】',
      sub: '有操作步驟、實際案例，也有現成的指令。',
      photo: { src: art('inside-a'), width: 1536, height: 1024, alt: '平板上是書裡第 25 頁的流程圖和第 41 頁的驗收步驟，手機上是第 96 頁可以複製的指令' },
      notes: ['整理貼文與講座的流程圖', '三步建立自己的驗收方式', '可以直接複製的指令'],
    },
    toc: { line: '工作上會遇到的／【十個問題】', sub: '從第一次交辦，到把做法交給同事。', parts: [{ chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }] },
    quotes: {
      line: '有幾句話／想〔先跟你說〕',
      photo: { src: art('quotes-a'), width: 1254, height: 1254, alt: '攤開的書上，用紅色螢光筆劃了兩句話' },
      items: [
        { text: '只有你的資料才是跟你一輩子的', from: '第 2 章' },
        { text: '我現在要改的這個地方，下個禮拜還會不會再改一次？', from: '第 5 章' },
        { text: '你能放心交給 AI 獨立執行的工作，到下一個需要重新做決定的地方為止。', from: '第 7 章' },
      ],
    },
    take: {
      line: '做對一次，／【下次接著用】',
      sub: '指令直接複製，好用的做法留給下次。',
      photo: { src: art('take-a'), width: 1254, height: 1254, alt: '平板上是書裡第 61 頁，請 AI 把這次的做法整理成說明的指令' },
    },
    whom: {
      line: '這本書寫給／【這三種人】',
      scenes: [
        { src: art('aw1'), alt: '一個人抱著比自己還高的文件夾往前走', text: '會用 AI，／卻還在幫它／搬資料的人' },
        { src: art('aw2'), alt: '一個人托著下巴，看著桌上四個一模一樣的文件夾', text: '每週做一樣的事，／卻要重教 AI 的人' },
        { src: art('aw3'), alt: '一個人拿著放大鏡，檢查小機器人遞來的紙', text: '想多交工作／給 AI，／卻不會驗收的人' },
      ],
      skip: '已經能讓 AI 和同事照著做，也有自己的驗收方式，可以先不用買。',
    },
    writer: {
      line: '這些問題／我也【花時間弄懂】',
      body: ['我每天都用 Claude Code 工作。', '我教過農會推廣人員，也教過外商的工程團隊。', '這本書寫的，都是我自己做事時遇到、又花時間弄懂的問題。'],
    },
  },
  'threads-after-posting': {
    description: 'Threads 發完文之後該做什麼？Cab 重看自己一年半發過的 1,000 多篇貼文，寫成一本電子書，16 章各回答一個經營脆會遇到的問題。',
    hero: {
      line: '在脆上，／知道【下一篇怎麼寫】',
      sub: '從今天做過的事，寫到讓有需要的人想起你。',
      photo: { src: art('hero-b'), width: 1400, height: 1309, alt: '《發完，然後呢？》立在黑色桌面上' },
      proof: '1,000 多篇脆文、1.2 萬多人追蹤，／整理成這一本',
    },
    buy: '用預購價買這本',
    worry: {
      line: '你是不是／【也這樣？】',
      scenes: [
        { src: art('b1'), alt: '一個人窩在沙發上滑手機，抓著頭想不出東西', text: '滑了一天，／卻不知道／發什麼' },
        { src: art('b2'), alt: '慶祝的彩帶垂下來，一個人坐在桌前看著手機發呆', text: '昨天爆文，今天又卡住' },
        { src: art('b3'), alt: '一個人坐在攤位後面，路過的人看了一眼就走', text: '有人看，卻沒人來找我' },
      ],
      bar: '卡在哪裡，就從那一章讀起',
    },
    contrast: { line: '【觀看和分享】／要一起看', sub: '這是我隔一個禮拜發的兩篇文。兩個數字一起看，才知道下一篇怎麼寫。' },
    change: {
      line: '發完一篇，／知道【接下來做什麼】',
      scene: { src: art('b4'), alt: '一個人看著手機，在筆記本上打勾，牆上釘著一排小紙卡' },
      rows: [
        ['每天坐著想今天要發什麼', '從自己的工作／和經驗找題目'],
        ['爆了一篇就想再爆一篇', '從爆文找／值得接著寫的題目'],
        ['有人看就覺得經營得不錯', '檢查讀者知不知道／能找你做什麼'],
      ],
      bar: '知道哪些做法值得繼續',
    },
    inside: {
      line: '翻開書，／看看【我是怎麼做的】',
      sub: '拿自己發過的千篇貼文，一篇篇回頭看。',
      photo: { src: art('inside-b'), width: 1536, height: 1024, alt: '平板上是書裡第 81 頁的貼文分布圖和第 73 頁的發文前檢查，手機上是第 260 頁的隨身頁' },
      notes: ['1,017 篇的觀看與分享', '發文前的六題檢查', '卡住時翻開的隨身頁'],
    },
    toc: {
      line: '經營脆會遇到的／【十六個問題】',
      sub: '卡在哪裡，就從哪一章開始讀。',
      parts: [
        { name: '我到底有什麼好發的？', chapters: [1, 2, 3] },
        { name: '為什麼這篇有人看，那篇沒有？', chapters: [4, 5, 6] },
        { name: '有人看了，然後呢？', chapters: [7, 8, 9, 10, 11] },
        { name: 'AI 可以幫我做到哪裡？', chapters: [12, 13] },
        { name: '怎麼一直做下去？', chapters: [14, 15, 16] },
      ],
    },
    quotes: {
      line: '有幾句話／想〔先跟你說〕',
      photo: { src: art('quotes-b'), width: 1254, height: 1254, alt: '攤開的書上，用紅色螢光筆劃了兩句話' },
      items: [
        { text: '別人需要知道的東西，常常比你打算教的還要更前面。', from: '第二章' },
        { text: '一個人點下追蹤的那一天，往往已經不是他第一次看到你了。', from: '第八章' },
        { text: '只要還沒發出去，就不會有人因為看了它們而來找我。', from: '第十四章' },
      ],
    },
    take: {
      line: '讀完之後，／還能【拿出來用】',
      sub: '一張隨身頁、七個月底問題、六段 AI 指令。',
      photo: { src: art('take-b'), width: 1254, height: 1254, alt: '紙上印著書裡第 261 頁，每個月留一頁的七個問題，旁邊有人拿著筆' },
    },
    whom: {
      line: '這本書寫給／【這三種人】',
      scenes: [
        { src: art('bw1'), alt: '一個人對著空白的紙，桌上堆滿自己平常工作用的東西', text: '想開始經營，／卻不知道／要寫什麼的人' },
        { src: art('bw2'), alt: '一個人踮著腳用捲尺量最高的那根長條，沒看到旁邊紅色的矮柱', text: '發完只知道／看觀看數的人' },
        { src: art('bw3'), alt: '一個人在台上拿著麥克風，低頭看著空空的錢包', text: '有人看，／卻不知道怎麼／做成生意的人' },
      ],
      skip: '如果你目前沒有要經營脆，這本可以先不用買。',
    },
    writer: {
      line: '寫了一年半，／我想【回頭看看】',
      body: ['我在脆上寫了一年半，這次把以前發過的貼文重新拿出來看。', '我想弄清楚哪些做法值得繼續，哪些可以不用再花時間。'],
    },
  },
};

/** 《AI 做完了》第三張：左邊現在，右邊讀完 */
export const twoWays = [
  { name: '自己搬資料', src: art('a4'), alt: '一個人抱著紙在滾輪裡一直跑', steps: ['貼資料給 AI', '等它回答', '貼回文件'] },
  { name: 'AI 直接做', src: art('a5'), alt: '小機器人坐在資料夾裡改文件，旁邊的人端著咖啡看', steps: ['指定資料夾', '說你想怎麼改', '打開檔案看成果'] },
];

/** 《發完》第三張：序章的兩篇脆文。hot 是要放大的那個數字 */
export const samplePosts = [
  {
    name: '觀看數較高',
    hot: 'views',
    date: '2026-09-17',
    url: 'https://www.threads.com/@cab_late/post/DdX6BQTGDKc',
    lines: ['想到上週上課的時候，有人忘記帶筆電來上課，然後上完第一天後...', '他直接去買了一台筆電！'],
    views: '138,761',
    shares: '58',
  },
  {
    name: '分享數較高',
    hot: 'shares',
    date: '2026-09-10',
    url: 'https://www.threads.com/@cab_late/post/DdHG9S-FCez',
    lines: ['最簡單的 AI Agent 有什麼前置作業嗎？', '就是你開好一個資料夾，東西都放進去，再去 Claude 或 Codex，把專案設定在這個資料夾路徑。'],
    views: '57,417',
    shares: '365',
  },
];

export const faqLine = '買書前，／你可能【想問這些】';

/** only：只在那一本的頁面出現；沒寫的兩本和總頁都用 */
export const bookFaq: { question: string; answer: string; only?: string }[] = [
  { question: '買完怎麼拿到書？', answer: '現在是預購，12 月 31 日前交書。在 Portaly 付款後會拿到下載連結，書放好之後，打開同一個連結就能下載 PDF，手機、平板、電腦都能看，也可以印出來。' },
  {
    question: '我不會寫程式，看得懂嗎？',
    answer: `看得懂。如果想跟著${handoff.title}實際操作，準備一台能安裝桌面版 ChatGPT 或 Antigravity 的電腦就可以，書裡會一步一步帶你做。`,
    only: handoff.slug,
  },
  { question: '我不是做 AI 的，也用得上嗎？', answer: '用得上。我在書裡也直接承認，講 AI 的文確實比較容易有人看。所以書中也用甜點、單車維修、居家收納這些行業當例子，示範怎麼從自己的專業找題目、整理個人頁。', only: posting.slug },
  { question: '我才剛開始，追蹤很少，看得懂嗎？', answer: '可以。第一章就從為什麼要經營脆開始，第六章專門講追蹤人數還很少時，怎麼讓別人看到你。每章結尾也都有一件可以自己動手試的事。', only: posting.slug },
  ...(posting.list && posting.until ? [{ question: '現在預購和之後買，內容一樣嗎？', answer: `內容完全一樣，差在價格。預購價 ${formatPrice(posting.price)}，到 ${formatDay(posting.until)}；之後 ${formatPrice(posting.list)}。`, only: posting.slug }] : []),
  { question: '可以退款嗎？', answer: '可以。收到書之後 7 天內覺得不適合，寫信給我就能退款。檔案打不開，或不小心重複付款，也寫信給我，我會處理。' },
];

export const whichFirst = {
  question: '要先看哪一本？',
  answer: `兩本可以分開讀。如果你每天用 AI，做完的東西卻還得自己收尾，先看${handoff.title}。如果你想知道發文除了累積觀看數，還能為自己做些什麼，先看${posting.title}。`,
};

/** 購買那一段的大標：只賣一本時用 solo */
export const offerLine = { solo: '下一篇開始，／寫得更【有方向】', both: '選一種／【買法】' };
/** 只賣一本時，價格旁邊那句 */
export const soloLine: Record<string, string> = { [posting.slug]: '從不知道要發什麼，／到有需要的人知道來找你' };

/** 總頁 */
export const shelf = {
  line: '你現在／【比較想學哪個？】',
  sub: '一本教你用 AI 做事，一本教你經營脆。',
  picks: { [handoff.slug]: '讓 AI 做事，也知道怎麼驗收', [posting.slug]: '從找發文題目，／到思考怎麼做生意' } as Record<string, string>,
};
