import { Children, createElement as h } from 'react';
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
  'circle-info': 'info', note: 'star', tip: 'circle-check', info: 'info', warning: 'triangle-alert'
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


// Landing banner illustration: the conduit artwork from Studio's welcome page
// (studio-control/.../components/WelcomeConduitArt.vue), coloured with the docs tokens.
const BANNER_ART = `<svg class="banner-art" viewBox="0 0 560 240" fill="none" aria-hidden="true" focusable="false">
<g class="art-grid"><path d="M40 0v240"/><path d="M100 0v240"/><path d="M160 0v240"/><path d="M220 0v240"/><path d="M280 0v240"/><path d="M340 0v240"/><path d="M400 0v240"/><path d="M460 0v240"/><path d="M520 0v240"/><path d="M0 30h560"/><path d="M0 90h560"/><path d="M0 150h560"/><path d="M0 210h560"/></g>
<g class="art-orbits"><ellipse cx="340" cy="120" rx="176" ry="98"/><ellipse cx="340" cy="120" rx="134" ry="74"/></g>
<g class="art-traces"><path d="M0 48h108c38 0 42 72 88 72h104M48 208h78c40 0 30-88 88-88h86M0 120h300M380 120h36c45 0 36-78 88-78h56M380 120h180M380 120h32c50 0 32 82 90 82h58"/></g>
<g class="art-active"><path d="M48 208h78c40 0 30-88 88-88h86M380 120h36c45 0 36-78 88-78h56"/></g>
<g class="art-nodes"><rect x="86" y="30" width="36" height="36" rx="10"/><rect x="88" y="190" width="36" height="36" rx="10"/><rect x="465" y="24" width="36" height="36" rx="10"/><rect x="473" y="184" width="36" height="36" rx="10"/><circle cx="188" cy="120" r="5"/><circle cx="440" cy="120" r="5"/></g>
<g class="art-node-detail"><path d="M98 48h12M106 42v12M99 208l5-5 5 5-5 5-5-5M479 36v12m8-12v12M487 196h8v12h-8z"/></g>
<rect x="292" y="72" width="96" height="96" rx="26" class="art-hub-outer"/>
<rect x="300" y="80" width="80" height="80" rx="20" class="art-hub"/>
<g class="art-mark" transform="translate(316 96) scale(1.5)" stroke-width="2.3" stroke-linecap="round"><path d="M6 8v16M26 8v16M14.6 11.6h-1.6a4.4 4.4 0 0 0 0 8.8h1.6M17.4 11.6h1.6a4.4 4.4 0 0 1 0 8.8h-1.6M13.4 16h5.2"/></g>
</svg>`;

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
  let tabGroupId = 0;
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
    AccordionGroup: ({ children }) => h('div', { className: 'accordion-group' }, children),
    Accordion: ({ title, icon: name, defaultOpen = false, children }) => h('details', {
      className: 'accordion', open: defaultOpen || undefined
    },
      h('summary', { className: 'accordion-summary' },
        name && h(Icon, { name, className: 'icon accordion-icon' }),
        h('span', { className: 'accordion-title' }, title)),
      h('div', { className: 'accordion-body' }, children)),
    Tabs: ({ children }) => {
      const group = ++tabGroupId;
      const items = Children.toArray(children).filter(child => child && typeof child === 'object' && child.props?.title);
      return h('div', { className: 'tabs', 'data-tabs': '' },
        h('div', { className: 'tab-list', role: 'tablist', 'data-pagefind-ignore': true },
          items.map((item, i) => h('button', {
            key: i, type: 'button', role: 'tab', className: 'tab-trigger',
            id: `tab-${group}-${i}`, 'aria-controls': `panel-${group}-${i}`,
            'aria-selected': i === 0 ? 'true' : 'false', tabIndex: i === 0 ? 0 : -1,
            'data-tab-title': String(item.props.title)
          }, item.props.title))),
        h('div', { className: 'tab-panels' },
          items.map((item, i) => h('div', {
            key: i, role: 'tabpanel', className: 'tab-panel',
            id: `panel-${group}-${i}`, 'aria-labelledby': `tab-${group}-${i}`,
            hidden: i !== 0
          }, item.props.children))));
    },
    Tab: ({ children }) => h('div', { className: 'tab-panel' }, children),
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
  // Top-level groups are always-visible labelled sections; only nested groups collapse.
  const navigation = (items, depth = 0) => items.map(item => {
    if (typeof item === 'string') {
      const target = pages.find(p => p.route === item);
      return `<a href="${escape(pageLink(item))}" ${item === page.route ? 'aria-current="page"' : ''}>${escape(target.title)}</a>`;
    }
    if (depth === 0) {
      return `<section class="nav-section"><h2 class="nav-label">${escape(item.group)}</h2>${navigation(item.pages ?? [], 1)}</section>`;
    }
    const active = page.groups.includes(item.group);
    return `<details ${active || item.expanded ? 'open' : ''}><summary>${escape(item.group)}</summary><div>${navigation(item.pages ?? [], depth + 1)}</div></details>`;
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
    ? `<a class="button ${kind}" href="${url(link.href)}">${escape(link.label)}</a>` : '';
  const tabs = config.navigation.tabs.map(tab => `<a href="${escape(pageLink(collectRoutes({ navigation: { tabs: [tab] } })[0].route))}" ${tab.tab === page.tab ? 'aria-current="true"' : ''}>${escape(tab.tab)}</a>`).join('');
  // A nested navigation group named "Tutorial: …" is a step-by-step tutorial with a numbered pager.
  const findGroup = (items, name) => { for (const item of items ?? []) { if (typeof item === 'string') continue; if (item.group === name) return item; const found = findGroup(item.pages, name); if (found) return found; } };
  const tutorialName = page.groups.at(-1);
  const tutorial = page.groups.length > 1 && /^Tutorial\b/i.test(tutorialName ?? '')
    ? findGroup(config.navigation.tabs.find(tab => tab.tab === page.tab).groups, tutorialName)?.pages.filter(item => typeof item === 'string') : null;
  const stepIndex = tutorial ? tutorial.indexOf(page.route) : -1;
  const pager = tutorial
    ? `<nav class="step-pager" aria-label="Tutorial steps">${tutorial.map((route, i) => {
      const target = pages.find(p => p.route === route);
      const label = i === 0 ? 'Overview' : String(i);
      if (i === stepIndex) return `<span class="step current" aria-current="step">${label}</span>`;
      if (i === stepIndex + 1) return `<a class="step next" href="${escape(pageLink(route))}"><span>(Next)</span> ${escape(target.title)}</a>`;
      return `<a class="step" href="${escape(pageLink(route))}" aria-label="${escape(target.title)}">${label}</a>`;
    }).join('')}</nav>`
    : `<nav class="page-links" aria-label="Adjacent pages">${siblings.map((p, i) => p ? `<a href="${escape(pageLink(p.route))}"><span>${i ? 'Next' : 'Previous'}</span><strong>${escape(p.title)}</strong></a>` : '<span></span>').join('')}</nav>`;
  const feedbackButton = cls => `<a class="feedback-button ${cls}" href="${escape(feedback)}" data-pagefind-ignore>Send feedback</a>`;
  const surface = page.route.startsWith('api-reference/') ? 'API reference' : page.route.startsWith('policies/') ? 'Policies' : page.route.includes('flow') || page.route.startsWith('build/mapping') ? 'Flow' : /^(gateways|getting-started\/gateway-quickstarts)\//.test(page.route) ? 'Gateway guides' : 'Guides';
  const chips = [page.status && `<span class="chip chip-status">${escape(page.status)}</span>`,
    endpoint && `<span class="endpoint"><span class="method method-${endpoint.method.toLowerCase()}">${endpoint.method}</span><code>${escape(endpoint.path)}</code></span>`].filter(Boolean).join('');
  const lead = endpoint ? endpoint.rest : page.description;
  const heading = landing
    ? `<section class="banner"><div class="banner-text"><h1 data-pagefind-meta="title">${title}</h1><p class="description">${description}</p>
<div class="hero-actions">${heroLink(page.hero?.primary, 'primary')}${heroLink(page.hero?.secondary, 'secondary')}</div></div>${BANNER_ART}</section>`
    : `<div class="title-row"><h1 data-pagefind-meta="title">${title}</h1>${feedbackButton('top')}</div>
${chips ? `<div class="chips">${chips}</div>` : ''}${lead ? `<p class="description">${escape(lead)}</p>` : ''}`;
  const routeExists = route => pages.some(p => p.route === route);
  const footerColumns = [
    ['Get started', [['introduction', 'Welcome'], ['quickstart', 'Your first API'], ['authentication', 'Authentication']]],
    ['Build and run', [['build/overview', 'Build an integration'], ['operations/troubleshooting', 'Troubleshooting'], ['operations/runbook', 'Operations runbook']]],
    ['Reference', [['api-reference/management/overview', 'Management API'], ['api-reference/introduction', 'Gateway requests'], ['reference/release-notes', 'Release notes'], ['reference/documentation-map', 'Documentation map']]]
  ].map(([name, links]) => `<div><h2>${name}</h2>${links.filter(([route]) => routeExists(route)).map(([route, label]) => `<a href="${escape(pageLink(route))}">${label}</a>`).join('')}</div>`).join('');
  const ogImage = siteUrl ? `${siteUrl}${url('/logo/og-card.png')}` : url('/logo/og-card.png');
  const ogUrl = siteUrl ? `<meta property="og:url" content="${escape(`${siteUrl}${base}/${page.route}/`)}">` : '';
  return `<!doctype html>
<html lang="en" data-base="${escape(base)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | ${escape(config.name)} Docs</title><meta name="description" content="${description}">${canonical}
<meta name="theme-color" content="#2E6BFF"><meta property="og:type" content="website"><meta property="og:site_name" content="${escape(config.name)} Docs"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}">${ogUrl}<meta property="og:image" content="${escape(ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${escape(ogImage)}">
<link rel="icon" href="${url(config.favicon)}"><link rel="preload" href="${url('/assets/fonts/roboto-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url('/pagefind/pagefind-component-ui.css')}">
<link rel="stylesheet" href="${url('/assets/site.css')}"><script src="${url('/assets/theme.js')}"></script>
<script type="module" src="${url('/pagefind/pagefind-component-ui.js')}"></script><script type="module" src="${url('/assets/site.js')}"></script></head>
<body><a class="skip-link" href="#content">Skip to content</a>
<header class="header" id="site-header"><div class="header-inner"><button id="menu-toggle" class="icon-button" type="button" aria-controls="sidebar" aria-expanded="false" aria-label="Menu">${icon('menu')}</button><a class="brand" href="${url('/introduction/')}" aria-label="${escape(config.name)} Docs home">
<img class="logo-light" src="${url(config.logo.light)}" alt="${escape(config.name)}"><img class="logo-dark" src="${url(config.logo.dark)}" alt="${escape(config.name)}"></a><span class="brand-section">Documentation</span>
<button id="open-search" class="search-trigger" type="button" aria-haspopup="dialog" aria-controls="search-dialog" aria-expanded="false">${icon('search')}<span>Search documentation</span><kbd>/</kbd></button>
<div class="header-actions"><a class="icon-button" href="https://github.com/waslhq/wasl-docs" aria-label="${escape(config.name)} docs on GitHub">${icon('github')}</a><button id="theme-toggle" class="icon-button" type="button" aria-label="Toggle color theme">${icon('sun', 'icon icon-sun')}${icon('moon', 'icon icon-moon')}</button></div></div>
<div class="product-band"><nav class="product-tabs" aria-label="Documentation sections">${tabs}</nav></div></header>
<div class="layout${landing ? ' layout-landing' : ''}"><nav class="sidebar" id="sidebar" aria-label="Documentation navigation">
<div class="nav-filter">${icon('list-filter')}<input id="nav-filter" type="search" placeholder="Filter" aria-label="Filter navigation"></div>
<div class="nav-tabs">${tabs}</div>
<div class="nav-tree">${navigation(config.navigation.tabs.find(tab => tab.tab === page.tab).groups)}</div>
<p class="nav-empty" hidden>No matching pages.</p>
<a class="nav-map" href="${url('/reference/documentation-map/')}">Documentation map</a></nav>
<main id="content"><div class="doc-card"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${url('/introduction/')}">Home</a><span aria-hidden="true">›</span><a href="${escape(pageLink(collectRoutes({ navigation: { tabs: [config.navigation.tabs.find(tab => tab.tab === page.tab)] } })[0].route))}">${escape(page.tab)}</a>${breadcrumbs ? `<span aria-hidden="true">›</span>${breadcrumbs.replaceAll('<span aria-hidden="true"> / </span>', '<span aria-hidden="true">›</span>')}` : ''}</nav>
<article data-pagefind-body><span hidden data-pagefind-filter="Section">${escape(section)}</span><span hidden data-pagefind-filter="Surface">${escape(surface)}</span>${heading}
<p class="doc-baseline" data-pagefind-ignore>This page applies to the <a href="${url('/reference/versioning/')}">Current development documentation</a> of ${escape(config.name)}.</p>
${page.headings.length && !landing ? `<details class="mobile-toc" data-pagefind-ignore><summary>On this page</summary>${page.headings.map(item => `<a href="#${escape(item.id)}">${escape(item.title)}</a>`).join('')}</details>` : ''}
<div class="prose">${page.html}</div></article>
${landing ? '' : pager}
${landing ? '' : `<div class="card-feedback">${feedbackButton('bottom')}</div>`}</div>
<p class="page-footnote">Found a problem? <a href="https://github.com/waslhq/wasl-docs/blob/main/${escape(page.route)}.mdx">Edit this page</a> or <a href="${escape(feedback)}">report a documentation issue</a>.</p></main>
${landing ? '' : `<aside class="toc" aria-label="On this page">${page.headings.length ? '<strong>On this page</strong>' : ''}${page.headings.map(item => `<a class="${item.level}" href="#${escape(item.id)}">${escape(item.title)}</a>`).join('')}</aside>`}</div>
<footer class="site-footer"><div class="footer-columns">${footerColumns}</div>
<div class="footer-bar"><span class="footer-brand">${escape(config.name)} documentation</span><a href="https://github.com/waslhq/wasl-docs">GitHub</a><a href="${url('/reference/versioning/')}">Versions</a></div></footer>
<dialog id="search-dialog" aria-labelledby="search-title"><div class="search-heading"><h2 id="search-title">Search documentation</h2><button id="close-search" type="button" aria-label="Close search">Esc</button></div><div id="search"><pagefind-config bundle-path="${escape(`${base}/pagefind/`)}" base-url="${escape(`${base}/`)}"></pagefind-config><pagefind-input placeholder="Search documentation"></pagefind-input><div class="search-filters"><pagefind-filter-dropdown filter="Section" label="Section"></pagefind-filter-dropdown><pagefind-filter-dropdown filter="Surface" label="Surface"></pagefind-filter-dropdown></div><pagefind-summary></pagefind-summary><pagefind-results show-sub-results></pagefind-results></div><noscript>Enable JavaScript to search. All documentation remains readable without it.</noscript></dialog>
</body></html>`;
}
