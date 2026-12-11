import type { ApplicationSource } from './applications'

export interface GetStartedTab {
  label: string
  value: string
  language: string
  code: string
  fileName?: string
}

export interface GetStartedStep {
  title: string
  description: string
  tabs?: GetStartedTab[]
  action?: { label: string; icon: string; event: 'connect' | 'deployments' }
}

export interface GetStartedPath {
  label: string
  value: string
  steps: GetStartedStep[]
}

export interface GetStartedGuide {
  description: string
  paths: GetStartedPath[]
}

const installStep: GetStartedStep = {
  title: 'Install the CLI',
  description:
    'Install it globally. It builds with your framework preset and ships the build in one step.',
  tabs: [
    { label: 'npm', value: 'npm', language: 'bash', code: 'npm install -g platform-cli' },
    { label: 'yarn', value: 'yarn', language: 'bash', code: 'yarn global add platform-cli' },
    { label: 'pnpm', value: 'pnpm', language: 'bash', code: 'pnpm add -g platform-cli' },
    { label: 'brew', value: 'brew', language: 'bash', code: 'brew install platform-cli' }
  ]
}

const cliPath = (name: string): GetStartedPath => ({
  label: 'CLI',
  value: 'cli',
  steps: [
    installStep,
    {
      title: 'Link your project',
      description:
        'Authenticate, then link the local project to this application so every deploy lands on it.',
      tabs: [
        {
          label: 'Link',
          value: 'link',
          language: 'bash',
          code: `platform login\nplatform link \\\n  --name ${name}`
        }
      ]
    },
    {
      title: 'Deploy and visit your site',
      description:
        'Build and ship. The CLI prints the domain when it finishes, and sync reconciles platform.json with what the console shows.',
      tabs: [
        {
          label: 'Deploy',
          value: 'deploy',
          language: 'bash',
          code: 'platform deploy --auto --local\nplatform sync'
        }
      ]
    }
  ]
})

const actionsPath: GetStartedPath = {
  label: 'GitHub Actions',
  value: 'actions',
  steps: [
    {
      title: 'Store your personal token',
      description:
        'Create a personal token in Account settings and keep it as the repository secret the workflow authenticates with.',
      tabs: [
        {
          label: 'Secret',
          value: 'secret',
          language: 'bash',
          code: 'gh secret set \\\n  PLATFORM_TOKEN'
        }
      ]
    },
    {
      title: 'Add the deploy workflow',
      description:
        'One job that installs the CLI and deploys the build. Every push to the production branch runs it.',
      tabs: [
        {
          label: 'deploy.yml',
          value: 'workflow',
          fileName: '.github/workflows/deploy.yml',
          language: 'yaml',
          code: `on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm install -g platform-cli
      - run: platform login --token \${{ secrets.PLATFORM_TOKEN }}
      - run: platform deploy --auto --local`
        }
      ]
    },
    {
      title: 'Push to deploy',
      description:
        'Every push to the production branch builds and ships. The deployment lands on the Deployments tab as it runs.',
      tabs: [{ label: 'Push', value: 'push', language: 'bash', code: 'git push origin main' }]
    }
  ]
}

const gitPath: GetStartedPath = {
  label: 'Git',
  value: 'git',
  steps: [
    {
      title: 'Connect your repository',
      description:
        'Pick the repository this application builds from. Pushes to its production branch deploy to Production.',
      action: { label: 'Connect Git Repository', icon: 'az az-github', event: 'connect' }
    },
    {
      title: 'Check the build',
      description:
        'The framework preset fills the build command. Change it on the Build tab when your project needs another one.',
      tabs: [{ label: 'Build', value: 'build', language: 'bash', code: 'npm run build' }]
    },
    {
      title: 'Push to deploy',
      description:
        'Every push to the production branch builds a new version and ships it. Other branches get a preview.',
      tabs: [{ label: 'Push', value: 'push', language: 'bash', code: 'git push origin main' }]
    }
  ]
}

const uploadPath: GetStartedPath = {
  label: 'Upload',
  value: 'upload',
  steps: [
    {
      title: 'Build your project',
      description:
        'Run the build so the output folder holds exactly what the site serves: dist, build or out.',
      tabs: [{ label: 'Build', value: 'build', language: 'bash', code: 'npm run build' }]
    },
    {
      title: 'Drop the output folder',
      description:
        'Drag the folder anywhere on this page. Each upload becomes a new version, and the deploy drawer asks before it goes live.'
    },
    {
      title: 'Follow the deployment',
      description:
        'The new version shows on the Deployments tab while it builds, then serves Production.',
      action: { label: 'Open Deployments', icon: 'az az-cloud-upload', event: 'deployments' }
    }
  ]
}

export function getStartedGuide(source: ApplicationSource, name: string): GetStartedGuide | null {
  if (source === 'cli')
    return {
      description:
        'This application ships from the CLI. Deploy a new version from your machine, or let GitHub Actions run the same commands on every push.',
      paths: [cliPath(name), actionsPath]
    }
  if (source === 'drop')
    return {
      description:
        'This application was uploaded with Drop. Deploy the next version from the CLI, or let GitHub Actions run the same commands on every push.',
      paths: [cliPath(name), actionsPath]
    }
  if (source === 'platform')
    return {
      description:
        'Nothing is deployed yet. Pick how code reaches this application and follow the steps.',
      paths: [gitPath, cliPath(name), uploadPath]
    }
  return null
}
