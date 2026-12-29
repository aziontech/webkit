import { onScopeDispose, reactive } from 'vue'

import { sampleMembers } from './account-mfa-settings.sample'
import type { MfaSettingsMember } from './account-mfa-settings.vue'

interface SampleMfaPage {
  members: MfaSettingsMember[]
  required: boolean
  resetting: boolean
  relaxing: boolean
}

export function useSampleMfaSettings(required = false) {
  const page = reactive<SampleMfaPage>({
    members: sampleMembers,
    required,
    resetting: false,
    relaxing: false
  })
  let timer: ReturnType<typeof setTimeout> | undefined

  const answer = (busy: 'resetting' | 'relaxing', done: () => void) => {
    page[busy] = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      done()
      page[busy] = false
    }, 700)
  }

  const reset = (_event: MouseEvent, member: MfaSettingsMember) =>
    answer('resetting', () => {
      page.members = page.members.map((item) =>
        item.id === member.id ? { ...item, enabled: false, method: '', since: null } : item
      )
    })

  const relax = () =>
    answer('relaxing', () => {
      page.required = false
    })

  const setRequired = (value: boolean) => {
    page.required = value
  }

  onScopeDispose(() => clearTimeout(timer))

  return { page, on: { reset, relax, 'update:required': setRequired } }
}
