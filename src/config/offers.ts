/**
 * 訂閱禮（填 email 就當場拿到的檔案）的唯一設定。
 *
 * - 每一筆會產生一頁 /get/<slug>/，頁面用同一個訂閱框，送出後當場出現這筆的下載鈕。
 * - DEFAULT_OFFER_SLUG 決定全站其他訂閱框（文章結尾、電子報頁、文章內嵌框）送出後給哪一份。
 * - 換禮物或加新的（skill、zip……）：把檔案放進 public/downloads/gifts/，在這裡加一筆；
 *   放在 gifts/ 底下的檔案會自動帶 noindex（見 public/_headers），不會直接出現在搜尋結果。
 * - 文案正本在文章桌 出口/網站/資源中心/.回稿/，這裡只搬字。
 */

export interface Offer {
  slug: string;
  /** 資源名稱（頁面 H1、資源中心卡片標題） */
  name: string;
  /** 形式，例如「27 頁中文 PDF」「Claude Code skill（zip）」 */
  format: string;
  /** 領取頁第一眼的大標（寫法見 BigLine.astro），一行不超過八個字 */
  hook: string;
  /** 領取頁「翻開看看」：images/gifts/<slug>-inside-1～3.webp 各是哪一頁 */
  inside: string[];
  /** 領取頁封面後面的底色：黃封面不要再放黃底 */
  stage: 'pop' | 'mist';
  /** 一句話：它解決什麼問題 */
  summary: string;
  /** 資源中心那一列用的一句話：適合誰 */
  fit: string;
  /** 領取頁「裡面有什麼」那一段的標題 */
  insideTitle: string;
  points: string[];
  /** 來源或授權說明，沒有就省略 */
  source?: string;
  /** 頁面上顯示的小封面：寬 360 的 webp（原圖留給 og.cover），首頁、資源中心、領取頁共用 */
  cover?: { src: string; width: number; height: number; alt: string };
  /** 連結預覽封面（/og/get/<slug>.png，1200×630）：膠囊字、一句解決什麼問題、底部行動句、檔案真封面（public/ 底下路徑） */
  og?: { badge: string; audience: string; footer: string; cover: string };
  file: {
    href: string;
    /** 送出後出現的下載鈕文字 */
    label: string;
  };
  /** 文章內嵌框上方那行 */
  inlineTitle: string;
  submitLabel: string;
  seo: { title: string; description: string };
}

export const offers: Offer[] = [
  {
    slug: 'lauren-tan-let-ai-work',
    name: '《讓 AI 值得放手：Lauren Tan 的方法》',
    format: '27 頁中文 PDF',
    hook: '哪些工作，／【能放手給 AI】',
    inside: ['從盯著看到放手，分四個階段', '同一個錯再出現，先改哪裡', '寫文章、做簡報怎麼套用'],
    stage: 'pop',
    summary: '讓 AI 更難犯錯，學會判斷哪些工作可以交給它，不用自己從頭盯到尾。',
    fit: '事情交給 AI 之後，自己卻還得從頭到尾盯著？這份教你怎麼降低出錯的機會，判斷哪些工作可以放心交給它。',
    insideTitle: '怎麼減少 AI 出錯的機會？',
    points: [
      '同一個錯誤的五種擋法，看哪一種更有效。',
      '今天就能試的三件事，平常不寫程式的人也用得上。',
      '13 條可以照做的建議，附上原文和影片時間點。',
    ],
    source: '由 Cab 整理 Lauren Tan 的公開演講、長文與開源專案，觀念全部出自她的公開內容，她沒有參與整理，也沒有替內容背書。',
    cover: {
      src: '/images/gifts/lauren-tan-let-ai-work-thumb.webp',
      width: 360,
      height: 510,
      alt: '《讓 AI 值得放手》封面：橘底，「錯」字一層層變少，右邊是 Lauren Tan 的公開頭像，下方大字寫著書名',
    },
    og: {
      badge: '免費',
      audience: '讓 AI 更難犯錯，學會判斷哪些工作可以交給它，不用自己從頭盯到尾。',
      footer: '填 email 免費下載',
      cover: 'images/gifts/lauren-tan-let-ai-work-cover.png',
    },
    file: {
      href: '/downloads/lauren-tan-let-ai-work.pdf',
      label: '下載《讓 AI 值得放手：Lauren Tan 的方法》（27 頁 PDF）',
    },
    inlineTitle: '免費下載《讓 AI 值得放手》（27 頁 PDF）',
    submitLabel: '免費下載 PDF',
    seo: {
      title: '免費下載《讓 AI 值得放手》（27 頁 PDF）',
      description: '免費 AI 實戰中文 PDF，整理 Cursor 工程師 Lauren Tan 的 AI 防錯方法。從工作環境、執行限制到成果驗收，學會怎麼減少 AI 出錯，判斷哪些工作可以放心交給它。',
    },
  },
  {
    slug: 'beyond-prompts-ai-agent',
    name: '《比提示詞更重要的事：AI Agent 的核心協作心法》',
    format: '26 頁中文 PDF',
    hook: '教過 AI 的事，／【不用再教一遍】',
    inside: ['哪些能查證、哪些要自己判斷', '提醒要留在哪三個地方', '一句話裡，有哪些沒交代清楚'],
    stage: 'mist',
    summary: '學會怎麼把工作交給 AI、檢查成果，並把做對的方法留下來，下次不用重新教。',
    fit: '昨天才教過 AI 的事，今天又要教一遍？這份教你怎麼把做對過的方法留下來，讓它下次照著做。',
    insideTitle: '這份 PDF 可以幫你改善哪些事？',
    points: [
      '用每日開工單和復盤報告，讓 AI 下次開工用得上今天的經驗。',
      '從大膽許願、程式碼減半、連結檢查與 Reels 剪輯案例，看怎麼讓 AI 自己找做法。',
      '用規則、正反範例、檢查腳本和不同模型的測試，減少同樣的錯一直發生。',
    ],
    source: '整理自 Cab 2026 年 12 月 20 日在台中 Claude 小聚的講座〈比提示詞更重要的事〉，含現場問答。',
    cover: {
      src: '/images/gifts/beyond-prompts-ai-agent-thumb.webp',
      width: 360,
      height: 510,
      alt: '《比提示詞更重要的事》封面：「比提示詞」寫在輸入框裡，框外的「事」字佔滿下半張',
    },
    og: {
      badge: '免費',
      audience: '學會怎麼把工作交給 AI、檢查成果，並把做對的方法留下來，下次不用重新教。',
      footer: '填 email 免費下載',
      cover: 'images/gifts/beyond-prompts-ai-agent-cover.png',
    },
    file: {
      href: '/downloads/gifts/beyond-prompts-ai-agent.pdf',
      label: '下載《比提示詞更重要的事》（26 頁 PDF）',
    },
    inlineTitle: '免費下載《比提示詞更重要的事》（26 頁 PDF）',
    submitLabel: '免費下載 PDF',
    seo: {
      title: '比提示詞更重要的事：AI Agent 的核心協作心法',
      description: 'Cab 台中小聚講座整理，分享如何透過每日復盤、大膽許願、成果驗收改善 AI 協作，以及判斷哪些工作值得全自動化。26 頁中文 PDF，填寫 email 即可免費下載。',
    },
  },
];

export const DEFAULT_OFFER_SLUG = 'lauren-tan-let-ai-work';

export function getOffer(slug: string = DEFAULT_OFFER_SLUG): Offer {
  const offer = offers.find((item) => item.slug === slug);
  if (!offer) throw new Error(`offers.ts 找不到 slug「${slug}」`);
  return offer;
}
