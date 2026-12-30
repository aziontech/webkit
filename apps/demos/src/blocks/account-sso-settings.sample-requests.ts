import { onScopeDispose, reactive } from 'vue'

import { samplePage } from './account-sso-settings.sample'

export function useSampleSsoSettings(required = false) {
  const page = reactive({
    ...samplePage,
    required,
    saving: false,
    requiring: false,
    relaxing: false
  })
  let timer: ReturnType<typeof setTimeout> | undefined

  const answer = (busy: 'saving' | 'requiring' | 'relaxing', done: () => void) => {
    page[busy] = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      done()
      page[busy] = false
    }, 700)
  }

  const setRequired = (value: boolean) => () => {
    page.required = value
  }

  const save = () => answer('saving', setRequired(false))
  const requireAll = () => answer('requiring', setRequired(true))
  const relax = () => answer('relaxing', setRequired(false))

  onScopeDispose(() => clearTimeout(timer))

  return { page, on: { save, require: requireAll, relax } }
}
