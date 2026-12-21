import { computed, ref, shallowRef } from 'vue'

import type { DeployTemplateTemplate } from '../blocks/create-deploy-template.vue'
import { sampleAccounts, sampleRepositories, sampleTemplates } from '../blocks/create-hub.sample'
import type {
  CreateHubAccount,
  CreateHubRepository,
  CreateHubTemplate
} from '../blocks/create-hub.vue'

const CONNECTED_AT_FIRST = 2

const connectedCount = ref(0)

export const githubAccounts = computed<CreateHubAccount[]>(() =>
  sampleAccounts.slice(0, connectedCount.value)
)

export const githubScope = ref('')

export function connectGithub() {
  connectedCount.value = Math.max(connectedCount.value, CONNECTED_AT_FIRST)
}

export function addGithubAccount(): CreateHubAccount | undefined {
  const added = sampleAccounts[connectedCount.value]
  if (added) connectedCount.value += 1
  return added
}

export function repositoriesOf(scope: string): CreateHubRepository[] {
  const owner = Math.max(
    0,
    sampleAccounts.findIndex((account) => account.value === scope)
  )
  return owner
    ? sampleRepositories.filter((_, index) => index % sampleAccounts.length === owner)
    : sampleRepositories
}

export const pickedFiles = shallowRef<File[]>([])

export function takePickedFiles(): File[] {
  const files = pickedFiles.value
  pickedFiles.value = []
  return files
}

export function projectNameOf(files: File[]): string {
  const [first] = files
  const folder = first?.webkitRelativePath.split('/')[0]
  const name = (folder || first?.name.replace(/\.[^.]+$/, '') || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return name || 'uploaded-project'
}

export function findTemplate(slug: unknown): CreateHubTemplate | undefined {
  return sampleTemplates
    .flatMap((section) => section.items)
    .find((item) => item.slug === String(slug))
}

const HUB_TEMPLATES: Record<string, string> = {
  'next-starter': 'next-boilerplate',
  'astro-blog': 'blog',
  'nuxt-store': 'nuxt-ecommerce',
  'angular-dashboard': 'angular-boilerplate',
  'hugo-docs': 'hugo-starter',
  'rest-api': 'api-service',
  'hello-function': 'javascript-starter',
  'ab-test': 'typescript-starter',
  'geo-redirect': 'javascript-starter'
}

export function hubTemplate(id: string): string {
  return HUB_TEMPLATES[id] ?? (id || 'nuxt-ecommerce')
}

export function findRepository(name: unknown): CreateHubRepository | undefined {
  return sampleRepositories.find((repository) => repository.name === String(name))
}

export function templateToDeploy(template: CreateHubTemplate): DeployTemplateTemplate {
  return {
    name: template.title,
    description: template.description,
    icon: template.icon,
    provider: 'GitHub',
    providerIcon: 'az az-github',
    scope: 'acme',
    path: `templates/${template.slug}`
  }
}

export function repositoryToDeploy(
  repository: CreateHubRepository,
  scope: string
): DeployTemplateTemplate {
  return {
    name: repository.name,
    description: `Import and deploy the ${repository.name} repository from GitHub.`,
    icon: repository.icon,
    provider: 'GitHub',
    providerIcon: 'az az-github',
    scope,
    path: repository.name,
    source: 'Importing from GitHub'
  }
}
