type Styled = HTMLElement | SVGElement

const isStyled = (element: Element | null): element is Styled =>
  element instanceof HTMLElement || element instanceof SVGElement

function hideSiblings(node: Element, parent: Element) {
  for (const sibling of parent.children) {
    if (sibling !== node && isStyled(sibling)) sibling.style.display = 'none'
  }
}

function contentWidth(element: Element) {
  const boxes = [...element.children]
    .map((child) => child.getBoundingClientRect())
    .filter((box) => box.width && box.height)
  const own = element.getBoundingClientRect().width
  if (!boxes.length) return own
  const style = getComputedStyle(element)
  const frameWidth = [
    style.paddingLeft,
    style.paddingRight,
    style.borderLeftWidth,
    style.borderRightWidth
  ].reduce((sum, value) => sum + parseFloat(value), 0)
  const inner =
    Math.max(...boxes.map((box) => box.right)) - Math.min(...boxes.map((box) => box.left))
  return Math.min(own, inner + frameWidth)
}

function place(element: Styled, available: number, width: number) {
  const fills = getComputedStyle(element).containerType !== 'normal' || width >= available - 2
  element.style.justifySelf = fills ? 'stretch' : 'center'
  element.style.maxWidth = '100%'
}

export function centerChildren(root: HTMLElement) {
  const available = root.getBoundingClientRect().width
  for (const child of root.children) {
    if (child instanceof HTMLElement) place(child, available, contentWidth(child))
  }
}

export function isolateTarget(root: HTMLElement, name: string) {
  if (!name) return false
  const target = root.querySelector(`[data-testid="${name}"], [data-slot="${name}"]`)
  const box = target?.getBoundingClientRect()
  if (!isStyled(target) || !box || box.width < 2 || box.height < 1) return false
  target.style.minHeight = `${box.height}px`
  place(
    target,
    root.getBoundingClientRect().width,
    target.children.length === 1 ? Math.min(box.width, contentWidth(target)) : box.width
  )
  const { fontSize } = getComputedStyle(target)
  let node: Element = target
  while (node.parentElement && node.parentElement !== root) {
    const parent = node.parentElement
    hideSiblings(node, parent)
    parent.style.display = 'contents'
    if ([...parent.childNodes].some((child) => child.nodeType === 3 && child.textContent?.trim()))
      parent.style.fontSize = '0'
    node = parent
  }
  hideSiblings(node, root)
  target.style.fontSize = fontSize
  return true
}
