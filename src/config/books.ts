/**
 * 電子書 /books/ 的唯一設定：價格、購買連結、目錄都在這裡，頁面只負責排版。
 *
 * - 價格跟 Portaly 後台一致：price 是現在收的錢，list 是劃線的原價，until 是這個價格的最後一天。
 * - 預購價結束：price 改成 list 的數字、list 和 until 改成 null，Portaly 同一天改。
 * - 交書後：delivery 改成「付款後馬上下載」、preorder 改成 false。
 * - onSale 是 false 的書不建頁面、全站不提。兩本都先關著（Cab 2026-12-26：「電子書先別上」）。
 *   要賣《發完》時：onSale 改 true、價格和日期改成新的、public/_redirects 的 /books/ 改回書頁、課程頁和首頁把書加回去。
 *   只賣一本時，「電子書」直接連到那本的頁面；兩本都賣時，把 src/pages/_books.astro 改回 books.astro、
 *   拿掉 public/_redirects 裡 /books/ 那兩行，再填好 bundle 的價格。
 * - 商品還沒建好的先指到 Portaly 商店首頁；正式部署時 scripts/build.js 會擋下來。
 * - questions 的 ask 照書裡「一頁看完」和「你現在卡在哪裡」的原文，answer 寫這章會給什麼，書改版時一起改。
 */

export interface BookQuestion {
  ask: string;
  /** 這一章會給讀者什麼 */
  answer: string;
  chapter: string;
}

export interface Book {
  slug: string;
  title: string;
  published: string;
  cover: { src: string; alt: string };
  summary: string;
  /** 官網要不要賣這本 */
  onSale: boolean;
  price: number;
  /** 劃線的原價；沒有優惠時是 null */
  list: number | null;
  /** 現在這個價格的最後一天，YYYY-MM-DD；沒有優惠時是 null */
  until: string | null;
  /** 買了之後什麼時候拿得到，寫在購買鈕下面 */
  delivery: string;
  preorder: boolean;
  buyUrl: string;
  questions: BookQuestion[];
}

const STORE = 'https://portaly.cc/CabLate';

export const formatPrice = (value: number) => `NT$${value.toLocaleString('en-US')}`;
/** 2026-12-30 → 12 月 30 日 */
export const formatDay = (day: string) => `${Number(day.slice(5, 7))} 月 ${Number(day.slice(8, 10))} 日`;

export const books: [Book, Book] = [
  {
    slug: 'ai-handoff',
    title: '《AI 做完了，可以交出去嗎？》',
    published: '2026-12',
    cover: { src: '/images/books/ai-handoff-cover.webp', alt: '《AI 做完了，可以交出去嗎？》封面：白底黑字書名，一個人趴在地上拿放大鏡檢查，下方紅色書腰' },
    summary: '會用 ChatGPT，卻還在對話框和文件之間複製貼上。這本書從一個資料夾開始，教你怎麼交代工作，又怎麼確認做好的東西可以拿去用。',
    onSale: false,
    price: 990,
    list: null,
    until: null,
    delivery: '預購，12/31 前交書',
    preorder: true,
    buyUrl: `${STORE}/product/8sajAYlnrpwkmNwBntga`,
    questions: [
      { ask: '為什麼我用 AI 做事，還是要一直複製貼上？', answer: '讓 AI 直接在指定的工作資料夾裡讀取、建立與修改檔案。', chapter: '第 1 章' },
      { ask: '換個對話，難道又要重新教 AI 一次？', answer: '把工作資料、範本與判斷標準留在資料夾裡，讓新的對話也能接著做。', chapter: '第 2 章' },
      { ask: '明明講得很清楚，AI 怎麼還是做錯方向？', answer: '動手前先讓 AI 說明它打算怎麼做，以及替你做了哪些假設。', chapter: '第 3 章' },
      { ask: 'AI 做完的東西，我怎麼知道能不能用？', answer: '站在成果使用者的角度實際驗收，確認重要資訊與判斷依據。', chapter: '第 4 章' },
      { ask: '為什麼每次做差不多的事，都要花那麼多額度？', answer: '先把事情做對一次，再改善那些需要反覆溝通與糾正的地方。', chapter: '第 5 章' },
      { ask: '我到底需不需要學 Skill、MCP？', answer: '先分清楚哪些是共用規則、特定工作的做法，以及取得資料所需的工具。', chapter: '第 6 章' },
      { ask: '怎麼讓 AI 自己做事，不用一直回它「繼續」？', answer: '先確認做法，再交代完成條件、停止條件，並讓 AI 持續記錄進度。', chapter: '第 7 章' },
      { ask: '哪些工作可以全自動化，哪些不行？', answer: '讓 AI 處理需要理解的工作、用固定流程控制必要步驟，將需要負責的決定留給自己。', chapter: '第 8 章' },
      { ask: '有必要同時使用好幾家的 AI 嗎？', answer: '先用好一個主力 AI，遇到明確的瓶頸，再找其他模型協助或獨立審查。', chapter: '第 9 章' },
      { ask: '怎麼讓同事也能用我的方式把事情做好？', answer: '把做法、判斷理由與審閱標準留下來，實際讓同事接手一次。', chapter: '第 10 章' },
    ],
  },
  {
    slug: 'threads-after-posting',
    title: '《發完，然後呢？》',
    published: '2026-12',
    cover: { src: '/images/books/threads-after-posting-cover.webp', alt: '《發完，然後呢？》封面：一則 Threads 貼文寫著「發完，」，底下的留言問「然後呢？」，下方紅色書腰寫著有人看，還要有人記得你' },
    summary: '我重看了一年半發過的 1,000 多篇脆文，把有用的做法和白忙一場的經驗都寫下來，讓你也能回頭看看自己的帳號。',
    onSale: false,
    price: 799,
    list: 1499,
    until: '2026-12-30',
    delivery: '12 月 31 日前交書',
    preorder: true,
    buyUrl: `${STORE}/product/4l6sHHY3riq8MI40NiUe`,
    questions: [
      { ask: '我到底為什麼要經營脆？', answer: '從十萬觀看和十幾個合作邀約二選一開始，寫下你希望誰想起你。', chapter: '第一章' },
      { ask: '我沒有什麼東西好發', answer: '從別人問你的問題、今天做過的事下手，再讓 AI 幫你挖出題目。', chapter: '第二章' },
      { ask: '我的行業很冷門，誰要看？', answer: '大家在吵的事，只挑自己懂的來講，也從客人接下來的煩惱找題目。', chapter: '第三章' },
      { ask: '我不會寫開頭，也不知道一篇文要怎麼排', answer: '同一件事的五種開頭，後面寫什麼、要不要放圖，附發文前的六題檢查。', chapter: '第四章' },
      { ask: '觀看突然掉了，是不是被演算法壓了？', answer: '連結放哪、幾點發、一天幾篇，拿我自己的數據和官方說法一題一題對。', chapter: '第五章' },
      { ask: '我沒什麼追蹤，要怎麼讓別人看到我？', answer: '留言也能讓人認識你。先看四件事再留，留完記得回去看那個人。', chapter: '第六章' },
      { ask: '有一篇爆了，然後呢？', answer: '後台每一格數字在說什麼，再拿你自己的三篇文來比一次。', chapter: '第七章' },
      { ask: '文章有流量，追蹤卻一直上不去', answer: '照順序整理簡介和置頂，再請一個不熟你的人幫你看一次。', chapter: '第八章' },
      { ask: '以前寫過的文，就這樣沉下去了嗎？', answer: '挑出值得再發的舊文，把說過的話、收到的問題變成下一篇。', chapter: '第九章' },
      { ask: '有人看，可是沒有人來找我、也沒有人付錢', answer: '第一個商品還沒做就先問，再寫一段話，讓人知道你能幫什麼。', chapter: '第十章' },
      { ask: '有人找我合作了，不知道怎麼談、怎麼報價', answer: '報價前要算進去的時間、談到哪裡該停，還有一段能直接回私訊的話。', chapter: '第十一章' },
      { ask: '有人說我的文很像 AI', answer: '把名字遮起來，看別人認不認得出是你，再補上少掉的細節。', chapter: '第十二章' },
      { ask: '想讓 AI 幫忙，結果愈改愈累', answer: '哪些事交給 AI、哪些自己來，每次留下三樣東西給下一篇用。', chapter: '第十三章' },
      { ask: '明明有東西，卻一直沒拿出來', answer: '找一個自己撐得下去的分享方式，這個禮拜先做兩件事。', chapter: '第十四章' },
      { ask: '怕被人說話，草稿一直放著沒發', answer: '被說賣課仔、被說文章無聊，哪些話要聽，哪些可以放著。', chapter: '第十五章' },
      { ask: '想停下來檢查一次，決定下個月做什麼', answer: '每個月留一頁、回答七個問題，下個月只挑一件事改。', chapter: '第十六章' },
    ],
  },
];

/** 官網現在賣的書 */
export const onSale = books.filter((book) => book.onSale);
/** 全站「電子書」連到哪裡：只賣一本就直接進那本的頁面 */
export const booksHref = onSale.length === 1 ? `/books/${onSale[0].slug}/` : '/books/';

/** 兩本一起買，兩本都 onSale 才會出現 */
export const bundle: { price: number; after: number | null; until: string; delivery: string; buyUrl: string } = {
  price: 1490,
  after: 1990,
  until: '12 月 30 日',
  delivery: '兩本都是預購，12 月 31 日前交書',
  buyUrl: `${STORE}/product/PbejuIUh2CGxQGl1lwBi`,
};

/** 兩本分開買要多少，也是合購旁邊的劃線價 */
export const separately = books[0].price + books[1].price;
export const saved = separately - bundle.price;
