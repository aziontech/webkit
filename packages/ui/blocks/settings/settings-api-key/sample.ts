import type { SettingsApiKeyGroup, SettingsApiKeySavedKey } from './settings-api-key.vue'

export const sampleGroups: SettingsApiKeyGroup[] = [
  {
    key: 'ai',
    title: 'AI models',
    description: 'Models your agents and AI features call with your own account.',
    providers: [
      {
        value: 'openai',
        label: 'OpenAI',
        description: 'GPT models for the Agent, chat and code suggestions.',
        icon: 'az-color az-openai'
      },
      {
        value: 'anthropic',
        label: 'Anthropic',
        description: 'Claude models for the Agent and long-context tasks.',
        icon: 'az-color az-claude'
      },
      {
        value: 'gemini',
        label: 'Google Gemini',
        description: 'Gemini models for multimodal prompts and embeddings.',
        icon: 'az-color az-gemini'
      },
      {
        value: 'mistral',
        label: 'Mistral',
        description: 'Open-weight models for fast, low-cost completions.',
        icon: 'az-color az-mistral'
      }
    ]
  },
  {
    key: 'source',
    title: 'Source control',
    description: 'Import repositories and start a build on every push.',
    providers: [
      {
        value: 'github',
        label: 'GitHub',
        description: 'Repositories, pull request previews and commit status.',
        icon: 'az-color az-github'
      },
      {
        value: 'gitlab',
        label: 'GitLab',
        description: 'Projects and merge request previews from GitLab.',
        icon: 'az-color az-gitlab'
      },
      {
        value: 'bitbucket',
        label: 'Bitbucket',
        description: 'Repositories and pipelines from Bitbucket Cloud.',
        icon: 'az-color az-bitbucket'
      }
    ]
  },
  {
    key: 'observability',
    title: 'Observability',
    description: 'Send logs, metrics and alerts to the tools your team watches.',
    providers: [
      {
        value: 'datadog',
        label: 'Datadog',
        description: 'Stream request logs and edge metrics.',
        icon: 'az-color az-datadog'
      },
      {
        value: 'sentry',
        label: 'Sentry',
        description: 'Report Functions errors with their stack traces.',
        icon: 'az-color az-sentry'
      },
      {
        value: 'pagerduty',
        label: 'PagerDuty',
        description: 'Open incidents when an alert fires.',
        icon: 'az-color az-pagerduty'
      }
    ]
  }
]

export const sampleSavedKeys: SettingsApiKeySavedKey[] = [
  { provider: 'openai', masked: '••••7c2e', addedAt: '2026-11-18T14:20:00Z', status: 'success' },
  { provider: 'anthropic', masked: '••••a91d', addedAt: '2026-10-02T09:05:00Z', status: 'error' },
  { provider: 'github', masked: '••••3f9a', addedAt: '2026-09-27T17:42:00Z', status: 'success' },
  { provider: 'datadog', masked: '••••51b0', addedAt: '2026-12-01T11:10:00Z', status: 'pending' }
]
