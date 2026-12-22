import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };

const layout = read('src/layouts/BaseLayout.astro');
const head = read('src/components/analytics/AnalyticsHead.astro');
const consent = read('src/components/analytics/AnalyticsConsent.astro');
const client = read('src/lib/analytics-client.ts');
const application = read('src/pages/services/apply.astro');
const privacy = read('src/pages/privacy.astro');
const servicePages = [
  'src/pages/services.astro',
  'src/pages/services/consulting.astro',
  'src/pages/services/enterprise.astro',
  'src/pages/services/partnerships.astro',
  'src/pages/services/apply.astro',
];

assert(head.includes("analytics_storage: 'denied'"), 'analytics consent does not default to denied');
assert(head.includes('PRODUCTION_HOSTS'), 'GA network loading is not production-host gated');
assert(head.includes('safePath(window.location.href)'), 'page URL is not stripped to origin and path');
assert(head.includes('allow_google_signals: false'), 'Google signals are not explicitly disabled');
assert(head.includes('allow_ad_personalization_signals: false'), 'ad personalization signals are not explicitly disabled');
assert(!layout.includes('<script async src={`https://www.googletagmanager.com'), 'layout still eagerly loads GA4');
assert(consent.includes('允許網站分析') && consent.includes('只使用必要功能'), 'consent UI does not offer equally clear allow and decline choices');
assert(layout.includes('data-analytics-settings'), 'footer has no persistent analytics preference entry');
assert(privacy.includes('姓名、Email、表單自由文字、申請編號與你貼上的連結不會送進 GA4'), 'privacy page does not state the analytics data boundary');

for (const eventName of ['service_cta_click', 'form_start', 'form_submit_attempt', 'form_submit_invalid', 'form_submit_error', 'generate_lead', 'resource_claim_success', 'resource_download_click']) {
  assert(client.includes(`name: '${eventName}'`), `typed analytics contract is missing ${eventName}`);
  assert(head.includes(`${eventName}:`), `runtime analytics allowlist is missing ${eventName}`);
}
for (const forbiddenKey of ['applicant_name', 'email_address', 'free_text', 'lead_id', 'submission_id']) {
  assert(!head.includes(`${forbiddenKey}:`), `runtime analytics contract admits sensitive key ${forbiddenKey}`);
  assert(!client.includes(`${forbiddenKey}:`), `typed analytics contract admits sensitive key ${forbiddenKey}`);
}

for (const page of servicePages) {
  assert(!read(page).includes('analytics="disabled"'), `${page} still disables analytics`);
}
assert(head.includes("track('newsletter_confirm')") && client.includes("name: 'newsletter_confirm'"), 'newsletter confirmation is not tracked');
assert(application.includes("name: 'form_start'") && application.includes("name: 'generate_lead'"), 'application funnel events are not connected');
for (const page of servicePages.slice(0, 4)) {
  assert(read(page).includes('data-analytics-placement'), `${page} has no attributed service CTA or route`);
}
for (const [source, name] of [[head, 'AnalyticsHead'], [consent, 'AnalyticsConsent'], [client, 'analytics-client'], [application, 'apply.astro']]) {
  assert(!source.includes('coaching'), `${name} still tracks the retired coaching service`);
}

const sourceAllowlist = head.match(/const SOURCES = new Set\(\[([^\]]*)\]\)/)?.[1] ?? '';
const listSourceFiles = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
  const path = `${dir}/${entry.name}`;
  if (entry.isDirectory()) return listSourceFiles(path);
  return /\.(astro|ts)$/.test(entry.name) ? [path] : [];
});
for (const path of listSourceFiles('src')) {
  for (const [, source] of read(path).matchAll(/getServiceApplicationHref\(\s*'[^']+'\s*,\s*'([^']+)'/g)) {
    assert(sourceAllowlist.includes(`'${source}'`), `${path} sends application source '${source}' that the runtime SOURCES allowlist drops`);
  }
}

const applicationSources = application.match(/const analyticsSources = new Set\(\[([^\]]*)\]\)/)?.[1];
assert(Boolean(sourceAllowlist) && applicationSources === sourceAllowlist, 'apply.astro analyticsSources and AnalyticsHead SOURCES differ');

// 實際執行 AnalyticsHead 的程式：沒同意不送、同意後只送允許的欄位。
const runHead = (stored) => {
  const sent = [];
  const location = { origin: 'https://test.local', hostname: 'test.local', pathname: '/get/demo/', search: '', href: 'https://test.local/get/demo/' };
  const window = { location, dataLayer: [], gtag: (...args) => sent.push(args), dispatchEvent() {}, localStorage: { getItem: () => stored, setItem() {} } };
  const document = { title: '', referrer: '', cookie: '', documentElement: { dataset: {} }, querySelector: () => null, addEventListener() {} };
  const source = head.match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInNewContext(ts.transpile(source, { target: ts.ScriptTarget.ES2022 }), { window, document, URL, URLSearchParams, CustomEvent, Event });
  return { api: window.cablateAnalytics, events: () => sent.filter(([type]) => type === 'event') };
};
for (const stored of [null, 'denied']) {
  const run = runHead(stored);
  run.api.track('resource_claim_success', { resource: 'demo', page: '/get/demo/' });
  run.api.track('resource_download_click', { resource: 'demo', page: '/get/demo/' });
  assert(run.events().length === 0, `resource events are sent while consent is ${stored}`);
}
for (const eventName of ['resource_claim_success', 'resource_download_click']) {
  const run = runHead('granted');
  run.api.track(eventName, { resource: 'demo', page: '/get/demo/', email: 'a@example.com' });
  run.api.track(eventName, { resource: 'a@example.com', page: '/get/demo/' });
  assert(JSON.stringify(run.events()) === JSON.stringify([
    ['event', eventName, { resource: 'demo', page: '/get/demo/' }],
    ['event', eventName, { page: '/get/demo/' }],
  ]), `${eventName} payload is wrong: ${JSON.stringify(run.events())}`);
}

// 來源文章：假的、帶網址或 email 的 slug 要被丟掉。
const clientModule = { exports: {} };
vm.runInNewContext(ts.transpile(client, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }), { module: clientModule, exports: clientModule.exports });
const { safeArticleSlug } = clientModule.exports;
for (const entry of readdirSync(join(root, 'src/content/articles')).filter((name) => name.endsWith('.md'))) {
  const slug = entry.slice(0, -3);
  assert(safeArticleSlug(slug) === slug, `article slug is dropped by safeArticleSlug: ${slug}`);
}
for (const bad of ['https://evil.example/a', 'evil.example', 'a@example.com', '../admin', 'Upper-Case', '假文章', 'a--b', 'a b', 'a'.repeat(81), '', null]) {
  assert(safeArticleSlug(bad) === '', `safeArticleSlug admits ${bad}`);
}
assert(application.includes('publishedArticles.has(') && application.includes('name="source_article"'), 'application does not check the article source against published articles');

if (process.argv.includes('--built')) {
  const pages = [
    'dist/services/index.html',
    'dist/services/consulting/index.html',
    'dist/services/enterprise/index.html',
    'dist/services/partnerships/index.html',
    'dist/services/apply/index.html',
    'dist/privacy/index.html',
  ];
  for (const page of pages) assert(existsSync(join(root, page)), `built analytics route is missing: ${page}`);
  const builtService = read('dist/services/index.html');
  assert(builtService.includes('data-analytics-consent'), 'built service page has no consent UI');
  assert(!/<script[^>]+src=["']https:\/\/www\.googletagmanager\.com/i.test(builtService), 'built service page eagerly loads GA4 before consent');
}

if (failures.length) {
  console.error('[validate-analytics] failed');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('[validate-analytics] consent, privacy and funnel contracts passed');
