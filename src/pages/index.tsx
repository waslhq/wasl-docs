import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

type IndexItem = {
  title: string;
  description: string;
  to: string;
};

const tasks: IndexItem[] = [
  {
    title: 'Install and run',
    description: 'Check prerequisites, choose a component profile, and start a local control or data plane.',
    to: '/docs/getting-started',
  },
  {
    title: 'Understand the platform',
    description: 'Learn how Studio, Portal, fleets, tenants, revisions, and runtimes fit together.',
    to: '/docs/concepts/platform-model',
  },
  {
    title: 'Make a governed request',
    description: 'Create a first API, AI, event, worker, or MCP path and verify its boundary.',
    to: '/docs/getting-started/first-request',
  },
  {
    title: 'Operate safely',
    description: 'Apply the production profile, tenant isolation, egress controls, and evidence checks.',
    to: '/docs/operations',
  },
];

const gateways: IndexItem[] = [
  {title: 'API Gateway', description: 'Synchronous HTTP APIs, Flow(JS), policies, and backend targets.', to: '/docs/gateways/api'},
  {title: 'AI Gateway', description: 'OpenAI-shaped AI routes with provider and plan governance.', to: '/docs/gateways/ai'},
  {title: 'Event Gateway', description: 'Governed produce and consume over HTTP, SSE, and long-poll.', to: '/docs/gateways/event'},
  {title: 'Worker', description: 'Durable jobs, schedules, retries, leases, and dead-letter handling.', to: '/docs/gateways/worker'},
  {title: 'MCP Gateway', description: 'Governed agent tools and approved external MCP egress (Preview).', to: '/docs/gateways/mcp'},
];

function IndexRows({items}: {items: IndexItem[]}): ReactNode {
  return (
    <ul className="index-list">
      {items.map((item) => (
        <li className="index-list__item" key={item.title}>
          <Link to={item.to}>
            <div>
              <strong>{item.title}</strong>
              <span>{item.description}</span>
            </div>
            <span className="index-list__arrow" aria-hidden="true">↗</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout title="Documentation" description="Wasl documentation for governed integration runtimes.">
      <main>
        <header className="site-hero">
          <div className="container site-hero__grid">
            <div>
              <h1 className="site-hero__title">Connect work. Govern every path.</h1>
            </div>
            <p className="site-hero__lede">
              Wasl is a separated control plane and data plane for API, AI, Event, Worker, and MCP
              workloads. These docs help you understand the model, run it locally, and verify each
              boundary before you put traffic through it.
            </p>
          </div>
        </header>

        <div className="container">
          <section className="section-index" aria-labelledby="tasks-heading">
            <div className="section-index__heading">
              <h2 id="tasks-heading">Start with a job</h2>
              <p>Choose the path that matches what you need to do. Each page names prerequisites, boundaries, and the next check.</p>
            </div>
            <IndexRows items={tasks} />
          </section>

          <section className="section-index" aria-labelledby="gateways-heading">
            <div className="section-index__heading">
              <h2 id="gateways-heading">Read by gateway</h2>
              <p>Five runtimes share the same tenant, fleet, policy, and deployment model while keeping workload failure domains separate.</p>
            </div>
            <ul className="gateway-grid">
              {gateways.map((gateway) => (
                <li key={gateway.title}>
                  <Link className="gateway-grid__item" to={gateway.to}>
                    <strong>{gateway.title}</strong>
                    <span>{gateway.description}</span>
                    <small>open guide ↗</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="section-index" aria-labelledby="governance-heading">
            <div className="section-index__heading">
              <h2 id="governance-heading">Governance is the through-line</h2>
              <p>
                In Wasl, an artifact is authored in Studio, deployed to a named fleet, published through a Product and Plan,
                and called with an identity that can be audited. AI Systems, evaluations, MCP grants, and retention controls
                make the boundary explicit.
              </p>
            </div>
            <IndexRows
              items={[
                {title: 'AI governance model', description: 'Trace provider profiles, routes, plans, oversight, evaluations, and evidence.', to: '/docs/governance/ai-governance'},
                {title: 'MCP governance model', description: 'Review served and external servers, catalogs, grants, agents, and consumer access.', to: '/docs/governance/mcp-governance'},
                {title: 'Ports and compatibility', description: 'Keep public ingress, internal control ports, and support boundaries straight.', to: '/docs/reference/ports'},
              ]}
            />
          </section>
        </div>
      </main>
    </Layout>
  );
}
