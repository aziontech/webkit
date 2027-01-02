import type { ProfileSourceControl } from './settings-form.profile-account'

export const defaultSourceControls: ProfileSourceControl[] = [
  {
    key: 'github',
    name: 'GitHub',
    href: '/settings/credentials?provider=github',
    icon: 'az az-github',
    tag: '',
    description: 'Connect GitHub to build and deploy from its repositories.',
    action: 'Connect'
  },
  {
    key: 'gitlab',
    name: 'GitLab',
    href: '/settings/credentials?provider=gitlab',
    icon: 'az-color az-gitlab',
    tag: '',
    description: 'Connect GitLab to build and deploy from its repositories.',
    action: 'Connect'
  },
  {
    key: 'bitbucket',
    name: 'Bitbucket',
    href: '/settings/credentials?provider=bitbucket',
    icon: 'az-color az-bitbucket',
    tag: '',
    description: 'Connect Bitbucket to build and deploy from its repositories.',
    action: 'Connect'
  }
]
