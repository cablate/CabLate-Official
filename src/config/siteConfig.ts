/**
 * 網站數字與連結集中管理
 * 所有需要動態更新的數字、連結都在這裡修改，不要 hardcode 在頁面裡。
 */

export function withCabAiAttribution(url: string, campaign: string) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}utm_source=cablate&utm_medium=personal_site&utm_campaign=${encodeURIComponent(campaign)}`;
}

export const siteConfig = {
  /** 社群 */
  threadsUrl: 'https://www.threads.net/@cab_late',
  githubUrl: 'https://github.com/cablate',

  /** 公開聯絡方式 */
  contactEmail: 'cablate@cablate.com',

  /** CabAI 學習、商品與社群入口 */
  cabAi: {
    homeUrl: 'https://cabai.cablate.com/',
    productsUrl: 'https://cabai.cablate.com/products',
    libraryUrl: 'https://cabai.cablate.com/library',
    agentSkillUrl: 'https://cabai.cablate.com/products/agentskill-course',
    handbookUrl: 'https://cabai.cablate.com/products/cc-deep-engineering',
    accountUrl: 'https://cabai.cablate.com/login?callbackUrl=%2Fdashboard',
  },

  /** 電子報對外說法；訂閱頁、確認頁、隱私權政策都引用這裡 */
  newsletter: {
    promise: '我會把 AI 實戰經驗與新的資源透過電子報分享給你。',
    cadence: '課程和講座的消息也會寄給你，隨時都可以一鍵退訂。',
    privacyUse: '寄送電子報內容，以及新課程、手冊更新或公開活動的通知',
    successMessage: '只差最後一步。PDF 可以直接從下方下載，記得到信箱點擊確認信中的按鈕，才算完成電子報訂閱。如果沒看到信，記得到垃圾郵件或促銷分類找一下。',
    formNote: '送出後請到信箱確認，可隨時退訂',
    // 送出後當場給的下載（資源中心）；文案正本：文章桌 出口/網站/資源中心/.回稿/資源中心文案.md 第 5 段
    reward: {
      href: '/downloads/lauren-tan-let-ai-work.pdf',
      title: '免費下載《讓 AI 值得放手》（27 頁 PDF）',
      label: '下載《讓 AI 值得放手：Lauren Tan 的方法》（27 頁 PDF）',
    },
  },

  // External service IDs
  ga4Id: 'G-HY45BRFPS6',
  gscVerification: 'JtR8mljV6TbefiOMzYMBg5Lgkv2GLkOkTH9FP5-ZDTA',
  convertKit: {
    formId: '8921948',
    uid: '2fbc45ae53',
  },
} as const;
