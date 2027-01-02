import type { DeploySuccessCopy } from './create-deploy-success.deploy-success-copy'

const WORKFLOW_FILE = 'deploy.yml'

const packageTab = (manager: string, code: string) => ({
  label: manager,
  value: manager,
  language: 'bash',
  code
})

export const connectPaths = (copy: DeploySuccessCopy) => [
  { label: copy.pathCli, value: 'cli' },
  { label: copy.pathActions, value: 'actions' }
]

export const cliSteps = (copy: DeploySuccessCopy, name: string) => [
  {
    title: copy.installTitle,
    description: copy.installDescription,
    tabs: [
      packageTab('npm', 'npm install -g platform-cli'),
      packageTab('yarn', 'yarn global add platform-cli'),
      packageTab('pnpm', 'pnpm add -g platform-cli'),
      packageTab('brew', 'brew install platform-cli')
    ]
  },
  {
    title: copy.linkTitle,
    description: copy.linkDescription,
    tabs: [
      {
        label: copy.linkTab,
        value: 'link',
        language: 'bash',
        code: `platform login
platform link \\
  --name ${name}`
      }
    ]
  },
  {
    title: copy.deployTitle,
    description: copy.deployDescription,
    tabs: [
      {
        label: copy.deployTab,
        value: 'deploy',
        language: 'bash',
        code: `platform deploy --auto --local
platform sync`
      }
    ]
  }
]

export const actionsSteps = (copy: DeploySuccessCopy) => [
  {
    title: copy.tokenTitle,
    description: copy.tokenDescription,
    tabs: [
      {
        label: copy.tokenTab,
        value: 'secret',
        language: 'bash',
        code: `gh secret set \\
  PLATFORM_TOKEN`
      }
    ]
  },
  {
    title: copy.workflowTitle,
    description: copy.workflowDescription,
    tabs: [
      {
        label: WORKFLOW_FILE,
        value: 'workflow',
        fileName: `.github/workflows/${WORKFLOW_FILE}`,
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
    title: copy.pushTitle,
    description: copy.pushDescription,
    tabs: [{ label: copy.pushTab, value: 'push', language: 'bash', code: 'git push origin main' }]
  }
]
