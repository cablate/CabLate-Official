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
    promise: '我會把自己用 AI 遇到的問題、後來的做法寫進電子報。',
    cadence: '有新的 PDF、課程或講座也會寄給你，隨時都可以一鍵退訂。',
    privacyUse: '寄送電子報內容，以及新課程、手冊更新或公開活動的通知',
    // Kit 的確認信 2026-12-09 已關，送出就完成訂閱；重新打開確認信時，這兩句要一起改回來
    successMessage: '訂閱完成。PDF 可以直接從下方下載，之後有新的資源也會寄給你。',
    formNote: '送出即完成訂閱，可隨時退訂。',
    // 拿訂閱禮的框上方說明：送出前講清楚會訂閱電子報（文案：文章桌 .回稿/資源中心文案-修3.md 版本一）
    giftDisclosure: '填寫 email 即可當場下載，並訂閱 Cab 的 AI 實戰電子報。',
  },

  // External service IDs
  ga4Id: 'G-HY45BRFPS6',
  gscVerification: 'JtR8mljV6TbefiOMzYMBg5Lgkv2GLkOkTH9FP5-ZDTA',
  convertKit: {
    formId: '8921948',
    uid: '2fbc45ae53',
  },
} as const;
