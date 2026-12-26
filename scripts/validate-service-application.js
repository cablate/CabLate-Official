import fs from 'node:fs';

const read = (path) => fs.readFileSync(path, 'utf8');
const application = read('src/pages/services/apply.astro');
const endpoint = read('functions/api/service-application.js');
const config = read('src/config/serviceApplication.ts');
const consultingPage = read('src/pages/services/consulting.astro');
const styles = read('src/styles/service-application.css');
const privacy = read('src/pages/privacy.astro');
const contract = read('docs/contracts/service-application-and-lead-ledger-v1.md');

const failures = [];
const expectText = (source, text, label) => {
  if (!source.includes(text)) failures.push(`${label}: missing ${JSON.stringify(text)}`);
};
const rejectText = (source, text, label) => {
  if (source.includes(text)) failures.push(`${label}: must not contain ${JSON.stringify(text)}`);
};

rejectText(application, 'analytics="disabled"', 'application consent-aware analytics');
expectText(application, "name: 'generate_lead'", 'application conversion event');
expectText(application, 'action="/api/service-application"', 'form endpoint');
expectText(application, 'method="post"', 'form method');
expectText(application, 'novalidate={true}', 'consistent client validation');
expectText(application, 'name="situation"', 'compressed situation question');
expectText(application, 'name="focus"', 'route focus question');
expectText(application, 'application-optional', 'optional details disclosure');
rejectText(application, '送出前確認', 'removed pre-submit confirmation block');
rejectText(application, 'application-consent', 'removed consent checkbox');
rejectText(application, '不自動加入電子報', 'removed newsletter reassurance');
rejectText(application, '請不要貼密碼、Token、未遮蔽的客戶資料或公司機密原文。', 'removed sensitive-data warning');
expectText(application, 'application-honeypot', 'honeypot');
expectText(application, 'cf_turnstile_response', 'turnstile token submission');
expectText(application, '申請已送出', 'truthful submission state');
expectText(application, 'data-error-list', 'actionable error summary');
expectText(application, 'data-ready-email', 'submission email confirmation');
expectText(application, '你的名字或常用帳號名稱', 'recognizable applicant identity label');
expectText(application, '如果你曾在 IG 或 Threads 私訊我', 'platform identity helper');
expectText(application, 'data-copy-lead-id', 'copyable lead id control');
expectText(application, 'navigator.clipboard.writeText', 'clipboard interaction');
expectText(application, 'data-copy-lead-id-status', 'clipboard status feedback');
expectText(application, 'data-route-summary', 'nearby service-change feedback');
expectText(application, 'aria-live="polite"', 'service-change announcement');
expectText(application, '<script is:inline>', 'early route bootstrap');
expectText(application, 'group.hidden = !active;', 'preselected focus reveal before module initialization');
expectText(application, 'input.required = active;', 'preselected focus requirement before module initialization');
// The five-week coaching service was retired on 2026-12-22; no route, offer or price may come back.
if (fs.existsSync('src/pages/services/coaching.astro')) failures.push('retired coaching page: src/pages/services/coaching.astro must not exist');
for (const [source, label] of [[application, 'application page'], [endpoint, 'endpoint'], [config, 'config'], [consultingPage, 'consulting page']]) {
  for (const text of ['coaching', '陪跑', '五週', '39,800', '全額折抵']) rejectText(source, text, `retired coaching service in ${label}`);
}
if (application.indexOf('data-selected-service') > application.indexOf('data-hero-title')) {
  failures.push('mobile service selector: preselected service control must appear before dynamic hero copy');
}
expectText(config, '想讓團隊開始用 AI，安排內訓、工作坊，或挑一段工作流程試做。', 'consulting and enterprise boundary');
expectText(application, '^[A-Za-z0-9._~-]{1,100}$', 'attribution allowlist');
rejectText(application, 'current_work', 'removed duplicate question');
rejectText(application, 'main_blocker', 'removed duplicate question');
rejectText(application, 'desired_change', 'removed duplicate question');
rejectText(application, 'cab_help', 'removed duplicate question');
rejectText(application, 'mailto.length', 'legacy mailto guard');
rejectText(application, 'localStorage', 'PII persistence');
rejectText(application, 'sessionStorage', 'PII persistence');
rejectText(application, 'gtag(', 'PII analytics');

expectText(endpoint, 'onRequestGet', 'public Turnstile config');
expectText(endpoint, 'onRequestPost', 'application endpoint');
expectText(endpoint, 'sameOrigin(request)', 'same-origin gate');
expectText(endpoint, 'verifyTurnstile', 'server-side Turnstile');
expectText(endpoint, 'TURNSTILE_VERIFY_URL', 'Turnstile Siteverify');
expectText(endpoint, "'Idempotency-Key'", 'email idempotency');
expectText(endpoint, 'SERVICE_APPLICATION_DRY_RUN', 'local delivery test mode');
expectText(endpoint, 'reply_to: data.email', 'reply route');
expectText(endpoint, 'html: buildEmailHtml(data, leadId)', 'scannable HTML owner email');
expectText(endpoint, 'escapeHtml', 'HTML email escaping');
expectText(endpoint, '名字／帳號', 'owner email recognizable identity');
rejectText(endpoint, 'payload.consent !== true', 'removed server consent validation');
rejectText(endpoint, 'consent：agreed', 'removed false consent audit claim');
rejectText(endpoint, 'RESEND_API_KEY =', 'hard-coded Resend key');
rejectText(endpoint, 'TURNSTILE_SECRET_KEY =', 'hard-coded Turnstile secret');

expectText(styles, '@media (max-width: 760px)', 'mobile layout');
expectText(styles, 'grid-template-columns: 1fr;', 'mobile single-column layout');
expectText(styles, 'body.site-shell-desk #main-content:has(> .application-page)', 'application-specific mobile gutter override');
expectText(styles, 'width: min(100% - 1rem, 72rem);', 'wider mobile application shell');
expectText(styles, 'min-block-size: 3.25rem;', 'form control target size');
expectText(styles, 'font-size: 1rem;', 'mobile form font size');

// Training enquiries go straight to the partner since 2026-12-26: no application link may send people back to our form.
for (const name of ['index', 'about', 'expertise', 'courses/index', 'services/enterprise', 'services/handover']) {
  rejectText(read(`src/pages/${name}.astro`), "getServiceApplicationHref('enterprise'", `${name} training route`);
}
expectText(read('src/pages/services/enterprise.astro'), 'href={trainingPartner.lineUrl}', 'enterprise partner contact');
expectText(application, "option.id !== 'enterprise'", 'enterprise removed from the form');
for (const service of ['consulting', 'partnerships']) {
  // The speaking and content page was merged into the enterprise page on 2026-12-22.
  const pageName = service === 'partnerships' ? 'enterprise' : service;
  const page = read(`src/pages/services/${pageName}.astro`);
  expectText(config, `id: '${service}'`, `${service} config`);
  expectText(config, 'focusOptions:', `${service} focus options`);
  expectText(page, `getServiceApplicationHref('${service}', '${pageName}_page')`, `${service} source route`);
  rejectText(page, `const ${service === 'partnerships' ? 'partnership' : service}Mailto`, `${service} legacy mailto`);
}

expectText(config, 'service-application-v4', 'application schema version');
expectText(config, "label: '專案諮詢'", 'broad consulting route');
expectText(consultingPage, '工作流程、事業經營、產品規劃或內容經營都可以談', 'consulting scope');
rejectText(config, 'AI 專案卡關諮詢', 'consulting is not AI-only');
rejectText(consultingPage, 'AI 專案卡關諮詢', 'consulting page is not AI-only');
expectText(contract, '陪跑已於 2026-12-22 下架', 'retired coaching record');
rejectText(contract, 'NT$34,800', 'retired consultation credit');
expectText(config, '60 分鐘付費諮詢', 'paid consulting route');
expectText(privacy, '<h2>服務申請與 Email</h2>', 'privacy disclosure');
expectText(privacy, 'Cloudflare Turnstile', 'Turnstile disclosure');
expectText(privacy, 'Resend', 'Resend disclosure');
expectText(privacy, '不會因此自動加入電子報', 'purpose separation');
expectText(contract, 'revenue-pipeline-ledger.md', 'unique ledger authority');
expectText(contract, '`received`', 'honest state contract');
expectText(contract, '只有後端確認成功後', 'backend receipt gate');

if (failures.length > 0) {
  console.error('Service application validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Service application validation passed.');
