import type { DocsLogoFile } from './types.ts'

export type LogoGround = 'dark' | 'light'

export type LogoDownload = {
  name: string
  href: string
  format: string
  size: string
  lockup: string
  ink: string
  ground: LogoGround
}

export type LogoLockup = { lockup: string; label: string; files: LogoDownload[] }

const LOCKUPS = ['default', 'reduced', 'extended', 'tagline']

const DOWNLOAD_LOCKUPS = ['default', 'reduced', 'extended']

const GROUND: Record<string, LogoGround> = {
  dark: 'light',
  light: 'dark',
  orange: 'dark',
  'orange-on-dark': 'dark',
  'orange-on-light': 'light'
}

const sentence = (kebab: string) => {
  const text = kebab.replaceAll('-', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const size = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`)

export function logoDownload(file: DocsLogoFile): LogoDownload | null {
  const match = file.name.match(/^azion-logo-([a-z]+)-([a-z-]+)\.([a-z0-9]+)$/)
  if (!match) return null
  const [, lockup = '', ink = '', extension = ''] = match
  const ground = GROUND[ink]
  if (!LOCKUPS.includes(lockup) || !ground) return null
  return {
    name: file.name,
    href: `/logos/${file.name}`,
    format: extension.toUpperCase(),
    size: size(file.bytes),
    lockup,
    ink: sentence(ink),
    ground
  }
}

export function logoLockups(files: DocsLogoFile[]): LogoLockup[] {
  const downloads = files.flatMap((file) => logoDownload(file) ?? [])
  return DOWNLOAD_LOCKUPS.map((lockup) => ({
    lockup,
    label: sentence(lockup),
    files: downloads.filter((file) => file.lockup === lockup)
  })).filter((group) => group.files.length > 0)
}
