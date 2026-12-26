/**
 * 實體課和企業內訓的聯絡窗口：數位簡報室（原騰科技）。
 * Cab 2026-12-26：「課程 內訓直接可以讓大家與他們聯繫。」「logo跟很多資訊以數位簡報室為主」「要盡量吸引人來問」
 * 所以企業內訓頁用他們的 logo、顏色和資料，不列我們自己的課程方案，按鈕直接開他們的 LINE。
 * 諮詢、線上課、演講和內容合作還是找 Cab。
 * 聯絡方式、數字、常見問題都取自 tbr.digital/ai-training（2026-12-26 核對），他們改了這裡要跟著改。
 */
export const trainingPartner = {
  name: '數位簡報室',
  logo: { src: '/images/partners/tbr-logo.webp', width: 1000, height: 240, alt: '數位簡報室' },
  lineUrl: 'https://lin.ee/WmY0s0p',
  email: 'service@tbr.digital',
  siteUrl: 'https://tbr.digital/ai-training?utm_source=cablate&utm_medium=personal_site&utm_campaign=training',
  facts: [
    ['100+', '個企業品牌找他們上過課'],
    ['12,000+', '位學員'],
    ['11', '位顧問與講師'],
  ],
} as const;

export const partnerMail = `mailto:${trainingPartner.email}?subject=${encodeURIComponent('想辦 AI 課程（從 Cab 的網站來）')}`;
