import { onScopeDispose, reactive } from 'vue'

import { sampleMembers } from './account-mfa-settings.sample'
import type { MfaSettingsMember } from './account-mfa-settings.vue'

interface SampleMfaPage {
  members: MfaSettingsMember[]
  required: boolean
  resetting: boolean
  requiring: boolean
  relaxing: boolean
}

export function useSampleMfaSettings(required = false) {
  const page = reactive<SampleMfaPage>({
    members: sampleMembers,
    required,
    resetting: false,
    requiring: false,
    relaxing: false
  })
  let timer: ReturnType<typeof setTimeout> | undefined

  const answer = (busy: 'resetting' | 'requiring' | 'relaxing', done: () => void) => {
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

  const requireAll = () =>
    answer('requiring', () => {
      page.required = true
    })

  const relax = () =>
    answer('relaxing', () => {
      page.required = false
    })

  onScopeDispose(() => clearTimeout(timer))

  return { page, on: { reset, require: requireAll, relax } }
}
