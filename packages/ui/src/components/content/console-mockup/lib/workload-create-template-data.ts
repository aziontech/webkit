import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { DeploymentStep } from './deployment-steps'
import {
  CREATE_TEMPLATE_APP_NAME,
  CREATE_TEMPLATE_DOMAIN,
  CREATE_TEMPLATE_LOGS
} from './sample-deployment-logs'
import { formatSampleAgo } from './sample-time'
import { TEMPLATE_NAMES } from './sample-values'

export { CREATE_TEMPLATE_APP_NAME, CREATE_TEMPLATE_DOMAIN }

type Translate = UseTranslateReturn['t']

export type WorkloadCreateTemplateStage = 'home' | 'templates' | 'configure' | 'deploying' | 'live'

const TRAIL = ' › '

export const createTemplateTitles = (
  t: Translate
): Record<WorkloadCreateTemplateStage, string> => ({
  home: t('consoleMockup.overview'),
  templates: [t('consoleMockup.overview'), t('consoleMockup.startFromTemplate')].join(TRAIL),
  configure: [t('consoleMockup.startFromTemplate'), TEMPLATE_NAMES.javascript].join(TRAIL),
  deploying: [t('consoleMockup.deployments'), CREATE_TEMPLATE_APP_NAME].join(TRAIL),
  live: t('consoleMockup.workloadTitle', { workload: CREATE_TEMPLATE_APP_NAME })
})

export const CREATE_TEMPLATE_RAILS: Record<WorkloadCreateTemplateStage, string> = {
  home: 'overview',
  templates: 'overview',
  configure: 'overview',
  deploying: 'deployments',
  live: 'workloads'
}

const DARK_INK = '[[data-theme=dark]_&]:invert'

export const createTemplateTemplates = (t: Translate) => [
  {
    key: 'javascript',
    title: TEMPLATE_NAMES.javascript,
    description: t('consoleMockup.templateJavascriptDescription'),
    icon: 'az-color az-javascript',
    markClass: ''
  },
  {
    key: 'nextjs',
    title: TEMPLATE_NAMES.nextjs,
    description: t('consoleMockup.templateNextjsDescription'),
    icon: 'az-color az-nextjs',
    markClass: DARK_INK
  },
  {
    key: 'astro',
    title: TEMPLATE_NAMES.astro,
    description: t('consoleMockup.templateAstroDescription'),
    icon: 'az-color az-astro',
    markClass: ''
  },
  {
    key: 'hono',
    title: TEMPLATE_NAMES.hono,
    description: t('consoleMockup.templateHonoDescription'),
    icon: 'az-color az-hono',
    markClass: ''
  },
  {
    key: 'react',
    title: TEMPLATE_NAMES.react,
    description: t('consoleMockup.templateReactDescription'),
    icon: 'az-color az-react',
    markClass: ''
  },
  {
    key: 'vite',
    title: TEMPLATE_NAMES.vite,
    description: t('consoleMockup.templateViteDescription'),
    icon: 'az-color az-vite',
    markClass: ''
  }
]

export const createTemplateStats = (t: Translate) => [
  { label: t('consoleMockup.workloads'), value: '8', icon: 'az az-workloads' },
  { label: t('consoleMockup.requests'), value: '1.2M', icon: 'az az-chart-line' },
  { label: t('consoleMockup.deployments'), value: '23', icon: 'az az-deploy-pillar' }
]

export const createTemplateRecent = (locale: string) => [
  { name: 'storefront-prod', when: formatSampleAgo(locale, 2, 'minute') },
  { name: 'api-gateway', when: formatSampleAgo(locale, 1, 'hour') },
  { name: 'docs-site', when: formatSampleAgo(locale, 2, 'day') }
]

export const createTemplateSteps = (t: Translate): DeploymentStep[] => [
  {
    key: 'clone',
    title: t('consoleMockup.cloneTemplate'),
    description: t('consoleMockup.templateCloned', { template: TEMPLATE_NAMES.javascript }),
    duration: 3,
    logs: CREATE_TEMPLATE_LOGS.clone
  },
  {
    key: 'build',
    title: t('consoleMockup.build'),
    description: t('consoleMockup.functionBundled'),
    duration: 4,
    logs: CREATE_TEMPLATE_LOGS.build
  },
  {
    key: 'upload',
    title: t('consoleMockup.upload'),
    description: t('consoleMockup.sourceFilesUploaded'),
    duration: 3,
    logs: CREATE_TEMPLATE_LOGS.upload
  },
  {
    key: 'deploy',
    title: t('consoleMockup.publish'),
    description: t('consoleMockup.workloadApplicationDomainCreated'),
    duration: 4,
    logs: CREATE_TEMPLATE_LOGS.deploy
  }
]
