/**
 * 文章列表頁的分區：照讀者卡在哪裡分，不照文章類別分。
 * 新文章在這裡加一行檔名就會出現在那一區；忘了加也不會漏，會排到最後的「其他文章」。
 * 大標寫法同 BigLine：「／」換行，【 】是重點字。
 */

export interface ArticleTopic {
  id: string;
  /** 第一屏那排連結用的短句 */
  ask: string;
  line: string;
  slugs: string[];
}

export const articleTopics: ArticleTopic[] = [
  {
    id: 'wrong',
    ask: 'AI 做歪、一直重犯',
    line: 'AI 做歪、／【一直重犯】',
    slugs: [
      'ai-request-card-before-acting',
      'ask-ai-domain-terms-first',
      'ai-keeps-making-same-mistakes',
      'stop-ai-guessing-loop',
      'claude-code-skill-vs-claude-md-and-mcp',
      'lauren-tan-ai-trust-pdf',
      'ai-tests-false-safety-six-phase-overhaul',
      'ai-explore-before-writing-e2e-tests',
    ],
  },
  {
    id: 'start',
    ask: '剛開始用，不知道從哪下手',
    line: '剛開始用，／【從哪下手】？',
    slugs: [
      'web-ai-vs-desktop-ai',
      'ai-agent-starts-with-one-folder',
      'claude-code-workflow',
      'blog-writing-openclaw',
      'ai-course-worth-buying',
      'seniors-say-skip-ai',
      'anthropic-radar-ai-cannot-replace',
    ],
  },
  {
    id: 'delegate',
    ask: '想多交一點工作給 AI',
    line: '想多交一點／【工作給 AI】',
    slugs: [
      'ai-workflow-full-automation-or-not',
      'ai-bold-goal-find-blind-spots',
      'ai-ambitious-numeric-goals',
      'ai-build-tools-before-repeating',
      'ai-video-scripts-to-components',
      'ai-long-chat-handoff-notes',
      'ai-model-switch-workflow-eval',
      'claude-code-cloud-session',
      'claude-code-multi-model-routing-and-subagent-relay',
      'subagent-what-to-get-back',
    ],
  },
  {
    id: 'quota',
    ask: '額度燒太快',
    line: '額度／【燒太快】',
    slugs: [
      'ai-token-saver-tools-hook-check',
      'subagent-model-hook-guard',
      'claude-code-token-drain-system-reminder',
      'agent-sdk-system-reminder-diff-fix',
      'reverse-engineer-claude-agent-sdk-hidden-token-cost',
    ],
  },
  {
    id: 'safe',
    ask: '怕資料外洩、弄壞正式站',
    line: '怕外洩、／【怕弄壞】',
    slugs: [
      'ai-security-cost-and-deidentification',
      'dont-let-ai-push-main',
      'deployment-secrets-leak-checklist',
      'ai-security-scan-daybreak-strix',
    ],
  },
  {
    id: 'inside',
    ask: '想看別人的系統怎麼運作',
    line: '拆開來，／【看怎麼運作】',
    slugs: [
      'openclaw-agent-fundamentals',
      'zeabur-open-source-read-with-ai',
      'legacy-2012-mmorpg-reverse-engineering-with-multi-model-ai',
    ],
  },
];
