import { reactive, watch } from 'vue'

export type ThemeSetting = 'system' | 'dark' | 'light'

export const settings = reactive({
  theme: 'system' as ThemeSetting,
  locale: 'en',
  dir: 'ltr' as 'ltr' | 'rtl',
  shortcuts: true
})

const KEY = 'azion-ui-docs:'

function read(name: string): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY + name) ?? null
  } catch {
    return null
  }
}

function write(name: string, value: string) {
  try {
    globalThis.localStorage?.setItem(KEY + name, value)
  } catch {}
}

export function resolvedTheme(theme: ThemeSetting): 'dark' | 'light' {
  if (theme !== 'system') return theme
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: ThemeSetting) {
  const root = globalThis.document?.documentElement
  if (!root) return
  const mode = resolvedTheme(theme)
  root.dataset.theme = mode
}

export function restoreSettings(overrides: URLSearchParams | null = null) {
  const theme = overrides?.get('theme') ?? read('theme')
  const locale = overrides?.get('lang') ?? read('locale')
  const dir = overrides?.get('dir') ?? read('dir')
  const shortcuts = overrides?.get('shortcuts') ?? read('shortcuts')
  if (theme === 'dark' || theme === 'light' || theme === 'system') settings.theme = theme
  if (locale && ['en', 'pt-BR', 'es'].includes(locale)) settings.locale = locale
  if (dir === 'ltr' || dir === 'rtl') settings.dir = dir
  if (shortcuts === 'on' || shortcuts === 'off') settings.shortcuts = shortcuts === 'on'
  applyTheme(settings.theme)
  const root = globalThis.document?.documentElement
  if (root) root.lang = settings.locale
}

export function persistSettings() {
  watch(
    () => ({ ...settings }),
    (value) => {
      write('theme', value.theme)
      write('locale', value.locale)
      write('dir', value.dir)
      write('shortcuts', value.shortcuts ? 'on' : 'off')
      applyTheme(value.theme)
      const root = globalThis.document?.documentElement
      if (root) root.lang = value.locale
    }
  )
}
