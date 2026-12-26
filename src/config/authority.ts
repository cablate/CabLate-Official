import { amaHref, latestReplayHref } from './ama';
import { booksHref } from './books';
import { siteConfig, withCabAiAttribution } from './siteConfig';

export const authorityProfile = {
  publicName: 'CabLate',
  alternateName: 'Cab',
  shortBio: '工程師出身的 AI 講師，從農會推廣人員教到外商工程團隊。每天用 Claude Code 工作，也做有人在用的開源工具。',
  authorUrl: 'https://cablate.com/about/',
  sameAs: [
    siteConfig.threadsUrl,
    siteConfig.githubUrl,
  ],
} as const;

/** 全站唯一的作者實體；Article author、ProfilePage mainEntity、Service provider 都用它 */
export const personEntity = {
  '@type': 'Person',
  '@id': `${authorityProfile.authorUrl}#person`,
  name: 'Cab',
  alternateName: 'CabLate',
  url: authorityProfile.authorUrl,
  image: 'https://cablate.com/images/photos/cablate-portrait-real-v1.webp',
  jobTitle: 'AI 講師',
  description: authorityProfile.shortBio,
  knowsAbout: ['Claude Code', 'AI Agent', 'Agent Skill', 'Vibe Coding', '企業 AI 內訓'],
  sameAs: authorityProfile.sameAs,
} as const;

/** 首頁、企業與 About 共用的數字；怎麼算出來的寫在經營桌 官網SEO/2026-12-22-大優化/交辦-第二批.md */
export const proofPoints = [
  { value: '700+', unit: '人', label: '上過我的課', asOf: '2026-12' },
  { value: '40+', unit: '場', label: '講座、工作坊與內訓', asOf: '2026-12' },
  { value: '4.6', unit: '/ 5', label: 'AgentSkill 課程評價', asOf: '2026-12' },
  { value: '1.2 萬+', unit: '人', label: '在 Threads 追蹤我', asOf: '2026-12' },
] as const;

/** 教過的場次；數字依講師與企業培訓經歷主檔和各場課後紀錄，客戶名稱一律寫產業與職能 */
export const companySessions = [
  { time: '2026.12', audience: '建材業的業務、工務、會計', detail: '課前收到 17 項部門需求，下午各部門直接做自己的工作。示範的流程整理成 4 個 Skill，讓他們帶回去用。', format: '實體 6 小時' },
  { time: '2026.10–11', audience: '貿易協會的企業學員', detail: 'Vibe Coding 和 AI 財務流程兩場工作坊，問卷平均分別是 4.75 分（12 份）和 4.47 分（15 份），滿分 5 分。', format: '兩場，各 6 小時' },
  { time: '2026.11', audience: '網路公司的業務、客服、企劃與主管', detail: '開課前先收公司內部遇到的問題，上課當天直接拿來做。', format: '實體 6 小時' },
  { time: '2026.09', audience: '媒體集團的技術研發團隊', detail: '拿開發中的規格、測試和重構來練，學怎麼跟 AI 一起開發。', format: '兩梯，各 6 小時' },
  { time: '2026.09', audience: '外商前端、後端、QA 工程師', detail: '課前收到 31 筆需求，現場以實作、講評和問答為主。', format: '實體 6 小時' },
  { time: '2026.09', audience: '全國性協會的推廣人員', detail: '從整理手上的資料開始，兩天課堂上做出 23 個網站。', format: '實體 16 小時' },
  { time: '2026.08', audience: '證券業 PM、QA、維運', detail: '學員拿自己的業務案例，當場做出工作上用得到的 Agent。', format: '線上 4 小時' },
  { time: '2026.04', audience: '物流與行銷團隊', detail: '沒寫過程式的學員，直接用 Claude 處理自己平常的工作。', format: '實體約 6 小時' },
] as const;

export const publicSessions = [
  { time: '2026.12', title: '〈比提示詞更重要的事〉', detail: '在 Claude 台中小聚講怎麼把工作交給 AI、怎麼確認成果能用，會後整理成 26 頁免費 PDF。', format: '實體 50 分鐘' },
  { time: '2026.10–11', title: 'Vibe Coding 實戰公開課', detail: '用 Codex 帶完 13 章，連開四梯。', format: '四梯' },
  { time: '2026.05–07', title: 'Claude 實戰工作坊', detail: '在台北、台中開課，讓非工程背景的學員用 Claude 整理資料、產出內容、設計自己的工作流程。', format: '每場約 4 小時' },
  { time: '2026.06', title: '台中海線人才培力工作坊', detail: '地方工作者直接用 Claude 做網頁、表格和文件，在課堂上做出能用的成果。', format: '約 5 小時' },
  { time: '2026.02', title: 'AgentSkill 講座', detail: '售出 146 份，問卷平均 4.59 / 5（74 份），後來整理成線上課程。', format: '線上 2 小時' },
  { time: '2025.10', title: '自辦網站資安入門講座', detail: '200 多人報名，講給想自己做網站、卻不熟悉資安的人聽。', format: '線上' },
] as const;

/** 可以上的主題 */
export const teachingTopics = [
  { title: 'Claude 實戰入門', fit: '非技術團隊', note: '平常只拿 AI 來問問題？試著把手上的工作交給它。' },
  { title: '做一個工作上用得到的 Agent', fit: '非工程職、PM、營運', note: '拿平常的業務案例來做，練習怎麼交代任務、怎麼檢查成果。' },
  { title: 'Claude Code／Codex 系統化開發', fit: '工程團隊', note: '直接拿開發需求來做，現場看成果、討論做法。' },
  { title: 'Agent Skill 設計', fit: '已經在用 AI 的人', note: '把這次做對的方法寫進 Skill，下次 AI 照著做。' },
  { title: 'Vibe Coding 做出第一個網站', fit: '完全新手', note: '從零開始，做出能上線的網站。' },
  { title: '網站資安入門', fit: '自己做網站的人', note: '自己做網站容易出哪些安全問題，又該怎麼防。' },
] as const;

/** 公開的開源工具；星數一起更新，日期寫在 openSourceAsOf */
export const openSourceAsOf = '2026-12-22';
export const openSource = [
  { title: 'mcp-google-map', stars: 515, body: '讓 Claude 這類 AI 直接用 Google Maps 查地點、算路線、排行程。', href: 'https://github.com/cablate/mcp-google-map' },
  { title: 'banini-tracker', stars: 396, body: '讓 AI 分析社群貼文、即時推播，再拿後來的股價對答案。', href: 'https://github.com/cablate/banini-tracker' },
  { title: 'claude-code-research', stars: 191, body: '拆解 Claude Code 和 Agent SDK 怎麼運作的研究筆記。', href: 'https://github.com/cablate/claude-code-research' },
  { title: 'Claude-Code-Board', stars: 157, body: '用看板畫面操作 Claude Code。', href: 'https://github.com/cablate/Claude-Code-Board' },
  { title: 'llm-atomic-wiki', stars: 156, body: '照 Karpathy 的 LLM Wiki 做法實際跑過一輪，整理出來的版本。', href: 'https://github.com/cablate/llm-atomic-wiki' },
  { title: 'model-relay', stars: 119, body: '讓 Claude Code 換模型、分派子代理，額度用完自動切換。', href: 'https://github.com/cablate/model-relay' },
] as const;

/** Threads 原句；逐字引用，附日期與貼文 */
export const threadsQuotes = [
  { text: 'AI 很會拆工作，但不一定拆得划算。', date: '2026-07-13', postId: 'DaurrciFNfm' },
  { text: '不要為了自動化，延伸出一個原本讓你做自動化的痛點。', date: '2026-08-26', postId: 'Dcf9y11FHt1' },
  { text: '不然你用的永遠只是 AI，不是「你的 AI」', date: '2026-07-08', postId: 'Dah4EYOFFyb' },
  { text: '如果它說『完成了』但沒有附上驗證或說明，請不要相信，它很可能在騙你。', date: '2026-05-04', postId: 'DX60sO6FOfY' },
  { text: '很多時候並非模型要變聰明，更重要的是會復盤自己怎麼用 AI 的。', date: '2026-02-05', postId: 'DUXdXMUEnBX' },
] as const;

export const primaryNavigationGroups = [
  {
    label: '找我合作',
    items: [
      { label: '企業內訓與講座', href: '/services/enterprise/' },
      { label: '專案諮詢', href: '/services/consulting/' },
    ],
  },
  {
    label: 'Cab × Dustin AMA',
    items: [
      { label: 'AMA 首頁', href: amaHref },
      { label: '下一場', href: `${amaHref}#next` },
      { label: '看回放', href: latestReplayHref },
    ],
  },
  {
    label: '自己學',
    items: [
      { label: '課程與手冊', href: '/courses/' },
      { label: '電子書', href: booksHref },
      { label: '免費資源', href: '/resources/' },
      { label: '文章', href: '/articles/' },
    ],
  },
  {
    label: '關於',
    items: [
      { label: '關於 Cab', href: '/about/' },
    ],
  },
] as const;
