/**
 * 每篇文章讀完接什麼。左邊是文章 slug（src/content/articles/ 的檔名，不含 .md），沒寫的文章照舊。
 *
 * - kind: 'replay'：接 AMA 回放的某一題。session 是哪一場，question 是第幾題。
 * - kind: 'session'：接還沒開始的那一場。那場一開始，這塊就自己消失。
 * - gift：文末 email 框改送哪一份 PDF（offers.ts 的 slug）；可以單獨寫，也可以跟上面兩種一起寫。
 *
 * session 一定要寫：line、body 是為那一場寫的，之後有新的場次也不會接錯。
 * 價格、題數、日期、圖片會自己從場次資料帶，line、body 不用寫。
 * 文章、題號、PDF 打錯，建置會停下來說是哪一篇。
 */
interface Gift {
  gift?: string;
}
interface ReplayNext extends Gift {
  kind: 'replay';
  session: string;
  question: number;
  line: string;
  body: string;
}
interface SessionNext extends Gift {
  kind: 'session';
  session: string;
  line: string;
  body: string;
}
interface GiftOnly extends Gift {
  kind?: undefined;
}
export type ArticleNext = ReplayNext | SessionNext | GiftOnly;

export const articleNext: Record<string, ArticleNext> = {
  'ai-keeps-making-same-mistakes': {
    kind: 'replay',
    session: '1223',
    question: 1,
    line: '你已經把規則寫得很清楚，AI 下次還是照樣犯錯嗎？',
    body: '第一場問答第 1 題，我們兩個分別談了遇到這種情況會怎麼處理。',
  },
  'ai-model-switch-workflow-eval': {
    kind: 'replay',
    session: '1223',
    question: 2,
    line: '換了模型之後，原本能交出去的成果，現在還能交嗎？',
    body: '第一場回放第 2 題，專門談怎麼知道換模型後品質有沒有掉。',
  },
  'ai-tests-false-safety-six-phase-overhaul': {
    kind: 'replay',
    session: '1223',
    question: 3,
    line: '測試全部通過，你還是不敢讓 AI 做的東西直接上線嗎？',
    body: '第一場回放第 3 題，我們從兩個角度談這個決定該怎麼做。',
  },
  'claude-code-workflow': {
    kind: 'replay',
    session: '1223',
    question: 4,
    line: '網站做得越快，等你確認的事情反而越積越多嗎？',
    body: '第一場回放第 4 題，談所有事情都卡在自己身上怎麼辦。',
    gift: 'beyond-prompts-ai-agent',
  },
  'ai-workflow-full-automation-or-not': {
    kind: 'replay',
    session: '1223',
    question: 4,
    line: '你已經把很多工作交給 AI，怎麼每天還是忙著替它收尾？',
    body: '第一場回放第 4 題，聽我們怎麼看這個越做越忙的問題。',
    gift: 'beyond-prompts-ai-agent',
  },
  'claude-code-multi-model-routing-and-subagent-relay': {
    kind: 'replay',
    session: '1223',
    question: 5,
    line: '工具都接起來了，下一步要怎麼讓幾家 AI 自己把事情跑完？',
    body: '第一場回放第 5 題，談的就是這種用法。',
  },
  'ai-long-chat-handoff-notes': {
    kind: 'replay',
    session: '1223',
    question: 6,
    line: '新對話可以接手了，幾個月前累積的經驗還找得回來嗎？',
    body: '第一場回放第 6 題，談怎麼讓資料和筆記變成找得到的知識。',
    gift: 'beyond-prompts-ai-agent',
  },
  'ai-agent-starts-with-one-folder': {
    kind: 'replay',
    session: '1223',
    question: 6,
    line: 'AI 已經讀得到你的檔案，接下來它找得到你真正需要的東西嗎？',
    body: '第一場回放第 6 題，可以接著聽我們怎麼處理這個問題。',
  },
  'ai-security-cost-and-deidentification': {
    kind: 'replay',
    session: '1223',
    question: 7,
    line: '如果你正在考慮把部分工作留在自己的電腦上跑，哪些事情適合這樣做？',
    body: '第一場回放第 7 題，談決策模型跟地端模型各自用在哪裡。',
  },
  'ai-ambitious-numeric-goals': { gift: 'beyond-prompts-ai-agent' },
  'ai-bold-goal-find-blind-spots': { gift: 'beyond-prompts-ai-agent' },
  'ai-build-tools-before-repeating': { gift: 'beyond-prompts-ai-agent' },
  'blog-writing-openclaw': { gift: 'beyond-prompts-ai-agent' },
  'ai-video-scripts-to-components': { gift: 'beyond-prompts-ai-agent' },
};
