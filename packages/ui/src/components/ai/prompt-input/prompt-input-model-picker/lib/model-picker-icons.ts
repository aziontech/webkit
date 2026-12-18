import type { PromptInputMenuOption } from '../../types'

export function iconOf(
  option: PromptInputMenuOption,
  providers: Map<string, PromptInputMenuOption>
): string {
  return option.icon || (option.provider ? (providers.get(option.provider)?.icon ?? '') : '')
}

function hasOwnColour(icon: string): boolean {
  return icon.split(' ').some((name) => name === 'az-color' || name.startsWith('text-'))
}

export function iconClassOf(icon: string, tone: string): string {
  return hasOwnColour(icon) ? `${icon} shrink-0` : `${icon} shrink-0 ${tone}`
}
