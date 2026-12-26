/** 檢查 articleNext.ts 有沒有填錯。建置和 test-article-next.mjs 用同一份，才不會測試過了、網站卻壞掉。 */
import type { ArticleNext } from './articleNext';

interface Known {
  articles: string[];
  sessions: { slug: string; session: unknown; replay: { chapters: { list: unknown[] } } | null }[];
  offers: string[];
}

export function articleNextProblems(config: Record<string, ArticleNext>, { articles, sessions, offers }: Known): string[] {
  const found: string[] = [];
  for (const [slug, entry] of Object.entries(config)) {
    const need = (ok: unknown, message: string) => { if (!ok) found.push(`${slug}：${message}`); };
    need(articles.includes(slug), '沒有這篇已發布的文章');
    need(entry.gift === undefined || offers.includes(entry.gift), `gift「${entry.gift}」在 offers.ts 找不到`);
    need(entry.kind || entry.gift, 'kind 和 gift 至少要寫一個');
    if (!entry.kind) continue;

    need(entry.kind === 'replay' || entry.kind === 'session', `kind「${entry.kind}」只能是 replay 或 session`);
    need(entry.line && entry.body, 'line、body 都要寫');
    const session = sessions.find((item) => item.slug === entry.session);
    need(session, `session「${entry.session}」在 src/ama/data/ 找不到`);
    if (!session) continue;
    if (entry.kind === 'replay') {
      const total = session.replay?.chapters.list.length ?? 0;
      need(total, `${entry.session} 這場還沒有回放`);
      need(!total || (Number.isInteger(entry.question) && entry.question >= 1 && entry.question <= total), `question 是 ${entry.question}，${entry.session} 只有第 1～${total} 題`);
    } else {
      need(session.session, `${entry.session} 這場沒有報名資料`);
    }
  }
  return found;
}
