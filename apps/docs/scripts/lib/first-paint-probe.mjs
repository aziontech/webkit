export function firstPaintProbe() {
  const STAGES = '[data-example],.docs-frame,[data-frame-placeholder]'
  const SELECTOR =
    'a,button,input,select,textarea,img,svg,i,[role=button],[role=tab],[role=radio],h1,h2,h3,p,li,label,span'
  const SKIP =
    '[data-example],.docs-frame,iframe,[data-frame-placeholder],[data-testid="doc-table-of-contents"] svg,[role=dialog],[data-sonner-toaster]'
  const out = []
  const stages = [...document.querySelectorAll(STAGES)].map((stage) => {
    const box = stage.getBoundingClientRect()
    return { y: Math.round(box.y), height: Math.round(box.height) }
  })
  const cards = [...document.querySelectorAll('[data-gallery-example]')]
  const cardBoxes = cards.map((card) => {
    const box = card.getBoundingClientRect()
    return { y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) }
  })
  for (const element of document.querySelectorAll(SELECTOR)) {
    const tag = element.tagName.toLowerCase()
    if (tag !== 'svg' && element.closest('svg')) continue
    if (element.closest(SKIP)) continue
    if (tag === 'span' && element.children.length) continue
    if (
      tag === 'span' &&
      element.getAttribute('aria-hidden') === 'true' &&
      !element.textContent?.trim()
    )
      continue
    const box = element.getBoundingClientRect()
    if (box.width < 4 || box.height < 4) continue
    if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth)
      continue
    const style = getComputedStyle(element)
    if (style.visibility === 'hidden' || Number(style.opacity) === 0) continue
    const text = (element.getAttribute('aria-label') || element.textContent || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 40)
    out.push({
      card: cards.indexOf(element.closest('[data-gallery-example]')),
      tag,
      text,
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.round(box.width),
      height: Math.round(box.height)
    })
  }
  return { boxes: out, stages, cards: cardBoxes }
}

function overlap(a, b) {
  const x = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
  const y = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
  return (x * y) / Math.max(a.width * a.height, b.width * b.height)
}

const close = (a, b) => Math.abs(a - b) <= 2

function movedByStage(box, painted, settled) {
  if (box.card >= 0) {
    const before = painted.cards[box.card]
    const after = settled.cards[box.card]
    const resized =
      before && after && (!close(before.width, after.width) || !close(before.height, after.height))
    return (
      Boolean(resized) &&
      painted.boxes.some((other) => other.card === box.card && other.tag === box.tag)
    )
  }
  const grewAbove = (before, after, other) =>
    before.some(
      (part, index) =>
        part.y + part.height <= other.y + 1 &&
        after[index] !== undefined &&
        !close(after[index].height, part.height)
    )
  return painted.boxes.some(
    (other) =>
      other.tag === box.tag &&
      other.text === box.text &&
      close(other.width, box.width) &&
      close(other.height, box.height) &&
      (grewAbove(painted.stages, settled.stages, other) ||
        grewAbove(painted.cards, settled.cards, other))
  )
}

export function lateElements(painted, settled, threshold = 0.6) {
  const missing = settled.boxes.filter(
    (box) =>
      !painted.boxes.some((other) => other.tag === box.tag && overlap(box, other) > threshold)
  )
  return {
    late: missing.filter((box) => !movedByStage(box, painted, settled)),
    moved: missing.filter((box) => movedByStage(box, painted, settled))
  }
}
