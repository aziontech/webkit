const STEP = '(?:7|8|9|10|11|12|14|16|18)'
const RAW_HEIGHT = new RegExp(
  `(?<![^\\s])((?:[^\\s:]+:)*)!?((?:min-)?h)-(?:${STEP}|\\(--size-${STEP}\\)|\\[(?:28|32|36|40|44|48|56|64|72)px\\])!?(?![^\\s])`,
  'g'
)
const ROW = /(?<![^\s])(?:[^\s]+:)?(?:inline-)?(?:flex|grid)(?![^\s])/
const ALIGNED = /(?<![^\s])(?:[^\s]+:)?items-(?:center|stretch|baseline|start|end)(?![^\s])/
const PICTURE = /object-(?:contain|cover)|(?<![\w-])w-auto(?![\w-])|bg-\(--bg-placeholder\)|aspect-/
const PICTURE_VARIANT = /\*:|\[&>/

const MUTED = /(?<![^\s])(?:[^\s]+:)?border-\(--border-(?:muted|mark)\)/
const FRAME = /(?<![^\s])(?:[^\s]+:)?border(?:-\(length:[^\s]+|-\[length:[^\s]+)?(?![^\s])/
const SIDE =
  /(?<![^\s])(?:[^\s]+:)?border-(?:[besxytlr]|inline|block)(?:-\S+)?(?![^\s])|(?<![\w-])divide-/

export function rawBoxHeights(text) {
  if (PICTURE.test(text)) return []
  const box = ROW.test(text) && ALIGNED.test(text)
  const found = []
  for (const match of text.matchAll(RAW_HEIGHT)) {
    const [utility, variants, kind] = match
    if (PICTURE_VARIANT.test(variants)) continue
    if (box || kind === 'min-h' || /data-\[size=|pointer-coarse:/.test(variants))
      found.push(utility)
  }
  return found
}

export function quietFrame(text) {
  if (!FRAME.test(text) || SIDE.test(text)) return null
  return MUTED.exec(text)?.[0] ?? null
}
