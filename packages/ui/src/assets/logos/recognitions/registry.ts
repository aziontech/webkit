import type { Client } from '../clients/registry'
import forresterLight from './forrester-extended-color.svg'
import forrester from './forrester-extended-reversed.svg'
import frostAndSullivanLight from './frost-and-sullivan-extended-color.svg'
import frostAndSullivan from './frost-and-sullivan-extended-reversed.svg'
import g2 from './g2-symbol-color.svg'
import gartnerLight from './gartner-extended-color.svg'
import gartner from './gartner-extended-reversed.svg'
import gigaomLight from './gigaom-extended-color.svg'
import gigaom from './gigaom-extended-reversed.svg'
import { RECOGNITION_NAMES, type RecognitionName } from './names'

export { isRecognitionName, RECOGNITION_NAMES, type RecognitionName } from './names'

/** Who grants the recognition: an analyst firm, or a review site and its badges. */
export type RecognitionKind = 'analyst' | 'review'

export interface Recognition extends Pick<Client, 'logoLight' | 'artwork'> {
  /** Registry name, the same name `Marquee` and the brand-mark catalog use. */
  name: RecognitionName
  /** Display name, used as the alternative text of the logo. */
  label: string
  /** Who grants it. */
  kind: RecognitionKind
  /** Logo for the dark theme, or both themes without `logoLight`; empty until the file ships. */
  logo: string
}

const entry = (
  name: RecognitionName,
  kind: RecognitionKind,
  art: Pick<Recognition, 'logo' | 'logoLight' | 'artwork'>
): Recognition => ({ name, label: RECOGNITION_NAMES[name], kind, ...art })

export const RECOGNITIONS: Recognition[] = [
  entry('forrester', 'analyst', { logo: forrester, logoLight: forresterLight }),
  entry('frost-and-sullivan', 'analyst', {
    logo: frostAndSullivan,
    logoLight: frostAndSullivanLight
  }),
  entry('gartner', 'analyst', { logo: gartner, logoLight: gartnerLight }),
  entry('gigaom', 'analyst', { logo: gigaom, logoLight: gigaomLight }),
  entry('g2', 'review', { logo: g2, artwork: 'color' }),
  entry('g2-leader', 'review', { logo: '' }),
  entry('g2-high-performer', 'review', { logo: '' })
]

export const recognition = (name: string): Recognition | null =>
  RECOGNITIONS.find((item) => item.name === name) ?? null
