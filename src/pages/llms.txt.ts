import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { onSale } from '../config/books';

export const GET: APIRoute = async () => {
  const publishedArticles = (await getCollection('articles'))
    .filter((a) => !a.data.draft)
    .sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());

  const articleLines = publishedArticles.map(
    (a) =>
      `- [${a.data.title}](https://cablate.com/articles/${a.id}/)：${a.data.description}${a.data.ogHighlight ? `（實測數據：${a.data.ogHighlight.label} ${a.data.ogHighlight.before} → ${a.data.ogHighlight.after}）` : ''}`,
  );

  const body = `# CabLate

> Cab（CabLate）的個人網站。工程師出身的 AI 講師，教企業內訓、寫課程與手冊、做開源工具，也接專案諮詢。

## 合作方式

- [企業內訓與講座](https://cablate.com/services/enterprise/): 講座、實作工作坊、兩日班，也接內容與產品合作，依人數、時數、地點和客製程度報價
- [專案諮詢](https://cablate.com/services/consulting/): 60 分鐘一對一線上諮詢，NT$5,000，找出卡在哪裡、排出下一步

## 自己學

- [免費 AI 工作流健檢](https://cablate.com/expertise/): 用五個問題找出最該先改的地方，約 3 分鐘
- [課程與手冊](https://cablate.com/courses/): AgentSkill 課程、Claude Code 深度工程手冊
${onSale.map((book) => `- [電子書${book.title}](https://cablate.com/books/${book.slug}/): ${book.summary}`).join('\n')}
- [Cab × Dustin AMA](https://cablate.com/ama/): 和 Dustin 合辦的線上問答，同一個 AI 問題聽兩種做法
- [免費資源](https://cablate.com/resources/): 免費中文 PDF，填 email 當場下載
- [電子報](https://cablate.com/newsletter/): 分享 AI 實戰經驗、新的資源，以及課程和講座的消息。

## 關於

- [關於 Cab](https://cablate.com/about/): 經歷與開源作品
- [CabAI](https://cabai.cablate.com/): 課程、手冊與免費文章
- [GitHub](https://github.com/cablate)
- [Threads](https://www.threads.net/@cab_late)

## 技術與實作拆解文章（Articles）

${articleLines.join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
