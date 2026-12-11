import type { DocLayoutNavGroup, DocLayoutSection } from '@aziontech/ui/doc-layout'
import type { DocTableOfContentsGroup } from '@aziontech/ui/doc-table-of-contents'

import type {
  ShellDocsFooterColumn,
  ShellDocsSocial,
  ShellDocsStatus,
  ShellDocsTopic
} from './shell-docs.vue'

export const sampleSections: DocLayoutSection[] = [
  { label: 'Reference', href: '/docs/reference' },
  { label: 'Guides', href: '/docs/guides' },
  { label: 'Dev tools', href: '/docs/dev-tools' }
]

export const sampleNavigation: DocLayoutNavGroup[] = [
  {
    label: 'Get started',
    items: [
      { id: 'overview', label: 'Overview', href: '/docs' },
      {
        id: 'get-started',
        label: 'Get started',
        type: 'inline',
        defaultOpen: true,
        children: [
          {
            id: 'create-an-account',
            label: 'Create an account',
            href: '/docs/get-started/create-an-account'
          },
          { id: 'first-deploy', label: 'First deploy', href: '/docs/get-started/first-deploy' }
        ]
      }
    ]
  },
  {
    label: 'Functions',
    items: [
      { id: 'functions-overview', label: 'Overview', href: '/docs/functions' },
      {
        id: 'functions-getting-started',
        label: 'Getting started',
        href: '/docs/functions/getting-started'
      },
      { id: 'functions-limits', label: 'Limits', href: '/docs/functions/limits' }
    ]
  },
  {
    label: 'Applications',
    items: [
      { id: 'applications-overview', label: 'Overview', href: '/docs/applications' },
      { id: 'applications-cache', label: 'Cache', href: '/docs/applications/cache' }
    ]
  },
  {
    label: 'Dev tools',
    items: [
      { id: 'azion-cli', label: 'Azion CLI', href: '/docs/dev-tools/cli' },
      {
        id: 'agent-setup-group',
        label: 'Agent setup',
        type: 'inline',
        defaultOpen: true,
        children: [
          { id: 'agent-setup', label: 'Overview', href: '/docs/agent-setup' },
          { id: 'claude-code', label: 'Claude Code', href: '/docs/agent-setup/claude-code' }
        ]
      }
    ]
  }
]

export const sampleOutlineGroups: DocTableOfContentsGroup[] = [
  {
    label: 'GitHub',
    links: [
      { label: 'Azion Docs', href: 'https://github.com/aziontech', icon: 'az az-github' },
      {
        label: 'Contribute to this page',
        href: 'https://github.com/aziontech/azion',
        icon: 'az az-pencil'
      }
    ]
  },
  {
    label: 'Community',
    links: [
      { label: 'Discord', href: 'https://discord.gg/azion', icon: 'az az-discord' },
      { label: 'X', href: 'https://x.com/aziontech', icon: 'az az-x-brand' }
    ]
  }
]

export const sampleFooterColumns: ShellDocsFooterColumn[] = [
  {
    title: 'Products',
    links: [
      { label: 'Functions', href: 'https://example.com/docs/functions' },
      { label: 'Cache', href: 'https://example.com/docs/cache' },
      { label: 'Object Storage', href: 'https://example.com/docs/object-storage' },
      { label: 'SQL Database', href: 'https://example.com/docs/sql-database' },
      { label: 'WAF', href: 'https://example.com/docs/waf' },
      { label: 'Edge DNS', href: 'https://example.com/docs/edge-dns' },
      { label: 'Data Stream', href: 'https://example.com/docs/data-stream' }
    ]
  },
  {
    title: 'Solutions',
    links: [
      { label: 'Web Apps', href: 'https://example.com/docs/web-apps' },
      { label: 'AI', href: 'https://example.com/docs/ai' },
      { label: 'Application Security', href: 'https://example.com/docs/application-security' },
      { label: 'Financial Services', href: 'https://example.com/docs/financial-services' },
      { label: 'Retail', href: 'https://example.com/docs/retail' },
      { label: 'Technology', href: 'https://example.com/docs/technology' }
    ]
  },
  {
    title: 'Developers',
    links: [
      { label: 'Docs', href: 'https://example.com/docs/docs' },
      { label: 'API Reference', href: 'https://example.com/docs/api-reference' },
      { label: 'Dev Tools', href: 'https://example.com/docs/dev-tools' },
      { label: 'Release Notes', href: 'https://example.com/docs/release-notes' },
      { label: 'Marketplace', href: 'https://example.com/docs/marketplace' },
      { label: 'Status', href: 'https://example.com/docs/status' }
    ]
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: 'https://example.com/docs/about' },
      { label: 'Customers', href: 'https://example.com/docs/customers' },
      { label: 'Partners', href: 'https://example.com/docs/partners' },
      { label: 'Careers', href: 'https://example.com/docs/careers' },
      { label: 'Blog', href: 'https://example.com/docs/blog' },
      { label: 'Contact', href: 'https://example.com/docs/contact' }
    ]
  }
]

export const sampleStatus: ShellDocsStatus = {
  severity: 'success',
  label: 'All systems operational'
}

export const sampleSocials: ShellDocsSocial[] = [
  { icon: 'az az-github', label: 'Azion on GitHub', href: 'https://github.com/aziontech' },
  {
    icon: 'az az-linkedin',
    label: 'Azion on LinkedIn',
    href: 'https://www.linkedin.com/company/aziontech'
  },
  {
    icon: 'az az-youtube',
    label: 'Azion on YouTube',
    href: 'https://www.youtube.com/aziontech'
  },
  { icon: 'az az-x-brand', label: 'Azion on X', href: 'https://x.com/aziontech' },
  {
    icon: 'az az-instagram',
    label: 'Azion on Instagram',
    href: 'https://www.instagram.com/aziontech'
  },
  { icon: 'az az-discord', label: 'Azion on Discord', href: 'https://discord.gg/azion' },
  { icon: 'az az-reddit', label: 'Azion on Reddit', href: 'https://www.reddit.com/r/aziontech' }
]

const GET_STARTED = '/docs/get-started'
const GUIDES = '/docs/guides'
const SECURE = '/docs/secure-your-application'
const TEMPLATES = '/docs/templates'
const REFERENCE = '/docs/reference'
const APPLICATIONS = '/docs/applications'
const FUNCTIONS = '/docs/functions'
const DEV_TOOLS = '/docs/dev-tools'
const AGENT_SETUP = '/docs/agent-setup'
const COMPLIANCE = '/docs/compliance'

export const sampleTopics: ShellDocsTopic[] = [
  {
    href: '/docs/fundamentals',
    title: 'Fundamentals',
    description: 'How an Azion application is put together, and the three ways to work with it.',
    icon: 'az az-book'
  },
  {
    href: GET_STARTED,
    title: 'Get started',
    description: 'Create an account, deploy your first application and put it on your own domain.',
    icon: 'az az-box',
    parent: '/docs/fundamentals'
  },
  {
    href: `${GET_STARTED}/create-an-account`,
    title: 'Create an account',
    description: 'Sign up with your email or a GitHub account and open Azion Console.',
    icon: 'az az-id-card',
    parent: GET_STARTED
  },
  {
    href: `${GET_STARTED}/first-deploy`,
    title: 'First deploy in a few minutes',
    description:
      'Put an application live on its Azion domain from a template, a repository or the CLI.',
    icon: 'az az-box',
    parent: GET_STARTED
  },
  {
    href: `${GET_STARTED}/migrate-to-azion`,
    title: 'Migrate to Azion',
    description: 'Move an existing site behind Azion without downtime, one domain at a time.',
    icon: 'az az-map',
    parent: GET_STARTED
  },
  {
    href: `${GET_STARTED}/import-from-github`,
    title: 'Import from GitHub',
    description: 'Connect a repository so every push to its main branch deploys.',
    icon: 'az az-github',
    parent: GET_STARTED
  },
  {
    href: `${GET_STARTED}/go-live`,
    title: 'Go live',
    description: 'Point your own domain at the workload and serve it over HTTPS.',
    icon: 'az az-globe',
    parent: GET_STARTED
  },
  {
    href: '/docs/console',
    title: 'Azion Console',
    description: 'Configure everything visually: applications, firewall rules, metrics and events.',
    icon: 'az az-azion',
    parent: '/docs/fundamentals'
  },
  {
    href: '/docs/api',
    title: 'Azion API',
    description:
      'Create and change resources from your own systems over REST, with a personal token.',
    icon: 'az az-azion-api',
    parent: '/docs/fundamentals'
  },
  {
    href: GUIDES,
    title: 'Guides',
    description:
      'Step-by-step tutorials for the jobs you do on Azion, each ending in a result you can check.',
    icon: 'az az-list-check'
  },
  {
    href: '/docs/build-your-application',
    title: 'Build your application',
    description: 'Deploy from a template, a repository or the CLI.',
    icon: 'az az-box',
    parent: GUIDES
  },
  {
    href: '/docs/accelerate-your-application',
    title: 'Accelerate your application',
    description: 'Cache responses so your origin stops repeating itself.',
    icon: 'az az-gauge',
    parent: GUIDES
  },
  {
    href: SECURE,
    title: 'Secure your application',
    description: 'A firewall in front, with a block rule you can verify.',
    icon: 'az az-shield',
    parent: GUIDES
  },
  {
    href: `${SECURE}/add-a-firewall`,
    title: 'Add a firewall',
    description: 'Bind it to your workload and prove a deny rule with curl.',
    icon: 'az az-shield',
    parent: SECURE
  },
  {
    href: `${SECURE}/block-injection-attacks`,
    title: 'Block injection attacks',
    description: 'A SQL Injection rule set, with the blocks visible in events.',
    icon: 'az az-filter',
    parent: SECURE
  },
  {
    href: `${SECURE}/tune-false-positives`,
    title: 'Tune false positives',
    description: 'Turn WAF false positives into allowed rules.',
    icon: 'az az-list-check',
    parent: SECURE
  },
  {
    href: `${SECURE}/deny-bad-bots`,
    title: 'Deny bad bots',
    description: 'Deny automated requests that score above your threshold.',
    icon: 'az az-microchip',
    parent: SECURE
  },
  {
    href: `${SECURE}/network-blocklists`,
    title: 'Network blocklists',
    description: 'Drop unwanted traffic before it reaches your application.',
    icon: 'az az-map',
    parent: SECURE
  },
  {
    href: `${SECURE}/install-tls-certificates`,
    title: 'Install TLS certificates',
    description: 'Upload a certificate and key, then check the handshake.',
    icon: 'az az-key',
    parent: SECURE
  },
  {
    href: '/docs/execute-ai-inference',
    title: 'Execute AI inference',
    description: 'A hosted model behind an OpenAI-compatible endpoint.',
    icon: 'az az-sparkles',
    parent: GUIDES
  },
  {
    href: '/docs/observe',
    title: 'Observe your application',
    description: 'Read metrics and events in real time, and keep the logs you need.',
    icon: 'az az-chart-line',
    parent: GUIDES
  },
  {
    href: TEMPLATES,
    title: 'Templates',
    description: 'Ready-made projects that deploy in one step, with CI/CD already wired up.',
    icon: 'az az-layout-grid',
    parent: GUIDES
  },
  {
    href: `${TEMPLATES}/react`,
    title: 'React',
    description: 'A single-page React app, built and served as static files.',
    icon: 'az-color az-react',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/next-js`,
    title: 'Next.js',
    description: 'A Next.js app with static pages and server routes running in functions.',
    icon: 'az-color az-nextjs',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/astro`,
    title: 'Astro',
    description: 'A content site in Astro, rendered at build time.',
    icon: 'az-color az-astro',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/vue-js`,
    title: 'Vue.js',
    description: 'A Vue.js app built with Vite and served as static files.',
    icon: 'az-color az-vue',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/angular`,
    title: 'Angular',
    description: 'An Angular app built for production and served as static files.',
    icon: 'az-color az-angular',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/gatsby-blog`,
    title: 'Gatsby Blog',
    description: 'A Markdown blog in Gatsby, rebuilt on every push.',
    icon: 'az az-gatsby',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/hono`,
    title: 'Hono',
    description: 'An HTTP API in Hono, running as a function.',
    icon: 'az az-hono',
    parent: TEMPLATES
  },
  {
    href: `${TEMPLATES}/hugo`,
    title: 'Hugo',
    description: 'A static site in Hugo, built in seconds.',
    icon: 'az az-hugo',
    parent: TEMPLATES
  },
  {
    href: '/docs/customer-use-cases',
    title: 'Customer use cases',
    description: 'Validated designs that show how Azion products combine to solve each use case.',
    icon: 'az az-sitemap',
    parent: GUIDES
  },
  {
    href: REFERENCE,
    title: 'Reference',
    description: 'Every Azion product, its settings and its limits, one page each.',
    icon: 'az az-book'
  },
  {
    href: '/docs/workloads',
    title: 'Workloads',
    description:
      'A workload ties your domains to the firewall and the application that answer them.',
    icon: 'az az-globe',
    parent: REFERENCE
  },
  {
    href: APPLICATIONS,
    title: 'Applications',
    description:
      'Route requests to your origins, cache responses, and run code with the rules of an Application.',
    icon: 'az az-layout-grid',
    parent: REFERENCE
  },
  {
    href: `${APPLICATIONS}/quickstart`,
    title: 'Quickstart',
    description: 'Create an application, add a rule and send it traffic.',
    icon: 'az az-box',
    parent: APPLICATIONS
  },
  {
    href: `${APPLICATIONS}/cache`,
    title: 'Cache',
    description: 'Cache policies, their time to live and how to purge what you cached.',
    icon: 'az az-gauge',
    parent: APPLICATIONS
  },
  {
    href: `${APPLICATIONS}/rules-engine`,
    title: 'Rules Engine',
    description: 'Criteria and behaviors, evaluated in order on every request and response.',
    icon: 'az az-list-check',
    parent: APPLICATIONS
  },
  {
    href: `${REFERENCE}/applications`,
    title: 'Applications API',
    description: 'The API v4 endpoints that create and change applications and their rules.',
    icon: 'az az-azion-api',
    parent: REFERENCE
  },
  {
    href: FUNCTIONS,
    title: 'Functions',
    description: 'Serverless code that runs close to your users, on the request or the response.',
    icon: 'az az-code',
    parent: REFERENCE
  },
  {
    href: `${FUNCTIONS}/getting-started`,
    title: 'Getting started',
    description:
      'Create a function, instantiate it in an application, and verify the response from the edge.',
    icon: 'az az-box',
    parent: FUNCTIONS
  },
  {
    href: `${FUNCTIONS}/limits`,
    title: 'Limits',
    description: 'Memory, run time and request size for every function instance.',
    icon: 'az az-gauge',
    parent: FUNCTIONS
  },
  {
    href: '/docs/frameworks-compatibility',
    title: 'Frameworks compatibility',
    description: 'Which frameworks build and run on Azion, and the presets the CLI picks for them.',
    icon: 'az az-layout-grid',
    parent: REFERENCE
  },
  {
    href: '/docs/ddos-protection',
    title: 'DDoS Protection',
    description: 'Network and application layer protection that is on for every workload.',
    icon: 'az az-shield',
    parent: REFERENCE
  },
  {
    href: '/docs/waf-rule-sets',
    title: 'WAF Rule Sets',
    description: 'The threat families a WAF rule set inspects, and its sensitivity levels.',
    icon: 'az az-filter',
    parent: REFERENCE
  },
  {
    href: '/docs/bot-manager',
    title: 'Bot Manager',
    description: 'How a request gets its bot score, and the actions you take on it.',
    icon: 'az az-microchip',
    parent: REFERENCE
  },
  {
    href: COMPLIANCE,
    title: 'Compliance',
    description: 'The certifications and controls behind your compliance work on Azion.',
    icon: 'az az-verified'
  },
  {
    href: `${COMPLIANCE}/shared-responsibility-model`,
    title: 'Shared Responsibility Model',
    description: 'What Azion covers, and what stays yours.',
    icon: 'az az-verified',
    parent: COMPLIANCE
  },
  {
    href: `${COMPLIANCE}/governance-risk-and-compliance`,
    title: 'Governance, Risk and Compliance',
    description: 'The tools and certifications behind your compliance work.',
    icon: 'az az-id-card',
    parent: COMPLIANCE
  },
  {
    href: `${COMPLIANCE}/pci-dss-compliance`,
    title: 'PCI DSS compliance',
    description: 'PCI DSS 4.0 Level 1, and what it covers for cardholder data.',
    icon: 'az az-wallet',
    parent: COMPLIANCE
  },
  {
    href: `${COMPLIANCE}/soc-compliance`,
    title: 'SOC compliance',
    description: 'SOC 2 Type 2 and SOC 3 reports, twice a year.',
    icon: 'az az-lock',
    parent: COMPLIANCE
  },
  {
    href: `${COMPLIANCE}/activity-history`,
    title: 'Activity History',
    description: 'The audit trail: who changed what, and when.',
    icon: 'az az-history',
    parent: COMPLIANCE
  },
  {
    href: `${COMPLIANCE}/security-response-team`,
    title: 'Security Response Team',
    description: 'Azion security specialists to analyze threats and investigate attacks.',
    icon: 'az az-users',
    parent: COMPLIANCE
  },
  {
    href: DEV_TOOLS,
    title: 'Dev tools',
    description: 'The CLI, the MCP server and the setup for the coding agent you already use.',
    icon: 'az az-desktop'
  },
  {
    href: `${DEV_TOOLS}/cli`,
    title: 'Azion CLI',
    description:
      'Stay in the terminal: link a project, run it locally, and deploy with a single binary.',
    icon: 'az az-azion-cli',
    parent: DEV_TOOLS
  },
  {
    href: `${DEV_TOOLS}/mcp`,
    title: 'MCP server',
    description:
      'Give an AI assistant the Azion docs and your account over the Model Context Protocol.',
    icon: 'az az-microchip-ai',
    parent: DEV_TOOLS
  },
  {
    href: AGENT_SETUP,
    title: 'Agent setup',
    description:
      'Connect your coding agent to the Azion docs and CLI, and compare the agents side by side.',
    icon: 'az az-microchip-ai',
    parent: DEV_TOOLS
  },
  {
    href: `${AGENT_SETUP}/claude-code`,
    title: 'Claude Code',
    description: 'Terminal agent that reads your codebase, runs commands and edits files.',
    icon: 'az az-claude',
    parent: AGENT_SETUP
  },
  {
    href: `${AGENT_SETUP}/cursor`,
    title: 'Cursor',
    description:
      'AI-first IDE with multi-file edits and background agents. Azion plugs into its MCP settings.',
    icon: 'az az-cursor',
    parent: AGENT_SETUP
  },
  {
    href: `${AGENT_SETUP}/github-copilot`,
    title: 'GitHub Copilot',
    description:
      'Agent mode inside your editor, with workspace context and pull-request integration.',
    icon: 'az az-github',
    parent: AGENT_SETUP
  },
  {
    href: `${AGENT_SETUP}/devin-desktop`,
    title: 'Devin Desktop',
    description:
      'Agentic IDE from Cognition, formerly Windsurf. Azion goes in your user mcp_config.json.',
    icon: 'az-color az-devin',
    parent: AGENT_SETUP
  },
  {
    href: `${AGENT_SETUP}/codex`,
    title: 'Codex',
    description: 'Terminal agent that runs commands in a sandbox and reads AGENTS.md natively.',
    icon: 'az az-code',
    parent: AGENT_SETUP
  },
  {
    href: `${AGENT_SETUP}/gemini-cli`,
    title: 'Gemini CLI',
    description:
      'Open source terminal agent with a free tier. Declare Azion once in settings.json.',
    icon: 'az az-gemini',
    parent: AGENT_SETUP
  },
  {
    href: `${AGENT_SETUP}/opencode`,
    title: 'OpenCode',
    description:
      'Open source, provider-agnostic terminal agent. Azion is one entry in its MCP block.',
    icon: 'az az-desktop',
    parent: AGENT_SETUP
  },
  {
    href: '/docs/release-notes',
    title: 'Release notes',
    description: 'What changed in Azion products, as it ships.',
    icon: 'az az-megaphone'
  },
  {
    href: '/docs/style-guide',
    title: 'Style guide',
    description: 'How Azion writes documentation: voice, structure, and conventions.',
    icon: 'az az-pencil'
  }
]
