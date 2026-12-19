import { reactive, watch } from 'vue'

export type ThemeSetting = 'system' | 'dark' | 'light'

export const PACKAGE_MANAGERS = ['pnpm', 'npm', 'yarn', 'bun'] as const
export type PackageManager = (typeof PACKAGE_MANAGERS)[number]

const isPackageManager = (value: unknown): value is PackageManager =>
  PACKAGE_MANAGERS.includes(value as PackageManager)

export const settings = reactive({
  theme: 'system' as ThemeSetting,
  locale: 'en',
  dir: 'ltr' as 'ltr' | 'rtl',
  shortcuts: true,
  packageManager: 'pnpm' as PackageManager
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
  const locale = overrides?.get('lang')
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

export function restorePackageManager() {
  const stored = read('package-manager')
  if (isPackageManager(stored)) settings.packageManager = stored
}

export function setPackageManager(value: unknown) {
  if (!isPackageManager(value)) return
  settings.packageManager = value
  write('package-manager', value)
}

export function syncPackageManager(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY + 'package-manager' && isPackageManager(event.newValue))
      settings.packageManager = event.newValue
  }
  globalThis.addEventListener?.('storage', onStorage)
  return () => globalThis.removeEventListener?.('storage', onStorage)
}

export function persistSettings() {
  watch(
    () => ({ ...settings }),
    (value) => {
      write('theme', value.theme)
      write('dir', value.dir)
      write('shortcuts', value.shortcuts ? 'on' : 'off')
      applyTheme(value.theme)
    }
  )
}
