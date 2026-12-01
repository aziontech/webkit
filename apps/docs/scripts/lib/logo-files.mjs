import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const LOGO_INKS = { orange: '#F3652B', dark: '#1E1E1E', light: '#F2F2F2' }

const LOCKUPS = [
  { name: 'default', drawing: 'default/default.vue' },
  { name: 'reduced', drawing: 'min/min.vue' },
  { name: 'extended', drawing: 'technologies/technologies.vue' },
  { name: 'tagline', drawing: 'tagline/tagline.vue' }
]

const inksFor = (hasText) =>
  hasText
    ? [
        { suffix: 'orange-on-dark', mark: LOGO_INKS.orange, text: LOGO_INKS.light },
        { suffix: 'orange-on-light', mark: LOGO_INKS.orange, text: LOGO_INKS.dark },
        { suffix: 'dark', mark: LOGO_INKS.dark, text: LOGO_INKS.dark },
        { suffix: 'light', mark: LOGO_INKS.light, text: LOGO_INKS.light }
      ]
    : [
        { suffix: 'orange', mark: LOGO_INKS.orange, text: LOGO_INKS.orange },
        { suffix: 'dark', mark: LOGO_INKS.dark, text: LOGO_INKS.dark },
        { suffix: 'light', mark: LOGO_INKS.light, text: LOGO_INKS.light }
      ]

const drawingOf = (source) => {
  const svg = /<svg[\s\S]*<\/svg>/.exec(source)?.[0]
  if (!svg) throw new Error('no svg element in drawing')
  return svg
    .replace(/\s*v-bind="\$attrs"/, '')
    .replace(/^ {2}/gm, '')
    .replace(/>\n\s*<title>[\s\S]*?<\/title>/, '>')
}

export function logoFiles(svgRoot) {
  const files = {}
  for (const lockup of LOCKUPS) {
    const svg = drawingOf(readFileSync(join(svgRoot, lockup.drawing), 'utf8'))
    for (const ink of inksFor(svg.includes('currentColor'))) {
      const body = svg
        .replace(/fill="#F3652B"/g, `fill="${ink.mark}"`)
        .replace(/fill="currentColor"/g, `fill="${ink.text}"`)
        .replace(/(<svg[^>]*?)\s*>/, '$1\n  role="img"\n>\n  <title>Azion</title>')
      files[`azion-logo-${lockup.name}-${ink.suffix}.svg`] = `${body}\n`
    }
  }
  return files
}
