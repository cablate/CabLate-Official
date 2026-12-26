export const serviceApplicationVersion = 'service-application-v4';

export const serviceApplicationOptions = [
  {
    id: 'consulting',
    label: '專案諮詢',
    shortLabel: '60 分鐘付費諮詢',
    summary: '手上有個卡住的專案，想找出問題、比較做法或決定下一步。',
    offerNote: '',
    situationLabel: '你想完成什麼？現在卡在哪裡？',
    situationHelp: '用自己的話描述目前的狀況和試過的方法就好，不用另外整理企劃書。',
    focusQuestion: '這 60 分鐘，你最想解決什麼？',
    focusError: '請選擇這次最想透過諮詢解決的問題。',
    responseNote: '確認適合後，我會回覆付款方式與可選時段。諮詢為 60 分鐘，費用 NT$5,000。',
    applicationCopy: {
      heroLabel: '60 分鐘付費諮詢',
      heroTitle: '說說你的專案／卡在哪裡', // 「／」換行，最後一行加黑底
      heroDescription: '已經試過哪些方法？現在最難決定的是什麼？告訴我目前的狀況，我會先看看這次諮詢能幫你處理哪些問題。',
      nextTitle: '我收到後會怎麼做',
      nextFirstStep: '我會親自看過你的問題，了解目前的進度與遇到的困難。',
      formLabel: '',
      formTitle: '留下你的問題／與聯絡方式',
      formDescription: '留下名字或常用帳號名稱、Email，再回答兩個問題就好。其他資料有需要再補。',
      submitLabel: '送出諮詢申請',
      submitNote: '送出不會自動扣款。我會先看過你的問題，確認適合後，再回覆 NT$5,000 的付款方式與可選時段。',
    },
    focusOptions: [
      { id: 'find_root_cause', label: '找出問題', summary: '一直遇到同樣的狀況，卻還不知道原因。' },
      { id: 'compare_options', label: '選擇做法', summary: '手上有不同方案，不知道哪個值得繼續投入。' },
      { id: 'set_next_step', label: '排出優先順序', summary: '想做的事很多，需要決定接下來先做什麼。' },
      { id: 'review_current_plan', label: '檢查現有方案', summary: '已經有做法或原型，想看看有哪些問題與風險。' },
    ],
  },
  {
    id: 'enterprise',
    label: '企業合作',
    shortLabel: '企業合作',
    summary: '想讓團隊開始用 AI，安排內訓、工作坊，或挑一段工作流程試做。',
    offerNote: '',
    situationLabel: '你希望團隊用 AI 做好哪些工作？',
    situationHelp: '可以從同仁平常最花時間的工作、目前使用 AI 遇到的問題，或希望透過課程學到的東西說起。還沒決定要怎麼上課也沒關係。',
    focusQuestion: '你希望團隊先做什麼？',
    focusError: '請選擇最接近的企業合作需求。',
    responseNote: '看完需求後，我會回覆初步的合作建議，有需要再約時間深入討論。',
    applicationCopy: {
      heroLabel: '企業合作',
      heroTitle: '一起看看 AI／能幫你們／做好哪些工作',
      heroDescription: '想替同仁安排 AI 課程，或改善部門現在的工作方式？先告訴我大家平常在做什麼、最希望改善哪裡，適合的合作方式我們可以一起討論。',
      nextTitle: '我收到後會怎麼做',
      nextFirstStep: '我會親自了解你們的工作情境、團隊程度與這次想達成的目標。',
      formLabel: '',
      formTitle: '先留幾項／基本資料',
      formDescription: '留下聯絡方式，再回答兩個問題就好。人數、預算與時間有概念的話，也可以一起補充。',
      submitLabel: '送出合作邀約',
      submitNote: '我會親自閱讀你的需求，再透過 Email 跟你討論適合的合作方式。',
    },
    focusOptions: [
      { id: 'team_diagnosis', label: '檢查目前的 AI 用法', summary: '想了解團隊現在的使用方式，找出值得改善的地方。' },
      { id: 'training_workshop', label: '企業內訓或工作坊', summary: '想讓同仁拿自己的工作來學 AI。' },
      { id: 'pilot_implementation', label: '小規模導入', summary: '想挑一項工作先用 AI 試做，確認效果後再擴大。' },
      { id: 'not_sure_yet', label: '還沒決定', summary: '想先聊聊團隊的狀況，再一起決定怎麼做。' },
    ],
  },
  {
    id: 'partnerships',
    label: '講師與內容合作',
    shortLabel: '講師與內容合作',
    summary: '想邀請我演講、帶工作坊、共同製作內容或合作產品。',
    offerNote: '',
    situationLabel: '這次想合作什麼？目前有哪些想法？',
    situationHelp: '簡單介紹活動或內容的主題、對象與預計形式就好，細節可以之後一起討論。',
    focusQuestion: '你想邀請我參與什麼？',
    focusError: '請選擇最接近的邀約形式。',
    responseNote: '確認合作方向與檔期後，我會回覆你接下來可以怎麼安排。',
    applicationCopy: {
      heroLabel: '講師與內容合作',
      heroTitle: '這次想邀請我／一起做什麼？',
      heroDescription: '講座、實作工作坊、內容共創或產品合作都歡迎。告訴我這次想做的事，以及希望讓哪些人看到或參與。',
      nextTitle: '我收到後會怎麼做',
      nextFirstStep: '我會親自看過邀約內容，了解這次合作的主題與對象。',
      formLabel: '',
      formTitle: '簡單介紹／這次的邀約',
      formDescription: '留下聯絡方式，再回答兩個問題就好。日期、預算或參考連結，有的話再補。',
      submitLabel: '送出合作邀約',
      submitNote: '我會看過你的邀約，再透過 Email 回覆合作方向與後續安排。',
    },
    focusOptions: [
      { id: 'speaking', label: '演講或分享', summary: '主題講座、論壇或公開活動。' },
      { id: 'workshop', label: '實作工作坊', summary: '希望參與者當場動手做，帶著成果回去。' },
      { id: 'content', label: '內容共創', summary: '文章、影音、專題或其他內容合作。' },
      { id: 'product', label: '產品或其他合作', summary: '工具、平台、課程或其他合作形式。' },
    ],
  },
] as const;

export type ServiceApplicationId = typeof serviceApplicationOptions[number]['id'];

export function getServiceApplicationHref(service: ServiceApplicationId, source: string) {
  const params = new URLSearchParams({ service, source });
  return `/services/apply/?${params.toString()}`;
}
