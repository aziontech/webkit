import { ref } from 'vue'

import {
  samplePaymentInformation,
  samplePaymentMethods,
  sampleSubscription
} from '../blocks/account-billing.sample'
import type {
  BillingPaymentInformation,
  BillingPaymentMethod,
  BillingSubscription
} from '../blocks/account-billing.vue'
import {
  sampleDefaults,
  sampleServices,
  sampleSettings
} from '../blocks/account-deployment-settings.sample'
import type {
  DeploymentSettingsDefaults,
  DeploymentSettingsService,
  DeploymentSettingsSetting
} from '../blocks/account-deployment-settings.vue'
import { sampleMembers } from '../blocks/account-mfa-settings.sample'
import type { MfaSettingsMember } from '../blocks/account-mfa-settings.vue'
import { sampleAccountUsers, sampleTeams } from '../blocks/account-team-permissions.sample'
import type { TeamPermissionsTeam } from '../blocks/account-team-permissions.vue'
import type { EditTeamRecord } from '../blocks/account-team-permissions-edit-team-page.vue'
import { sampleUsers } from '../blocks/account-users.sample'
import type { UsersUser } from '../blocks/account-users.vue'
import { sampleEnvironment } from '../blocks/detail-environment.sample'
import type { DetailEnvironmentRecord } from '../blocks/detail-environment.vue'
import { sampleSavedKeys } from '../blocks/settings-api-key.sample'
import type { SettingsApiKeySavedKey } from '../blocks/settings-api-key.vue'
import { sampleGeneralSettings } from '../blocks/settings-general.sample'
import type { GeneralSettings } from '../blocks/settings-general.vue'

export interface BillingRecords {
  subscription: BillingSubscription | null
  methods: BillingPaymentMethod[]
  information: BillingPaymentInformation
}

export const freeSubscription: BillingSubscription = {
  ...sampleSubscription,
  plan: 'Free',
  nextChargeAmount: 0
}

export const billing = ref<BillingRecords>({
  subscription: { ...freeSubscription },
  methods: samplePaymentMethods.map((method) => ({ ...method })),
  information: { ...samplePaymentInformation }
})

export const users = ref<UsersUser[]>(
  sampleUsers.map((user) => ({ ...user, teams: [...user.teams] }))
)

export const mfaMembers = ref<MfaSettingsMember[]>(sampleMembers.map((member) => ({ ...member })))

export const mfaRequired = ref(false)

export const deploymentSettings = ref<DeploymentSettingsSetting[]>(
  sampleSettings.map((item) => ({ ...item }))
)

export const deploymentServices = ref<DeploymentSettingsService[]>([...sampleServices])

export const deploymentDefaults = ref<DeploymentSettingsDefaults>({ ...sampleDefaults })

export const environment = ref<DetailEnvironmentRecord>({ ...sampleEnvironment })

export const environmentRemoved = ref(false)

export const generalSettings = ref<GeneralSettings>({ ...sampleGeneralSettings })

export const providerKeys = ref<SettingsApiKeySavedKey[]>(
  sampleSavedKeys.map((entry) => ({ ...entry }))
)

export const teams = ref<TeamPermissionsTeam[]>(
  sampleTeams.map((team) => ({ ...team, permissions: [...team.permissions] }))
)

export const teamUsers = sampleAccountUsers

export function findTeam(id: string): TeamPermissionsTeam | undefined {
  return teams.value.find((team) => team.id === id)
}

export function teamRecord(team: TeamPermissionsTeam): EditTeamRecord {
  return {
    name: team.name,
    description: team.description,
    active: team.status === 'Active',
    permissions: [...team.permissions],
    members: teamUsers.slice(0, team.members).map((user) => user.email)
  }
}

export function saveTeam(id: string, values: EditTeamRecord): void {
  teams.value = teams.value.map((team) =>
    team.id === id
      ? {
          ...team,
          name: values.name,
          description: values.description,
          permissions: [...values.permissions],
          members: values.members.length,
          status: values.active ? 'Active' : 'Inactive'
        }
      : team
  )
}

export function addTeam(values: Omit<EditTeamRecord, 'members'>): TeamPermissionsTeam {
  const team: TeamPermissionsTeam = {
    id: `team-${Date.now().toString(36)}`,
    name: values.name,
    description: values.description,
    permissions: [...values.permissions],
    members: 0,
    status: values.active ? 'Active' : 'Inactive'
  }
  teams.value = [team, ...teams.value]
  return team
}

export function removeTeam(id: string): void {
  teams.value = teams.value.filter((team) => team.id !== id)
}
