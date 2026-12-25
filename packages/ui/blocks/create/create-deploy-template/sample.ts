import type { SelectOptionItem } from '@aziontech/ui/select'

import type { DeployTemplateTemplate } from './create-deploy-template.vue'

export const sampleTemplate: DeployTemplateTemplate = {
  name: 'Nuxt E-commerce',
  description: 'Launch a Nuxt e-commerce or content app in a few steps.',
  icon: 'az-color az-nuxt',
  provider: 'GitHub',
  providerIcon: 'az az-github',
  scope: 'acme',
  path: 'templates/nuxt-ecommerce'
}

export const sampleAccount = 'name@example.com'

export const sampleImportedRepository: DeployTemplateTemplate = {
  name: 'acme-web',
  description: 'Import and deploy the acme-web repository from GitHub.',
  icon: 'az az-github',
  provider: 'GitHub',
  providerIcon: 'az az-github',
  scope: 'acme',
  path: 'acme-web',
  source: 'Importing from GitHub'
}

export const sampleUploadedProject: DeployTemplateTemplate = {
  name: 'acme-landing',
  description: 'Deploy this project straight from your machine.',
  icon: 'az az-folder'
}

/** One file of an uploaded project. */
export interface DeployUploadFile {
  /** The path inside the folder. */
  path: string
  /** Its size in bytes. */
  bytes: number
  /** Glyph class of its row; left out, a file. */
  glyph?: string
}

export const sampleUploadedFiles: DeployUploadFile[] = [
  { path: 'about.html', bytes: 4301, glyph: 'az az-code' },
  { path: 'pricing.html', bytes: 6963, glyph: 'az az-code' },
  { path: 'robots.txt', bytes: 68, glyph: 'az az-file' },
  { path: 'assets/app.js', bytes: 31744, glyph: 'az az-code' },
  { path: 'assets/logo.svg', bytes: 2150, glyph: 'az az-image' },
  { path: 'assets/styles.css', bytes: 12698, glyph: 'az az-palette' },
  { path: 'images/hero.webp', bytes: 188928, glyph: 'az az-image' }
]

export const sampleIntegrationService = 'service-01'

export const sampleIntegration: DeployTemplateTemplate = {
  name: 'Origin Proxy',
  description:
    'Front an origin you already run. The service receives the traffic and passes it on.',
  icon: 'az az-arrow-right-left'
}

/** One text setting of the deploy form. */
export interface DeployFormSetting {
  /** The key its value is kept under. */
  name: string
  /** The field label, also named in its required message. */
  label: string
  /** The field placeholder. */
  placeholder: string
  /** The guidance under the field. */
  description: string
  /** Deploy flags the field while it is empty. */
  required: boolean
  /** The value the field starts with. */
  defaultValue: string
}

/** One environment variable the template asks for. */
export interface DeployFormVariable {
  /** The key its value is kept under. */
  name: string
  /** The variable name, shown in the locked Key field. */
  variable: string
  /** The placeholder of the Value field. */
  placeholder: string
  /** Deploy flags the variable while its value is empty. */
  required: boolean
  /** The value is hidden until Show value is pressed. */
  secret: boolean
}

export const sampleScopes: SelectOptionItem[] = [
  { label: 'jane-doe', value: 'jane-doe', icon: 'az az-github' },
  { label: 'acme', value: 'acme', icon: 'az az-github' },
  { label: 'acme-templates', value: 'acme-templates', icon: 'az az-github' }
]

export const samplePresets: SelectOptionItem[] = [
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'next' },
  { label: 'Vite', value: 'vite' },
  { label: 'Astro', value: 'astro' },
  { label: 'Static files', value: 'static' }
]

export const sampleSettings: DeployFormSetting[] = [
  {
    name: 'storeDomain',
    label: 'Store domain',
    placeholder: 'https://shop.example.com',
    description: 'The domain your store answers on.',
    required: false,
    defaultValue: ''
  }
]

export const sampleBuildSettings: DeployFormSetting[] = [
  {
    name: 'rootDirectory',
    label: 'Root directory',
    placeholder: '/',
    description: "The folder that holds the project's package.json.",
    required: true,
    defaultValue: '/'
  },
  {
    name: 'installCommand',
    label: 'Install command',
    placeholder: 'npm install',
    description: "Installs the project's dependencies before the build runs.",
    required: true,
    defaultValue: 'npm install'
  }
]

export const sampleVariables: DeployFormVariable[] = [
  {
    name: 'storeAccessToken',
    variable: 'NUXT_STORE_ACCESS_TOKEN',
    placeholder: 'Access token',
    required: true,
    secret: true
  },
  {
    name: 'storeRevalidationSecret',
    variable: 'NUXT_STORE_REVALIDATION_SECRET',
    placeholder: 'Revalidation secret',
    required: false,
    secret: true
  }
]

/** One service the project can deploy to. */
export interface DeployTemplateService {
  /** The key the pick is kept under. */
  value: string
  /** The service name. */
  label: string
  /** The domain it serves. */
  description: string
}

export const sampleServices: DeployTemplateService[] = [
  { value: 'service-01', label: 'service-01', description: 'service-01.example.com' },
  { value: 'service-02', label: 'service-02', description: 'service-02.example.com' },
  { value: 'service-03', label: 'service-03', description: 'service-03.example.com' },
  { value: 'service-04', label: 'service-04', description: 'service-04.example.com' },
  { value: 'service-05', label: 'service-05', description: 'service-05.example.com' },
  { value: 'service-06', label: 'service-06', description: 'service-06.example.com' },
  { value: 'service-07', label: 'service-07', description: 'service-07.example.com' },
  { value: 'web-prod', label: 'web-prod', description: 'www.example.com' },
  { value: 'web-eu-prod', label: 'web-eu-prod', description: 'eu.example.com' },
  { value: 'stage-preview', label: 'stage-preview', description: '*-preview.example.com' },
  { value: 'campaign-landing', label: 'campaign-landing', description: 'campaign.example.com' },
  { value: 'docs-prod', label: 'docs-prod', description: 'docs.example.com' }
]

export const sampleIntegrationSettings: DeployFormSetting[] = [
  {
    name: 'originAddress',
    label: 'Origin address',
    placeholder: 'origin.example.com',
    description: 'The host requests are forwarded to. A hostname or an IP address.',
    required: true,
    defaultValue: ''
  },
  {
    name: 'hostHeader',
    label: 'Host header',
    placeholder: 'www.example.com',
    description:
      'Sent to the origin on every request. Leave it empty to pass the request host through.',
    required: false,
    defaultValue: ''
  }
]
