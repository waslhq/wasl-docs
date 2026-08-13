import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {themes as prismThemes} from 'prism-react-renderer';

const config: Config = {
  title: 'Wasl documentation',
  tagline: 'Governed API, AI, Event, Worker, and MCP runtimes',
  favicon: 'img/favicon.svg',
  url: process.env.DOCS_SITE_URL ?? 'http://localhost:3000',
  baseUrl: '/',
  organizationName: 'wasl',
  projectName: 'wasl-docs',
  onBrokenLinks: 'throw',
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  // Poppins and Inter are loaded from Google Fonts so the teaser-aligned display/body
  // families are explicit in a static build. The CSS token stacks retain an honest
  // system fallback when an offline deployment blocks external font delivery.
  headTags: [
    {
      tagName: 'link',
      attributes: {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
    },
    {
      tagName: 'link',
      attributes: {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous'},
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@600;700&display=swap',
      },
    },
  ],
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  themes: ['@docusaurus/theme-mermaid'],
  // Search is intentionally not backed by a hosted service yet. The sidebar and browser
  // find keep the static site usable while the owner evaluates a maintained local-search option.
  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          showLastUpdateAuthor: false,
          showLastUpdateTime: false,
          routeBasePath: 'docs',
          breadcrumbs: true,
          includeCurrentVersion: true,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    image: 'img/wasl-social-card.png',
    metadata: [
      {
        name: 'description',
        content:
          'Wasl documentation for installing, configuring, validating, and operating governed integration runtimes.',
      },
    ],
    colorMode: {
      respectPrefersColorScheme: true,
      disableSwitch: false,
    },
    navbar: {
      title: 'Wasl',
      logo: {
        alt: 'Wasl mark',
        src: 'img/wasl-mark.svg',
      },
      items: [
        {to: '/docs', label: 'Docs', position: 'left'},
        {to: '/docs/getting-started', label: 'Get started', position: 'left'},
        {to: '/docs/gateways', label: 'Gateways', position: 'left'},
        {to: '/docs/operations', label: 'Operate', position: 'left'},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Learn',
          items: [
            {label: 'Platform model', to: '/docs/concepts/platform-model'},
            {label: 'Gateway overview', to: '/docs/gateways'},
            {label: 'AI governance', to: '/docs/governance/ai-governance'},
            {label: 'MCP governance', to: '/docs/governance/mcp-governance'},
          ],
        },
        {
          title: 'Use',
          items: [
            {label: 'Install and run', to: '/docs/getting-started/install'},
            {label: 'First governed request', to: '/docs/getting-started/first-request'},
            {label: 'Troubleshoot', to: '/docs/getting-started/verify'},
          ],
        },
        {
          title: 'Reference',
          items: [
            {label: 'Ports', to: '/docs/reference/ports'},
            {label: 'Supported surfaces', to: '/docs/reference/surfaces'},
            {label: 'Terminology', to: '/docs/reference/terminology'},
            {label: 'Public-content checklist', to: '/docs/public-content-safety'},
          ],
        },
      ],
      copyright: 'Wasl documentation · verify licensing and release details before public distribution.',
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.oneDark,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
