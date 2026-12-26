/**
 * rehype-article-enhance
 *
 * Build-time Markdown renderer upgrades for article content:
 * 1. `> [!NOTE] / [!TIP] / [!WARNING]` blockquotes -> semantic callout asides
 * 2. Standalone `![caption](src)` images -> <figure> + <figcaption>
 * 3. Fenced code blocks -> chrome wrapper (language label + copy button)
 * 4. Tables -> horizontally scrollable region with a11y label
 * 5. Local images -> width/height (no layout jump) and lazy loading after the first one
 *
 * Hand-rolled hast walk (no unist-util-visit dependency).
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const CALLOUT_TYPES = {
  NOTE: { kind: 'note', title: '重點' },
  TIP: { kind: 'tip', title: '做法' },
  WARNING: { kind: 'warning', title: '注意' },
  CAUTION: { kind: 'warning', title: '注意' },
};

const LANG_LABELS = {
  typescript: 'TypeScript',
  ts: 'TypeScript',
  javascript: 'JavaScript',
  js: 'JavaScript',
  jsx: 'JSX',
  tsx: 'TSX',
  bash: 'Bash',
  sh: 'Bash',
  shell: 'Bash',
  console: 'Terminal',
  json: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  python: 'Python',
  py: 'Python',
  html: 'HTML',
  css: 'CSS',
  text: 'Text',
  plaintext: 'Text',
};

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

function toCallout(node) {
  const children = node.children || [];
  let cursor = 0;
  while (cursor < children.length && children[cursor].type === 'text' && !children[cursor].value.trim()) cursor++;
  const firstParagraph = children[cursor];
  if (firstParagraph?.type !== 'element' || firstParagraph.tagName !== 'p') return null;
  const firstTextNode = firstParagraph.children?.[0];
  if (firstTextNode?.type !== 'text') return null;

  const match = firstTextNode.value.match(/^\[!(NOTE|TIP|WARNING|CAUTION)\][ \t]*/);
  if (!match) return null;

  const meta = CALLOUT_TYPES[match[1]];
  let title = meta.title;
  let body = '';
  let rest = firstTextNode.value.slice(match[0].length);
  const newlineIndex = rest.indexOf('\n');
  if (newlineIndex >= 0) {
    const titleLine = rest.slice(0, newlineIndex).trim();
    if (titleLine) title = titleLine;
    body = rest.slice(newlineIndex + 1);
  } else if (rest.trim()) {
    title = rest.trim();
  }

  const remainingChildren = firstParagraph.children.slice(1);
  if (body.trim()) remainingChildren.unshift(text(body));
  firstParagraph.children = remainingChildren;

  node.tagName = 'aside';
  node.properties = { ...(node.properties || {}), className: ['article-callout', `article-callout--${meta.kind}`] };
  node.children = [el('p', { className: ['article-callout__title'] }, [text(title)]), ...node.children.filter((child) => !(child.type === 'element' && child.tagName === 'p' && child.children.length === 0))];
  return node;
}

function toFigure(paragraph) {
  const content = paragraph.children.filter((child) => !(child.type === 'text' && !child.value.trim()));
  if (content.length !== 1 || content[0].type !== 'element' || content[0].tagName !== 'img') return null;
  const img = content[0];
  const alt = String(img.properties?.alt ?? '').trim();
  if (!alt) return null;
  return el('figure', { className: ['article-figure'] }, [
    img,
    el('figcaption', { className: ['article-figure__caption'] }, [text(alt)]),
  ]);
}

function wrapCode(pre) {
  const code = pre.children?.find((child) => child.type === 'element' && child.tagName === 'code');
  const classNames = code?.properties?.className ?? [];
  const langClass = (Array.isArray(classNames) ? classNames : [classNames]).find(
    (name) => typeof name === 'string' && name.startsWith('language-'),
  );
  const lang = langClass ? langClass.slice('language-'.length).toLowerCase() : '';
  const label = LANG_LABELS[lang] ?? (lang ? lang.toUpperCase() : '程式碼');

  return el('div', { className: ['article-code'] }, [
    el('div', { className: ['article-code__head'] }, [
      el('span', { className: ['article-code__lang'] }, [text(label)]),
      el('button', {
        type: 'button',
        className: ['article-code__copy'],
        ['data-copy']: '',
        ariaLabel: '複製程式碼',
      }, [text('複製')]),
    ]),
    pre,
  ]);
}

function wrapTable(table) {
  return el('div', {
    className: ['article-table-wrap'],
    tabIndex: 0,
    role: 'region',
    ariaLabel: '表格，可左右捲動',
  }, [table]);
}

function replaceNode(node) {
  if (node.type !== 'element') return [node];
  if (node.tagName === 'blockquote') {
    const callout = toCallout(node);
    if (callout) return [callout];
    return [node];
  }
  if (node.tagName === 'p') {
    const figure = toFigure(node);
    if (figure) return [figure];
    return [node];
  }
  if (node.tagName === 'pre') return [wrapCode(node)];
  if (node.tagName === 'table') return [wrapTable(node)];
  return [node];
}

function transform(node) {
  if (!node.children) return;
  for (const child of node.children) transform(child);
  node.children = node.children.flatMap(replaceNode);
}

// 資源中心入口句（正文前 20%）。文案正本：文章桌 出口/網站/資源中心/.回稿/資源中心文案.md 第 6 段 (a)。
const RESOURCE_HUB_HREF = '/resources/';

function linksTo(node, href) {
  if (node.type === 'element' && node.tagName === 'a' && String(node.properties?.href ?? '').startsWith(href)) return true;
  return (node.children ?? []).some((child) => linksTo(child, href));
}

function textLength(node) {
  if (node.type === 'text') return node.value.trim().length;
  return (node.children ?? []).reduce((sum, child) => sum + textLength(child), 0);
}

function resourceHubNote(slug) {
  return el('aside', { className: ['article-resource-note'] }, [
    el('p', {}, [
      text('我也把這類 AI 實戰觀念與做法整理成 PDF，到'),
      el('a', {
        href: RESOURCE_HUB_HREF,
        ['data-analytics-placement']: 'resource_hub_inline',
        ['data-analytics-content']: slug,
      }, [text('資源中心')]),
      text('訂閱就能下載。'),
    ]),
  ]);
}

/** 在正文約 20% 處、第一個落在那之後的段落後面插入入口句；文章本身已連到資源中心就不插。 */
function insertResourceHubNote(tree, file) {
  const path = String(file?.path ?? '').replace(/\\/g, '/');
  const match = path.match(/\/content\/articles\/([^/]+)\.md$/);
  if (!match || linksTo(tree, RESOURCE_HUB_HREF) || linksTo(tree, '/get/')) return;
  const blocks = tree.children.filter((child) => child.type === 'element');
  const lengths = blocks.map(textLength);
  const target = lengths.reduce((sum, n) => sum + n, 0) * 0.2;
  let seen = 0;
  const anchor = blocks.find((child, i) => (seen += lengths[i]) >= target && child.tagName === 'p');
  if (!anchor) return;
  tree.children.splice(tree.children.indexOf(anchor) + 1, 0, resourceHubNote(match[1]));
}

/**
 * 單獨一行、只連到資源中心（給預設那份）或 /get/<slug>/（給那一份）的段落 -> 內嵌訂閱框的插槽。
 * 插槽裡留原本的連結當沒有 JS 時的退路；ArticleLayout 會照同樣的順序把對應的 KitForm 搬進來。
 */
export const INLINE_KIT_HREF = /^(?:\/resources\/|\/get\/[a-z0-9-]+\/?)$/;

function toInlineKitSlots(tree) {
  tree.children = tree.children.map((node) => {
    if (node.type !== 'element' || node.tagName !== 'p') return node;
    const content = node.children.filter((child) => !(child.type === 'text' && !child.value.trim()));
    const only = content.length === 1 ? content[0] : null;
    if (!only || only.type !== 'element' || only.tagName !== 'a' || !INLINE_KIT_HREF.test(String(only.properties?.href ?? ''))) return node;
    return el('div', { className: ['article-inline-kit'], ['data-inline-kit']: '' }, [node]);
  });
}

const collectImages = (node) => (node.tagName === 'img' ? [node] : (node.children ?? []).flatMap(collectImages));

async function sizeImages(tree) {
  const images = collectImages(tree);
  await Promise.all(images.map(async (img, index) => {
    img.properties.decoding = 'async';
    if (index > 0) img.properties.loading = 'lazy';
    const src = decodeURI(String(img.properties.src ?? '')).split('?')[0];
    const path = join(process.cwd(), 'public', src);
    if (!src.startsWith('/') || src.endsWith('.svg') || !existsSync(path)) return;
    const { width, height } = await sharp(path).metadata();
    Object.assign(img.properties, { width, height });
  }));
}

export function rehypeArticleEnhance() {
  return async (tree, file) => {
    await sizeImages(tree);
    transform(tree);
    toInlineKitSlots(tree);
    insertResourceHubNote(tree, file);
  };
}
