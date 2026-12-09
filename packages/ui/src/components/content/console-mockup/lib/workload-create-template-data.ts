import type { DeploymentStep } from './deployment-steps'

export type WorkloadCreateTemplateStage = 'home' | 'templates' | 'configure' | 'deploying' | 'live'

export const CREATE_TEMPLATE_APP_NAME = 'hello-world'
export const CREATE_TEMPLATE_DOMAIN = 'h3llo9wq2x.map.azionedge.net'

export const CREATE_TEMPLATE_TITLES: Record<WorkloadCreateTemplateStage, string> = {
  home: 'Overview',
  templates: 'Overview › Start from Template',
  configure: 'Start from Template › JavaScript Starter',
  deploying: 'Deployments › hello-world',
  live: 'Workloads › hello-world'
}

export const CREATE_TEMPLATE_RAILS: Record<WorkloadCreateTemplateStage, string> = {
  home: 'overview',
  templates: 'overview',
  configure: 'overview',
  deploying: 'deployments',
  live: 'workloads'
}

const DARK_INK = '[[data-theme=dark]_&]:invert'

export const CREATE_TEMPLATE_TEMPLATES = [
  {
    key: 'javascript',
    title: 'JavaScript Starter',
    description: 'A plain handler that answers Hello World.',
    icon: 'az-color az-javascript',
    markClass: ''
  },
  {
    key: 'nextjs',
    title: 'Next.js Boilerplate',
    description: 'A full-stack Next.js application.',
    icon: 'az-color az-nextjs',
    markClass: DARK_INK
  },
  {
    key: 'astro',
    title: 'Astro Static',
    description: 'A static site built with Astro.',
    icon: 'az-color az-astro',
    markClass: ''
  },
  {
    key: 'hono',
    title: 'Hono API',
    description: 'A small API on the Hono router.',
    icon: 'az-color az-hono',
    markClass: ''
  },
  {
    key: 'react',
    title: 'React Boilerplate',
    description: 'A single-page React application.',
    icon: 'az-color az-react',
    markClass: ''
  },
  {
    key: 'vite',
    title: 'Vite Starter',
    description: 'A Vite project, built on deploy.',
    icon: 'az-color az-vite',
    markClass: ''
  }
]

export const CREATE_TEMPLATE_STATS = [
  { label: 'Workloads', value: '8', icon: 'az az-workloads' },
  { label: 'Requests', value: '1.2M', icon: 'az az-chart-line' },
  { label: 'Deployments', value: '23', icon: 'az az-deploy-pillar' }
]

export const CREATE_TEMPLATE_RECENT = [
  { name: 'storefront-prod', when: '2 minutes ago' },
  { name: 'api-gateway', when: '1 hour ago' },
  { name: 'docs-site', when: '2 days ago' }
]

export const CREATE_TEMPLATE_STEPS: DeploymentStep[] = [
  {
    key: 'clone',
    title: 'Clone template',
    description: 'JavaScript Starter cloned',
    duration: 3,
    logs: [
      ['10:02:11', '[TASK] - #. Cloning template javascript-starter'],
      ['10:02:12', 'Receiving objects: 100% (14/14), 6.2 KiB'],
      ['10:02:13', '[TASK] - #. Template cloned successfully!', 'success']
    ]
  },
  {
    key: 'build',
    title: 'Build',
    description: 'Function bundled for the Azion Runtime',
    duration: 4,
    logs: [
      ['10:02:14', '[TASK] - # Building with preset javascript'],
      ['10:02:16', 'Bundled main.js into .edge/worker.js (3.1 KB)'],
      ['10:02:17', '[TASK] - # Build completed successfully', 'success']
    ]
  },
  {
    key: 'upload',
    title: 'Upload',
    description: 'Source files uploaded',
    duration: 3,
    logs: [
      ['10:02:18', '[TASK] - # Uploading source files'],
      ['10:02:20', '[TASK] - # Upload completed successfully!', 'success']
    ]
  },
  {
    key: 'deploy',
    title: 'Publish',
    description: 'Workload, application and domain created',
    duration: 4,
    logs: [
      ['10:02:21', `[TASK] - # Workload ${CREATE_TEMPLATE_APP_NAME} created`],
      ['10:02:23', `Domain: https://${CREATE_TEMPLATE_DOMAIN}`],
      ['10:02:24', '[TASK] - #. Your Application was deployed successfully', 'success']
    ]
  }
]
