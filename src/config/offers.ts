/**
 * 訂閱禮（填 email 就當場拿到的檔案）的唯一設定。
 *
 * - 每一筆會產生一頁 /get/<slug>/，頁面用同一個訂閱框，送出後當場出現這筆的下載鈕。
 * - DEFAULT_OFFER_SLUG 決定全站其他訂閱框（文章結尾、資源中心、電子報頁、文章內嵌框）送出後給哪一份。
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
  points: string[];
  /** 來源或授權說明，沒有就省略 */
  source?: string;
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
    points: [
      '一個錯誤由強到弱的五種擋法',
      '今天就能試的三件事，以及非程式工作的套用方式',
      '13 條可照做的建議，附原文與影片時間點連結',
    ],
    source: '由 Cab 整理 Lauren Tan 的公開演講、長文與開源專案，觀念全部出自她的公開內容，她沒有參與整理，也沒有替內容背書。',
    cover: {
      src: '/images/articles/lauren-tan-p04-onepage-v4-1.webp',
      width: 1054,
      height: 1494,
      alt: 'PDF 內頁：核心主張、五種擋法與先做的三件事',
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
];

export const DEFAULT_OFFER_SLUG = 'lauren-tan-let-ai-work';

export function getOffer(slug: string = DEFAULT_OFFER_SLUG): Offer {
  const offer = offers.find((item) => item.slug === slug);
  if (!offer) throw new Error(`offers.ts 找不到 slug「${slug}」`);
  return offer;
}
