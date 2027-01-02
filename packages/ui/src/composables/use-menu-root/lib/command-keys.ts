const MODIFIERS: [RegExp, string][] = [
  [/^(⌘|mod|cmd|command|meta)$/i, 'meta'],
  [/^(⌃|ctrl|control)$/i, 'ctrl'],
  [/^(⇧|shift)$/i, 'shift'],
  [/^(⌥|alt|option|opt)$/i, 'alt']
]

const modifier = (token: string) => MODIFIERS.find(([pattern]) => pattern.test(token))?.[1]

function commandKeyList(command: string): string[] {
  const keys: string[] = []
  for (const part of command.replace(/\+\+$/, '+plus').split('+')) {
    let rest = part.trim()
    while (rest.length > 1 && modifier(rest[0]!)) {
      keys.push(modifier(rest[0]!)!)
      rest = rest.slice(1)
    }
    if (rest) keys.push(modifier(rest) ?? (rest === 'plus' ? '+' : rest))
  }
  return keys
}

export const isMac = (): boolean => /mac|iphone|ipad/i.test(globalThis.navigator?.platform ?? '')

export function shortcutLabel(command: string, mac: boolean): string {
  const glyphs: Record<string, string> = mac
    ? { meta: '⌘', ctrl: '⌃', alt: '⌥', shift: '⇧' }
    : { meta: 'Ctrl', ctrl: 'Ctrl', alt: 'Alt', shift: '⇧' }
  return commandKeyList(command)
    .map((key) => glyphs[key] ?? key.toUpperCase())
    .join(mac ? '' : ' ')
}

export function commandShortcutKeys(command: string): string {
  const keys = commandKeyList(command)
  const order = ['meta', 'ctrl', 'alt', 'shift']
  const modifiers = order.filter((name) => keys.includes(name))
  const key = keys.filter((name) => !order.includes(name)).join('')
  return key ? [...modifiers, key.toLowerCase()].join('+') : ''
}
