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
  /** 一句話：它解決什麼問題 */
  summary: string;
  /** 資源中心那一列用的一句話：適合誰 */
  fit: string;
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
    summary: '從工作環境到成果驗收，搞懂怎麼讓 AI 很難做錯，以及怎麼判斷自己能不能放手。',
    fit: '適合已經讓 AI 動手做事，卻還不敢放手的人。',
    points: [
      '一個錯誤由強到弱的五種擋法',
      '今天就能試的三件事，以及非程式工作的套用方式',
      '13 條可照做的建議，附原文與影片時間點連結',
    ],
    source: '由 Cab 整理 Lauren Tan 的公開演講、長文與開源專案，觀念全部出自她的公開內容，她沒有參與整理，也沒有替內容背書。',
    cover: {
      src: '/images/gifts/lauren-tan-let-ai-work-thumb.webp',
      width: 360,
      height: 510,
      alt: '《讓 AI 值得放手》封面：一個錯誤的五種擋法，由強到弱排成五條',
    },
    og: {
      badge: '免費',
      audience: '從工作環境到成果驗收，搞懂怎麼讓 AI 很難做錯，以及怎麼判斷自己能不能放手。',
      footer: '填 email 免費下載',
      cover: 'images/gifts/lauren-tan-let-ai-work-cover.png',
    },
    file: {
      href: '/downloads/lauren-tan-let-ai-work.pdf',
      label: '下載《讓 AI 值得放手：Lauren Tan 的方法》（27 頁 PDF）',
    },
    inlineTitle: '免費下載《讓 AI 值得放手》（27 頁 PDF）',
    submitLabel: '取得 PDF',
    seo: {
      title: '免費下載《讓 AI 值得放手》（27 頁 PDF）',
      description: '從工作環境到成果驗收，搞懂怎麼讓 AI 很難做錯，以及怎麼判斷自己能不能放手。填寫 email 即可免費下載。',
    },
  },
  {
    slug: 'beyond-prompts-ai-agent',
    name: '《比提示詞更重要的事：AI Agent 的核心協作心法》',
    format: '26 頁中文 PDF',
    summary: '搞清楚哪些事該交給 AI、怎麼驗收，以及怎麼讓它下次不再犯同樣的錯。',
    fit: '適合每天在用 AI，同樣的錯卻一直重來的人。',
    points: [
      '我的每日開工單與復盤報告做法，讓每次使用 AI 的經驗都能累積到下一次。',
      '透過大膽許願、程式碼減半、連結檢查與 Reels 剪輯案例，理解怎麼讓 AI 自己想做法。',
      '透過規則、正反範例、檢查腳本與不同模型的測試，讓 AI 的工作流程更穩定。',
    ],
    source: '整理自 Cab 2026 年 12 月 20 日在台中 Claude 小聚的講座〈比提示詞更重要的事〉，含現場問答。',
    cover: {
      src: '/images/gifts/beyond-prompts-ai-agent-thumb.webp',
      width: 360,
      height: 510,
      alt: '《比提示詞更重要的事》封面：人把文件交給機械手，機械手交回打勾的文件',
    },
    og: {
      badge: '免費',
      audience: '搞清楚哪些事該交給 AI、怎麼驗收，以及怎麼讓它下次不再犯同樣的錯。',
      footer: '填 email 免費下載',
      cover: 'images/gifts/beyond-prompts-ai-agent-cover.png',
    },
    file: {
      href: '/downloads/gifts/beyond-prompts-ai-agent.pdf',
      label: '下載《比提示詞更重要的事》（26 頁 PDF）',
    },
    inlineTitle: '免費下載《比提示詞更重要的事》（26 頁 PDF）',
    submitLabel: '免費領取',
    seo: {
      title: '比提示詞更重要的事：AI Agent 的核心協作心法',
      description: 'Cab 台中小聚講座整理，從每日復盤、大膽許願、成果驗收到全自動的邊際效益，分享我實際使用 AI 的協作心法。26 頁 PDF，填 email 即可免費下載。',
    },
  },
];

export const DEFAULT_OFFER_SLUG = 'lauren-tan-let-ai-work';

export function getOffer(slug: string = DEFAULT_OFFER_SLUG): Offer {
  const offer = offers.find((item) => item.slug === slug);
  if (!offer) throw new Error(`offers.ts 找不到 slug「${slug}」`);
  return offer;
}
