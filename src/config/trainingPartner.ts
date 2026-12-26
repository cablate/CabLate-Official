/**
 * 實體課和企業內訓的聯絡窗口：數位簡報室（原騰科技）。
 * Cab 2026-12-26：「課程 內訓直接可以讓大家與他們聯繫。」所以這兩件事不走我們的申請表，按鈕直接開他們的 LINE。
 * 諮詢、線上課、演講和內容合作還是找 Cab。
 * 聯絡方式取自 tbr.digital（2026-12-26 核對），他們改了這裡要跟著改。
 */
export const trainingPartner = {
  name: '數位簡報室',
  lineUrl: 'https://lin.ee/WmY0s0p',
  email: 'service@tbr.digital',
  siteUrl: 'https://tbr.digital/ai-training?utm_source=cablate&utm_medium=personal_site&utm_campaign=training',
} as const;

export const partnerMail = `mailto:${trainingPartner.email}?subject=${encodeURIComponent('想辦 AI 課程（從 Cab 的網站來）')}`;
