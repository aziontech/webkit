import type { SelectOptionItem } from '@aziontech/ui/select'

import type { DeployFormSetting } from './create-deploy-template.types'

const BUILD_PRESETS: SelectOptionItem[] = [
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'next' },
  { label: 'Vite', value: 'vite' },
  { label: 'Astro', value: 'astro' },
  { label: 'Static files', value: 'static' }
]

const BUILD_SETTINGS: DeployFormSetting[] = [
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

export const DEPLOY_TEMPLATE_COPY = {
  emptyTitle: 'Nothing to deploy yet',
  emptyDescription: 'Select a template, a repository or a folder, and it deploys from here.',
  headerLabel: 'Console',
  back: 'Back to Creation Center',
  home: 'Azion home',
  account: 'Account settings',
  crumb: 'Start from a template',
  cloningFrom: (provider: string) => `Cloning from ${provider}`,
  connectTitle: 'Connect a Git provider',
  connectDescription: (template: string, service: string) =>
    service
      ? `${template} is cloned into a repository in your account, then deployed to ${service} on every push.`
      : `${template} is cloned into a repository in your account, then deployed from it on every push.`,
  connectGithub: 'Continue with GitHub',
  skipGit: 'Continue without Git',
  manageProviders: 'Manage connected providers',
  browseTemplates: 'Browse templates',

  headingTitle: 'Deploy your project',
  headingOnce:
    'These files deploy once. Connect a Git provider later to ship every push automatically.',
  headingPush: 'This repository deploys on every push, automatically.',

  presets: BUILD_PRESETS,
  buildFields: BUILD_SETTINGS,
  presetLabel: 'Build preset',
  presetPlaceholder: 'Select a preset',
  presetNone:
    'Nothing here names a framework. Pick one to build the project, or leave it empty to serve the files as they are.',
  presetDetected: 'Detected from your project. Change it if it is wrong.',
  presetPicked: 'The project is built with this preset.',

  scopeLabel: 'Scope',
  scopePlaceholder: 'Select a scope',
  publicRepoName: 'Public repository name',
  privateRepoName: 'Private repository name',
  repoNamePlaceholder: 'my-repository',
  repoNameRequired: 'Repository name is required.',
  fieldRequired: (label: string) => `${label} is required.`,
  publicLabel: 'Public repository',
  publicOn: 'Anyone can see the code. Turn it off to keep the repository private.',
  publicOff: 'Only people you give access can see the code.',
  settingsLoading: 'Loading the template settings.',
  templateSettings: 'Template settings',
  buildSettings: 'Build and output settings',
  environmentVariables: 'Environment variables',
  variablesNote: (template: string) => `These values are passed to the build of ${template}.`,
  deploy: 'Deploy',
  shortcutGroup: 'Page',

  variableKey: 'Key',
  variableValue: 'Value',
  showValue: 'Show value',
  hideValue: 'Hide value',
  secretLabel: 'Secret',
  secretKept: 'The template keeps this value secret.',
  secretPlain: 'The template stores this value as plain text.',

  whereTitle: 'Where it runs',
  whereDescription: 'Select the service that serves the project. Each deploy goes live on it.',
  searchServices: 'Search services',
  servicesLabel: 'Services',
  newService: 'New service',
  newServicePlaceholder: 'my-service',
  backLabel: 'Back',
  continueLabel: 'Continue',
  moreServices: (count: number) => `${count} more. Type to narrow the list.`,
  noServices: 'No services yet. Create one, or continue without a service.',
  noServiceMatch: (query: string) => `No service matches “${query}”.`,
  createService: 'Create service',
  skipService: 'Continue without a service',

  addsTo: 'Adds to',
  installTitle: 'Configure origin proxy',
  installDescription:
    'An integration template adds records and a rule to a service you already run. Nothing is cloned and nothing builds.',
  thisFieldRequired: 'This field is required.',
  whatGetsAdded: 'What gets added',
  landsOn: (service: string) =>
    `These land on ${service || 'the service'}. The rule opens in its rules for you to save.`,
  records: 'Records',
  originRecord: 'Origin',
  originPointsTo: 'points to',
  originNotSet: 'not set yet',
  ruleName: 'Proxy every path',
  ruleDescription: (origin: string) => `Fetches every request through ${origin}.`,
  requestPhase: 'Request Phase',
  behaviorsLabel: 'Behaviors',
  behaviorSetOrigin: 'Set origin',
  behaviorRequestHeader: 'Add request header',
  behaviorDeliver: 'Deliver',
  addTo: (service: string) => (service ? `Add to ${service}` : 'Add to the service'),

  uploadCrumb: 'Upload a project',
  projectName: 'Project name',
  projectNamePlaceholder: 'my-project',
  projectFiles: 'Project files',
  fileCount: (count: string, total: number) => `${count} ${total === 1 ? 'file' : 'files'}`,
  filesIn: (folder: string) => `Files in ${folder}`,
  moreFiles: (count: string) => `and ${count} more`,
  rootLabel: 'Root (/)',
  rootPlaceholder: 'Select a file',
  rootDescription: "No index.html was found, so pick the file served at your site's root."
}

export type DeployTemplateCopy = typeof DEPLOY_TEMPLATE_COPY
