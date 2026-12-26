export type PageOgVisual =
  | {
      type: 'none';
    }
  | {
      type: 'photo';
      src: string;
      position?: string;
      note: string;
    }
  | {
      type: 'index';
      mark: string;
      lines: string[];
    };

export interface PageOgEntry {
  slug: string;
  label: string;
  badge: string;
  eyebrow: string;
  headline: string[];
  description: string;
  footer: string;
  accent: string;
  accentSoft: string;
  visual: PageOgVisual;
  imageAlt: string;
}

export const pageOgEntries: PageOgEntry[] = [
  {
    slug: 'home',
    label: 'CabLate',
    badge: 'AI 協作・工作流程設計',
    eyebrow: '嗨，我是 Cab',
    headline: ['AI 課上完，大家真的有', '用在工作上嗎？'],
    description: '工程師出身的 AI 講師，從農會推廣人員教到外商工程團隊。',
    footer: '企業內訓・講座・工作坊',
    accent: '#6c4ccf',
    accentSoft: '#e6a56f',
    visual: { type: 'none' },
    imageAlt: 'CabLate：AI 課上完，大家真的有用在工作上嗎？',
  },
  {
    slug: 'expertise',
    label: 'AI 工作流健檢',
    badge: '免費健檢',
    eyebrow: '約 3 分鐘，不用留資料',
    headline: ['AI 一直做錯？', '先找出問題在哪裡'],
    description: '照五個問題檢查：任務、資料、工具、進度、驗收。',
    footer: '五個問題・一個下一步',
    accent: '#466a62',
    accentSoft: '#d49a67',
    visual: { type: 'none' },
    imageAlt: 'AI 工作流健檢：AI 一直做錯？先找出問題在哪裡',
  },
  {
    slug: 'courses',
    label: '課程與手冊',
    badge: '課程與手冊',
    eyebrow: '不用從頭學一遍',
    headline: ['AI 用到哪裡，', '就從哪裡開始學'],
    description: '免費健檢、講座、AgentSkill 課程和 Claude Code 手冊。',
    footer: '課程和手冊都能免費試看',
    accent: '#7653bd',
    accentSoft: '#d39162',
    visual: { type: 'none' },
    imageAlt: 'CabLate 課程與手冊：AI 用到哪裡，就從哪裡開始學',
  },
  {
    slug: 'consulting',
    label: '專案諮詢',
    badge: '一次 60 分鐘',
    eyebrow: '一對一線上，確認適合才收費',
    headline: ['專案卡住了？', '一起看 60 分鐘'],
    description: '一起看做過什麼、卡在哪裡，決定接下來先做什麼。',
    footer: 'NT$5,000・結束後留一頁行動卡',
    accent: '#b36d45',
    accentSoft: '#6f57b6',
    visual: { type: 'none' },
    imageAlt: '專案諮詢：專案卡住了？一起看 60 分鐘',
  },
  {
    slug: 'enterprise',
    label: '企業內訓與講座',
    badge: '內訓・工作坊・講座',
    eyebrow: '數位簡報室 × Cab',
    headline: ['AI 帳號買了，', '同事還是不會用？'],
    description: '主題還沒想好、預算還沒定，都可以先問。',
    footer: '用 LINE 問數位簡報室・需求訪談不收費',
    accent: '#3f569b',
    accentSoft: '#f6b04e',
    visual: { type: 'none' },
    imageAlt: 'AI 帳號買了，同事還是不會用？用 LINE 問數位簡報室',
  },
  {
    slug: 'about',
    label: '關於 Cab',
    badge: '工程師・講師',
    eyebrow: '每天用 Claude Code 工作',
    headline: ['我是 Cab，', '工程師出身的 AI 講師'],
    description: '做過政府標案系統，現在教企業內訓、寫課、做開源工具。',
    footer: '工程・教學・開源',
    accent: '#5f4da1',
    accentSoft: '#c98258',
    visual: { type: 'none' },
    imageAlt: '關於 Cab：工程師出身的 AI 講師',
  },
  {
    slug: 'subscribe',
    label: 'CabLate',
    badge: '電子報',
    eyebrow: '',
    headline: ['Cab 的 AI 實戰電子報'],
    description: '',
    footer: '免費訂閱',
    accent: '#6c4ccf',
    accentSoft: '#e6a56f',
    visual: { type: 'none' },
    imageAlt: '訂閱 Cab 的電子報：AI 實戰經驗與資源分享',
  },
];

export const pageOgBySlug = Object.fromEntries(pageOgEntries.map((entry) => [entry.slug, entry]));
