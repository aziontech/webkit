import { interactionUtilities } from '../../../theme/src/tokens/semantic/interaction.js'

const UTILITIES = Object.entries(interactionUtilities).map(([name, { apply }]) => [
  new RegExp(`(?<![\\w:-])${name}(?![\\w-])`, 'g'),
  apply.join(' ')
])

export function expandThemeUtilities(text) {
  let out = text
  for (const [pattern, classes] of UTILITIES) out = out.replace(pattern, classes)
  return out
}
