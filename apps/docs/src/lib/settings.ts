import { reactive, readonly, ref, watch } from 'vue'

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

const STORED = {
  theme: () => settings.theme,
  dir: () => settings.dir,
  shortcuts: () => (settings.shortcuts ? 'on' : 'off')
}
type StoredSetting = keyof typeof STORED

const changed = new Set<StoredSetting>()
let restoring = false

const isRestored = ref(false)
export const restored = readonly(isRestored)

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

const darkQuery = globalThis.matchMedia?.('(prefers-color-scheme: dark)')
const prefersDark = ref(darkQuery?.matches ?? false)
darkQuery?.addEventListener('change', (event) => (prefersDark.value = event.matches))

export function resolvedTheme(theme: ThemeSetting): 'dark' | 'light' {
  if (theme !== 'system') return theme
  return prefersDark.value ? 'dark' : 'light'
}

export function applyTheme(theme: ThemeSetting) {
  const root = globalThis.document?.documentElement
  if (!root) return
  const mode = resolvedTheme(theme)
  root.dataset.theme = mode
}

export function restoreSettings(overrides: URLSearchParams | null = null) {
  const saved = (name: StoredSetting) =>
    changed.has(name) ? null : (overrides?.get(name) ?? read(name))
  const theme = saved('theme')
  const locale = overrides?.get('lang')
  const dir = saved('dir')
  const shortcuts = saved('shortcuts')
  restoring = true
  if (theme === 'dark' || theme === 'light' || theme === 'system') settings.theme = theme
  if (locale && ['en', 'pt-BR', 'es'].includes(locale)) settings.locale = locale
  if (dir === 'ltr' || dir === 'rtl') settings.dir = dir
  if (shortcuts === 'on' || shortcuts === 'off') settings.shortcuts = shortcuts === 'on'
  restoring = false
  applyTheme(settings.theme)
  watch(prefersDark, () => applyTheme(settings.theme))
  const root = globalThis.document?.documentElement
  if (root) root.lang = settings.locale
  isRestored.value = true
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
  for (const name of Object.keys(STORED) as StoredSetting[])
    watch(
      STORED[name],
      (value) => {
        if (restoring) return
        changed.add(name)
        write(name, value)
        if (name === 'theme') applyTheme(settings.theme)
      },
      { flush: 'sync' }
    )
}
