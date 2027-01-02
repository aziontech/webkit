import ellaGrantAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import dylanRossAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import chloeParkAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import finnWalshAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import avaWilsonAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import brianHughesAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'

import type { TeamPermissionsTeam } from './account-team-permissions.vue'
import type { EditTeamRecord, EditTeamUser } from './account-team-permissions-edit-team-page.vue'

export const sampleTeams: TeamPermissionsTeam[] = [
  {
    id: 'team-1',
    name: 'Administrators',
    description: 'Full access to the account',
    permissions: [
      'applications.view',
      'applications.edit',
      'domains.view',
      'domains.edit',
      'firewall.view',
      'firewall.edit',
      'certificates.view',
      'certificates.edit',
      'storage.view',
      'storage.edit',
      'metrics.view',
      'logs.view',
      'billing.view',
      'billing.edit',
      'users.view',
      'users.edit',
      'tokens.edit'
    ],
    members: 3,
    status: 'Active'
  },
  {
    id: 'team-2',
    name: 'Developers',
    description: 'Build and deploy applications',
    permissions: [
      'applications.view',
      'applications.edit',
      'domains.view',
      'storage.view',
      'storage.edit',
      'metrics.view',
      'logs.view'
    ],
    members: 12,
    status: 'Active'
  },
  {
    id: 'team-3',
    name: 'Security',
    description: 'Firewall rules and certificates',
    permissions: [
      'firewall.view',
      'firewall.edit',
      'certificates.view',
      'certificates.edit',
      'logs.view'
    ],
    members: 4,
    status: 'Active'
  },
  {
    id: 'team-4',
    name: 'Finance',
    description: 'Invoices and payment methods',
    permissions: ['billing.view', 'billing.edit'],
    members: 2,
    status: 'Active'
  },
  {
    id: 'team-5',
    name: 'Contractors',
    description: 'Read-only access for audits',
    permissions: ['applications.view', 'domains.view', 'metrics.view'],
    members: 0,
    status: 'Inactive'
  }
]

export const sampleAccountUsers: EditTeamUser[] = [
  { email: 'ava.wilson@example.com', name: 'Ava Wilson', avatar: avaWilsonAvatar },
  { email: 'brian.hughes@example.com', name: 'Brian Hughes', avatar: brianHughesAvatar },
  { email: 'chloe.park@example.com', name: 'Chloe Park', avatar: chloeParkAvatar },
  { email: 'dylan.ross@example.com', name: 'Dylan Ross', avatar: dylanRossAvatar },
  { email: 'ella.grant@example.com', name: 'Ella Grant', avatar: ellaGrantAvatar },
  { email: 'finn.walsh@example.com', name: 'Finn Walsh', avatar: finnWalshAvatar }
]

export const sampleEditedTeam: EditTeamRecord = {
  name: 'Developers',
  description: 'Builds and ships applications and their domains.',
  active: true,
  permissions: [
    'applications.view',
    'applications.edit',
    'domains.view',
    'domains.edit',
    'metrics.view',
    'logs.view'
  ],
  members: ['ava.wilson@example.com', 'brian.hughes@example.com', 'chloe.park@example.com']
}
