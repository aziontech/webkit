import type { DeployTemplateTemplate } from '../blocks/create-deploy-template.vue'
import { sampleRepositories, sampleTemplates } from '../blocks/create-hub.sample'
import type { CreateHubRepository, CreateHubTemplate } from '../blocks/create-hub.vue'
import { sampleApplications, sampleWorkloads } from '../blocks/dashboard-home.sample'
import type { HomeDashboardResource } from '../blocks/dashboard-home.vue'

export function findTemplate(slug: unknown): CreateHubTemplate | undefined {
  return sampleTemplates
    .flatMap((section) => section.items)
    .find((item) => item.slug === String(slug))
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

export function repositoryToDeploy(repository: CreateHubRepository): DeployTemplateTemplate {
  return {
    name: repository.name,
    description: `Import and deploy the ${repository.name} repository from GitHub.`,
    icon: repository.icon,
    provider: 'GitHub',
    providerIcon: 'az az-github',
    scope: 'jane-doe',
    path: repository.name,
    source: 'Importing from GitHub'
  }
}

export function findProject(id: unknown): HomeDashboardResource | undefined {
  return [...sampleWorkloads, ...sampleApplications].find((project) => project.id === String(id))
}
