import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import { parse } from 'yaml';
import { readFileSync } from 'node:fs';
import { stripFrontmatter } from '../docs-checks.mjs';

// Page and card icons are authored with Mintlify (Font Awesome) names. Render them as inline
// Lucide SVGs so the published site needs no icon font or external request.
const ICON_ALIASES = {
  'arrows-turn-to-dots': 'waypoints', bolt: 'zap', 'code-branch': 'git-branch', 'diagram-project': 'workflow',
  'layer-group': 'layers', 'list-check': 'list-checks', microchip: 'cpu', sparkle: 'sparkles',
  'tower-broadcast': 'radio-tower', robot: 'bot', 'triangle-exclamation': 'triangle-alert', sliders: 'sliders-horizontal',
  'chart-line': 'chart-line', certificate: 'badge-check', 'magnifying-glass': 'search', gauge: 'gauge',
  'circle-info': 'info', note: 'notebook-pen', tip: 'lightbulb', info: 'info', warning: 'triangle-alert'
};
const iconCache = new Map();
export function icon(name, className = 'icon') {
  if (!name) return '';
  if (!iconCache.has(name)) {
    const file = (ICON_ALIASES[name] ?? name).replace(/[^a-z0-9-]/g, '');
    let svg = '';
    try {
      svg = readFileSync(new URL(`../../node_modules/lucide-static/icons/${file}.svg`, import.meta.url), 'utf8')
        .replace(/<!--[\s\S]*?-->/g, '').replace(/\s*class="[^"]*"/, '').replace(/\s+/g, ' ').trim();
    } catch { svg = ''; }
    iconCache.set(name, svg);
  }
  const svg = iconCache.get(name);
  return svg ? svg.replace('<svg', `<svg class="${className}" aria-hidden="true" focusable="false"`) : '';
}
const Icon = ({ name, className }) => {
  const markup = icon(name, className);
  return markup ? h('span', { className: 'icon-wrap', dangerouslySetInnerHTML: { __html: markup } }) : null;
};

const METHOD = /^(GET|POST|PUT|PATCH|DELETE|ANY)\s+(\/\S*)\s*(?:[—–-]\s*)?(.*)$/;
/** API reference descriptions start with "METHOD /path"; show that as an endpoint bar. */
export function endpointOf(page) {
  if (!page.route?.startsWith('api-reference/')) return null;
  const match = String(page.description ?? '').match(METHOD);
  return match ? { method: match[1], path: match[2], rest: match[3] } : null;
}

export const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

export function normalizeBase(value = '') {
  if (!value || value === '/') return '';
  if (!/^\/[a-zA-Z0-9_/-]+$/.test(value) || value.split('/').includes('..') || value.includes('//')) {
    throw new Error('DOCS_BASE_PATH must be an absolute URL path, e.g. /wasl-docs');
  }
  return value.replace(/\/$/, '');
}

export function withBase(url, base) {
  return url?.startsWith('/') && !url.startsWith('//') ? `${base}${url}` : url;
}

export function collectRoutes(config) {
  const routes = [];
  function visit(items, tab, groups) {
    for (const item of items) {
      if (typeof item === 'string') {
        if (!/^[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/.test(item) || item.split('/').includes('..')) {
          throw new Error(`Invalid documentation route: ${item}`);
        }
        if (routes.some(page => page.route === item)) throw new Error(`Duplicate route: ${item}`);
        routes.push({ route: item, tab, groups });
      } else visit(item.pages ?? [], tab, [...groups, item.group]);
    }
  }
  for (const tab of config.navigation.tabs) visit(tab.groups, tab.tab, []);
  return routes;
}

export function frontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) throw new Error('Page is missing frontmatter');
  const meta = parse(match[1]);
  if (typeof meta.title !== 'string' || typeof meta.description !== 'string') {
    throw new Error('Page needs a title and description');
  }
  return meta;
}

export async function renderContent(source, base = '') {
  const headings = [];
  // Literal JSX tags bypass the MDX component map. Apply the same hosting rules
  // to portable <figure><a><img> markup before React renders it.
  function nativeAssetUrls() {
    return tree => {
      function visit(node) {
        if (['mdxJsxFlowElement', 'mdxJsxTextElement'].includes(node.type)
            && ['a', 'img'].includes(node.name)) {
          for (const attribute of node.attributes ?? []) {
            if (attribute.type === 'mdxJsxAttribute' && typeof attribute.value === 'string'
                && attribute.name === (node.name === 'a' ? 'href' : 'src')) {
              attribute.value = withBase(attribute.value, base);
            }
          }
          if (node.name === 'img' && !node.attributes.some(attribute => attribute.name === 'loading')) {
            node.attributes.push({type: 'mdxJsxAttribute', name: 'loading', value: 'lazy'});
          }
        }
        for (const child of node.children ?? []) visit(child);
      }
      visit(tree);
    };
  }
  const text = node => node.type === 'text' ? node.value : (node.children ?? []).map(text).join('');
  function captureHeadings() {
    return tree => {
      function visit(node) {
        if (['h2', 'h3'].includes(node.tagName)) headings.push({
          id: node.properties.id, title: text(node), level: node.tagName
        });
        for (const child of node.children ?? []) visit(child);
      }
      visit(tree);
    };
  }
  // Keep a fence's title ("```bash cURL") so the code header can show it.
  function codeTitles() {
    return tree => {
      function visit(node) {
        if (node.type === 'code' && node.meta) {
          node.data ??= {};
          node.data.hProperties = { ...node.data.hProperties, dataTitle: node.meta.trim() };
        }
        for (const child of node.children ?? []) visit(child);
      }
      visit(tree);
    };
  }
  const callout = kind => ({ children }) => h('aside', { className: `callout ${kind}`, role: 'note' },
    h(Icon, { name: kind, className: 'icon callout-icon' }),
    h('div', { className: 'callout-body' },
      h('strong', { className: 'callout-label' }, kind[0].toUpperCase() + kind.slice(1)), children));
  const field = ({ name, path, query, header, body, type, required, children }) => h('section',
    { className: 'field' }, h('div', { className: 'field-label' },
      h('code', { className: 'field-name' }, name ?? path ?? query ?? header ?? body),
      type && h('span', { className: 'field-type' }, type),
      (path || query || header) && h('span', { className: 'field-in' }, path ? 'path' : query ? 'query' : 'header'),
      required && h('span', { className: 'required' }, 'required')),
    h('div', { className: 'field-body' }, children));
  const LANGUAGES = { bash: 'Shell', sh: 'Shell', shell: 'Shell', json: 'JSON', js: 'JavaScript',
    javascript: 'JavaScript', ts: 'TypeScript', python: 'Python', py: 'Python', yaml: 'YAML', yml: 'YAML',
    sql: 'SQL', java: 'Java', xml: 'XML', http: 'HTTP', text: 'Text', env: 'Environment', dotenv: 'Environment',
    toml: 'TOML', go: 'Go', csv: 'CSV', html: 'HTML', mermaid: 'Diagram' };
  const codeLabel = props => {
    if (props?.['data-title']) return props['data-title'];
    const language = String(props?.className ?? '').match(/language-([\w-]+)/)?.[1];
    return language ? LANGUAGES[language] ?? language : 'Code';
  };
  const components = {
    a: ({ href, children, ...props }) => h('a', { ...props, href: withBase(href, base) }, children),
    img: ({ src, ...props }) => h('img', { ...props, src: withBase(src, base), loading: 'lazy' }),
    table: props => h('div', { className: 'table-scroll', tabIndex: 0, role: 'region',
      'aria-label': 'Scrollable table' }, h('table', props)),
    pre: ({ children }) => h('div', { className: 'code-block' },
      h('div', { className: 'code-header', 'data-pagefind-ignore': true },
        h('span', { className: 'code-title' }, codeLabel(children?.props)),
        h('button', { className: 'copy-code', type: 'button', 'aria-label': 'Copy code' },
          h(Icon, { name: 'copy' }), h('span', null, 'Copy'))),
      h('pre', null, children)),
    CardGroup: ({ cols = 2, children }) => h('div', {
      className: 'card-group', style: { '--card-cols': Math.min(Number(cols) || 2, 3) }
    }, children),
    Card: ({ title, href, icon: name, children }) => h(href ? 'a' : 'section', {
      className: `card${name ? ' has-icon' : ''}`, href: withBase(href, base)
    }, name && h('span', { className: 'card-icon' }, h(Icon, { name })),
      h('strong', null, title, href && h('span', { className: 'card-arrow', 'aria-hidden': true }, '→')),
      h('div', null, children)),
    Info: callout('info'), Note: callout('note'), Warning: callout('warning'), Tip: callout('tip'),
    Steps: ({ children }) => h('ol', { className: 'steps' }, children),
    Step: ({ title, children }) => h('li', null, h('h3', null, title), children),
    ParamField: field, ResponseField: field,
    RequestExample: ({ children }) => h('section', { className: 'example', 'aria-label': 'Request example' },
      h('div', { className: 'example-label' }, 'Request example'), children),
    ResponseExample: ({ children }) => h('section', { className: 'example', 'aria-label': 'Response example' },
      h('div', { className: 'example-label' }, 'Response example'), children)
  };
  const { default: Content } = await evaluate(stripFrontmatter(source), {
    ...runtime, remarkPlugins: [remarkGfm, nativeAssetUrls, codeTitles],
    rehypePlugins: [rehypeSlug, captureHeadings, [rehypeHighlight, { ignoreMissing: true }]]
  });
  return { html: renderToStaticMarkup(h(Content, { components })), headings };
}

export function renderPage(config, page, pages, base, siteUrl) {
  const url = path => escape(withBase(path, base));
  const pageLink = route => `${base}/${route}/`;
  const title = escape(page.title);
  const description = escape(page.description);
  const navigation = items => items.map(item => {
    if (typeof item === 'string') {
      const target = pages.find(p => p.route === item);
      return `<a href="${escape(pageLink(item))}" ${item === page.route ? 'aria-current="page"' : ''}>${escape(target.title)}</a>`;
    }
    const active = page.groups.includes(item.group);
    return `<details ${active || item.expanded ? 'open' : ''}><summary>${escape(item.group)}</summary><div>${navigation(item.pages ?? [])}</div></details>`;
  }).join('');
  const sameJourney = pages.filter(p => p.tab === page.tab && p.groups[0] === page.groups[0]);
  const journeyIndex = sameJourney.findIndex(p => p.route === page.route);
  const siblings = [sameJourney[journeyIndex - 1], sameJourney[journeyIndex + 1]];
  const firstRoute = items => { for (const item of items ?? []) { if (typeof item === 'string') return item; const route = firstRoute(item.pages); if (route) return route; } };
  let branches = config.navigation.tabs.find(tab => tab.tab === page.tab).groups;
  const breadcrumbs = page.groups.map(group => { const branch = branches.find(item => item.group === group); branches = branch?.pages ?? []; return `<a href="${escape(pageLink(firstRoute(branch?.pages) ?? page.route))}">${escape(group)}</a>`; }).join('<span aria-hidden="true"> / </span>');
  const section = page.groups[0] ?? page.tab;
  const feedback = `https://github.com/waslhq/wasl-docs/issues/new?title=${encodeURIComponent(`Docs feedback: ${page.title}`)}&body=${encodeURIComponent(`Page: ${page.route}\n\nWhat needs improvement?\n`)}`;
  const canonical = siteUrl ? `<link rel="canonical" href="${escape(`${siteUrl}${pageLink(page.route)}`)}">` : '';
  const endpoint = endpointOf(page);
  const landing = page.layout === 'landing';
  const heroLink = (link, kind) => link?.href && link?.label
    ? `<a class="button ${kind}" href="${url(link.href)}">${escape(link.label)}${kind === 'primary' ? ' <span aria-hidden="true">→</span>' : ''}</a>` : '';
  const tabs = config.navigation.tabs.map(tab => `<a href="${escape(pageLink(collectRoutes({ navigation: { tabs: [tab] } })[0].route))}" ${tab.tab === page.tab ? 'aria-current="true"' : ''}>${escape(tab.tab)}</a>`).join('');
  const heading = landing
    ? `<section class="hero"><div class="hero-glow" aria-hidden="true"></div><div class="eyebrow">${escape(page.hero?.eyebrow ?? `${config.name} documentation`)}</div>
<h1 data-pagefind-meta="title">${title}</h1><p class="description">${description}</p>
<div class="hero-actions">${heroLink(page.hero?.primary, 'primary')}${heroLink(page.hero?.secondary, 'secondary')}</div></section>`
    : `<div class="eyebrow">${escape(page.groups.at(-1))}</div>
<h1 data-pagefind-meta="title">${title}</h1>${endpoint
      ? `<div class="endpoint"><span class="method method-${endpoint.method.toLowerCase()}">${endpoint.method}</span><code>${escape(endpoint.path)}</code></div>${endpoint.rest ? `<p class="description">${escape(endpoint.rest)}</p>` : ''}`
      : `<p class="description">${description}</p>`}`;
  return `<!doctype html>
<html lang="en" data-base="${escape(base)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | ${escape(config.name)} Docs</title><meta name="description" content="${description}">${canonical}
<link rel="icon" href="${url(config.favicon)}"><link rel="preload" href="${url('/assets/fonts/inter-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url('/pagefind/pagefind-ui.css')}">
<link rel="stylesheet" href="${url('/assets/site.css')}"><script src="${url('/assets/theme.js')}"></script>
<script defer src="${url('/pagefind/pagefind-ui.js')}"></script><script type="module" src="${url('/assets/site.js')}"></script></head>
<body><a class="skip-link" href="#content">Skip to content</a>
<header class="header"><div class="header-inner"><a class="brand" href="${url('/introduction/')}" aria-label="WASL Docs home">
<img class="logo-light" src="${url(config.logo.light)}" alt="WASL"><img class="logo-dark" src="${url(config.logo.dark)}" alt="WASL"><span class="brand-name">${escape(config.name)}</span><span class="brand-tag">Docs</span></a>
<nav class="header-tabs" aria-label="Documentation sections">${tabs}</nav>
<button id="open-search" class="search-trigger" type="button" aria-haspopup="dialog" aria-controls="search-dialog" aria-expanded="false">${icon('search')}<span>Search documentation</span><kbd>⌘K</kbd></button>
<div class="header-actions"><a class="icon-button" href="https://github.com/waslhq/wasl-docs" aria-label="WASL docs on GitHub">${icon('github')}</a><button id="theme-toggle" class="icon-button" type="button" aria-label="Toggle color theme">${icon('sun', 'icon icon-sun')}${icon('moon', 'icon icon-moon')}</button><button id="menu-toggle" class="icon-button" type="button" aria-controls="sidebar" aria-expanded="false" aria-label="Menu">${icon('menu')}</button></div></div></header>
<div class="layout${landing ? ' layout-landing' : ''}"><nav class="sidebar" id="sidebar" aria-label="Documentation navigation">
<div class="nav-tabs">${tabs}</div>
${navigation(config.navigation.tabs.find(tab => tab.tab === page.tab).groups)}
<a class="nav-map" href="${url('/reference/documentation-map/')}">Documentation map ${icon('arrow-up-right')}</a></nav>
<main id="content"><div class="page-meta"><nav class="breadcrumbs" aria-label="Breadcrumb">${breadcrumbs}</nav>
<div class="doc-baseline"><a href="${url('/reference/versioning/')}">Current development documentation</a>${page.status ? `<span class="maturity">${escape(page.status)}</span>` : ''}</div></div>
<article data-pagefind-body><span hidden data-pagefind-filter="Section">${escape(section)}</span><span hidden data-pagefind-filter="Surface">${escape(page.route.startsWith('api-reference/') ? 'API reference' : page.route.startsWith('policies/') ? 'Policies' : page.route.includes('flow') || page.route.startsWith('build/mapping') ? 'Flow' : /^(gateways|getting-started\/gateway-quickstarts)\//.test(page.route) ? 'Gateway guides' : 'Guides')}</span>${heading}
<details class="mobile-toc" data-pagefind-ignore><summary>On this page</summary>${page.headings.map(item => `<a href="#${escape(item.id)}">${escape(item.title)}</a>`).join('')}</details>
<div class="prose">${page.html}</div></article>
<nav class="page-links" aria-label="Adjacent pages">${siblings.map((p, i) => p ? `<a href="${escape(pageLink(p.route))}"><span>${i ? 'Next' : 'Previous'}</span><strong>${i ? '' : '← '}${escape(p.title)}${i ? ' →' : ''}</strong></a>` : '<span></span>').join('')}</nav>
<footer><span>${escape(config.name)} documentation</span><a href="https://github.com/waslhq/wasl-docs/blob/main/${escape(page.route)}.mdx">Edit this page ${icon('arrow-up-right')}</a><a href="${escape(feedback)}">Report a documentation issue ${icon('arrow-up-right')}</a></footer></main>
${landing ? '' : `<aside class="toc" aria-label="On this page"><strong>On this page</strong>${page.headings.map(item => `<a class="${item.level}" href="#${escape(item.id)}">${escape(item.title)}</a>`).join('')}</aside>`}</div>
<dialog id="search-dialog" aria-labelledby="search-title"><div class="search-heading"><h2 id="search-title">Search documentation</h2><button id="close-search" type="button" aria-label="Close search">Esc</button></div><div id="search"></div><noscript>Enable JavaScript to search. All documentation remains readable without it.</noscript></dialog>
</body></html>`;
}
