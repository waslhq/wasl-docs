import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docs: [
    'index',
    {
      type: 'category',
      label: 'Start here',
      items: [
        {
          type: 'category',
          label: 'Getting started',
          link: {type: 'doc', id: 'getting-started/index'},
          items: [
            'getting-started/prerequisites',
            'getting-started/install',
            'getting-started/first-request',
            'getting-started/verify',
          ],
        },
        {
          type: 'category',
          label: 'Concepts',
          link: {type: 'doc', id: 'concepts/index'},
          items: ['concepts/platform-model', 'concepts/fleets-tenancy', 'concepts/governance'],
        },
        'reference/documentation-map',
      ],
    },
    {
      type: 'category',
      label: 'Tutorials',
      link: {type: 'doc', id: 'tutorials/index'},
      items: [
        'tutorials/http-api',
        'tutorials/ai-application',
        'tutorials/mcp-served',
        'tutorials/mcp-external',
        'tutorials/event-worker',
      ],
    },
    {
      type: 'category',
      label: 'Build and integrate',
      link: {type: 'doc', id: 'build/index'},
      items: [
        'build/bundles-apis',
        'build/flow-js',
        'build/target-servers',
        'build/openapi-import',
        'build/deployments',
      ],
    },
    {
      type: 'category',
      label: 'Policies',
      link: {type: 'doc', id: 'policies/index'},
      items: [
        'policies/model',
        'policies/catalog',
        'policies/authentication',
        'policies/limits-resilience',
        'policies/validation-threat',
        'policies/ai',
      ],
    },
    {
      type: 'category',
      label: 'Publish and consume',
      link: {type: 'doc', id: 'publish/index'},
      items: ['publish/products-plans', 'publish/entitlements', 'publish/portal'],
    },
    {
      type: 'category',
      label: 'Gateways',
      link: {type: 'doc', id: 'gateways/index'},
      items: ['gateways/api', 'gateways/ai', 'gateways/event', 'gateways/worker', 'gateways/mcp'],
    },
    {
      type: 'category',
      label: 'Governance',
      items: ['governance/ai-governance', 'governance/mcp-governance'],
    },
    {
      type: 'category',
      label: 'Plugins and adapters',
      link: {type: 'doc', id: 'plugins/index'},
      items: ['plugins/architecture', 'plugins/marketplace', 'plugins/adapter-sdk', 'plugins/adapters'],
    },
    {
      type: 'category',
      label: 'Security and identity',
      link: {type: 'doc', id: 'security/index'},
      items: [
        'security/threat-model',
        'security/tenant-rbac',
        'security/identity-providers',
        'security/credentials',
        'security/mtls-certificates',
        'security/secrets',
        'security/egress',
        'security/audit-incident',
        'operations/security',
      ],
    },
    {
      type: 'category',
      label: 'Operations',
      link: {type: 'doc', id: 'operations/index'},
      items: [
        'operations/production',
        'operations/analytics',
        'operations/traces',
        'operations/logs-alerts',
        'operations/fleets',
        'operations/database',
        'operations/clustering',
        'operations/deployment-upgrades',
        'operations/troubleshooting',
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      link: {type: 'doc', id: 'reference/index'},
      items: [
        'reference/ports',
        'reference/surfaces',
        'reference/wire-surfaces',
        'reference/environment',
        'reference/terminology',
        'reference/versioning',
        'public-content-safety',
      ],
    },
  ],
};

export default sidebars;
