import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const failures = [];
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};
const count = (source, pattern) => [...source.matchAll(pattern)].length;

const homeSource = read('src/pages/index.astro');
const expertiseSource = read('src/pages/expertise.astro');
const worksheetSource = read('src/components/sections/WorkflowDiagnostic.astro');
const layerSource = read('src/config/workflowDiagnostic.ts');
const eventSource = read('src/lib/entry-surface-events.ts');
const navigationSource = read('src/config/authority.ts');
const headerSource = read('src/components/ArchiveNavigation.astro');
const layoutSource = read('src/layouts/BaseLayout.astro');
const notFoundSource = read('src/pages/404.astro');
const kitFormId = read('src/config/siteConfig.ts').match(/formId: '(\d+)'/)?.[1];
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

assert(count(homeSource, /<h1\b/g) === 1, 'home source must contain exactly one H1');
assert(count(expertiseSource, /<h1\b/g) === 1, 'expertise source must contain exactly one H1');
assert(homeSource.includes("href: '/expertise/'"), 'home self-check route to /expertise/ is missing');
assert(expertiseSource.includes('aria-label="開始免費健檢，檢查一件 AI 做壞的事"') && expertiseSource.includes('href="#workflow-check"'), 'expertise Hero CTA contract is missing');
assert(!homeSource.includes('給還在觀望的你'), 'retired anxiety section is still present');
assert(!homeSource.includes('代表案例') && !homeSource.includes('stars／') && !homeSource.includes('位學員'), 'unapproved proof is rendered on home');

const navBlock = navigationSource.match(/export const primaryNavigationGroups = \[([\s\S]*?)\] as const;/)?.[1] ?? '';
assert(count(navBlock.replace(/^\s*\/\/.*$/gm, ''), /href:/g) === 10, 'primary navigation must contain exactly ten active destination links');
assert(!navBlock.includes('陪跑') && !navBlock.includes('/services/coaching/'), 'navigation still links to the retired coaching service');
for (const label of ['企業內訓與講座', '專案諮詢', '課程與手冊', '電子書', 'AMA 首頁', '下一場', '看回放', '免費資源', '文章', '關於 Cab']) {
  assert(navBlock.includes(`label: '${label}'`), `navigation label missing: ${label}`);
}
assert(!headerSource.includes('site-rail__social'), 'header still renders external/social links');
for (const label of ['免費健檢', '課程與手冊', '企業內訓與講座', '專案諮詢', '關於 Cab', 'CabAI 學習平台', 'Email', 'Threads', 'GitHub', '隱私權政策']) assert(layoutSource.includes(label), `footer label missing: ${label}`);
assert(layoutSource.includes('href="/articles/"') && layoutSource.includes('href="/rss.xml"'), 'footer must link to articles and RSS (decision D1)');

assert(count(worksheetSource, /<fieldset class="layer-check"/g) === 1 && worksheetSource.includes('diagnosticLayers.map'), 'worksheet must render the five data-driven fieldsets');
for (const code of ['task_contract', 'context_data', 'tools_permissions', 'memory_state', 'acceptance_recovery']) assert(layerSource.includes(`code: '${code}'`), `diagnostic result code missing: ${code}`);
assert(count(layerSource, /code: '/g) === 5, 'diagnostic config must contain exactly five result codes');
assert(!/<textarea[^>]*\bname=/i.test(worksheetSource), 'diagnostic free-text textarea has a network-submittable name');
for (const call of ['localStorage', 'sessionStorage', 'fetch(', 'XMLHttpRequest']) assert(!worksheetSource.includes(call), `diagnostic client persists or transmits content through ${call}`);
for (const forbidden of ['task:', 'answer:', 'evidence:', 'correction:', 'expected:', 'next:']) assert(!eventSource.includes(forbidden), `event schema admits diagnostic body field: ${forbidden}`);
assert(eventSource.includes('trackAnalyticsEvent(event)'), 'event sink is not connected to the consent-aware analytics boundary');
assert(!expertiseSource.includes('analytics="disabled"'), 'expertise route still disables consent-aware analytics');

assert(notFoundSource.includes('noindex, follow'), '404 robots contract is missing');
for (const href of ['/expertise/', '/courses/']) assert(notFoundSource.includes(`href="${href}"`), `404 link missing: ${href}`);
assert(notFoundSource.includes('CabLate 失效連結'), '404 report subject is missing');

if (existsSync(join(root, 'dist'))) {
  const homeHtml = read('dist/index.html');
  const expertiseHtml = read('dist/expertise/index.html');
  const notFoundHtml = read('dist/404.html');
  assert(count(homeHtml, /<h1\b/g) === 1, 'built home must contain exactly one H1');
  assert(count(expertiseHtml, /<h1\b/g) === 1, 'built expertise must contain exactly one H1');
  assert(count(expertiseHtml, /<fieldset class="layer-check"/g) === 5, 'built expertise must contain five check fieldsets');
  assert(!/<script[^>]+src=["']https:\/\/www\.googletagmanager\.com/i.test(expertiseHtml), 'built expertise eagerly loads an outbound analytics script');
  assert(notFoundHtml.includes('noindex, follow'), 'built 404 robots contract is missing');
  for (const route of ['', 'expertise', 'courses', 'services/enterprise', 'services/consulting', 'about', 'privacy', 'newsletter']) {
    const path = route ? join(root, 'dist', route, 'index.html') : join(root, 'dist', 'index.html');
    assert(existsSync(path), `built internal route is missing: /${route}`);
  }

  for (const file of walk(join(root, 'dist')).filter((path) => path.endsWith('.html'))) {
    const route = relative(join(root, 'dist'), file).replaceAll('\\', '/');
    const html = readFileSync(file, 'utf8');
    assert(html.split('src="https://f.convertkit.com/ckjs/ck.5.js"').length <= 2, `${route}: ck.5.js must load at most once`);
    for (const [, formId] of html.matchAll(/data-sv-form="([^"]*)"/g)) {
      assert(formId === kitFormId, `${route}: newsletter form ${formId} does not match siteConfig formId ${kitFormId}`);
    }
    for (const [, action] of html.matchAll(/action="(https:\/\/app\.kit\.com\/forms\/[^"]*)"/g)) {
      assert(action === `https://app.kit.com/forms/${kitFormId}/subscriptions`, `${route}: newsletter form posts to ${action}`);
    }
  }
  const newsletterHtml = read('dist/newsletter/index.html');
  const subscribeHtml = read('dist/subscribe/index.html');
  assert(newsletterHtml.includes('class="site-shell-desk"'), 'built /newsletter/ must use the desk shell');
  assert(subscribeHtml.includes('class="site-shell-bare"'), 'built /subscribe/ must use the bare shell');
  assert(subscribeHtml.includes('<link rel="canonical" href="https://cablate.com/newsletter/"'), 'built /subscribe/ canonical must point to /newsletter/');
}

if (failures.length) {
  console.error('[validate-entry-surfaces] failed');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('[validate-entry-surfaces] all entry-surface contracts passed');
