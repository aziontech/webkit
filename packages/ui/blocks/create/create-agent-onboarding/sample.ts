import type {
  CreateAgentOnboardingConnection,
  CreateAgentOnboardingToken
} from './create-agent-onboarding.vue'

export const sampleNow = '2026-11-10T12:00:00Z'

export const sampleUserName = 'Jane'

export const sampleToken: CreateAgentOnboardingToken = {
  name: 'claude-code-onboarding',
  value: 'azion_pt_7Qm2Xc9LkV4tB8nR1sYwE6hJ',
  expiresAt: '2027-02-08T12:00:00Z'
}

export const sampleConnection: CreateAgentOnboardingConnection = {
  status: 'connected',
  agent: 'claude-code',
  firstCall: 'search_docs',
  connectedAt: '2026-11-10T11:59:20Z'
}
