const EDGE = 48
const MAX_SCROLL_STEP = 16

export const COLUMN_DRAG_THRESHOLD = 4

const SLOT_CLASS =
  'pointer-events-none absolute z-1 rounded-(--shape-button) border-2 border-dashed border-(--accent) bg-(--bg-placeholder) ' +
  'data-[column-shift]:transition-[translate] data-[column-shift]:duration-moderate-01 data-[column-shift]:ease-productive-entrance motion-reduce:data-[column-shift]:transition-none'

export interface ColumnBox {
  head: HTMLElement
  id: string
  cells: HTMLElement[]
  left: number
  width: number
}

export interface ColumnDrag {
  table: HTMLElement
  startX: number
  pointerX: number
  dragged: ColumnBox
  others: ColumnBox[]
  from: number
  target: number
  scroller: HTMLElement | null
  scrollStart: number
  minDx: number
  maxDx: number
  slot: HTMLElement | null
  header: HTMLElement | null
}

const isMovableHead = (el: Element | null): el is HTMLElement =>
  el instanceof HTMLElement && el.hasAttribute('data-movable')

export const movableRun = (head: HTMLElement): HTMLElement[] => {
  const run = [head]
  for (let el = head.previousElementSibling; isMovableHead(el); el = el.previousElementSibling)
    run.unshift(el)
  for (let el = head.nextElementSibling; isMovableHead(el); el = el.nextElementSibling) run.push(el)
  return run
}

const columnCells = (table: HTMLElement, head: HTMLElement): HTMLElement[] => {
  const row = head.parentElement
  if (!row) return [head]
  const index = [...row.children].indexOf(head)
  const width = row.children.length
  return [...table.querySelectorAll<HTMLElement>('tr')]
    .filter((line) => line.children.length === width)
    .flatMap((line) => {
      const cell = line.children[index]
      return cell instanceof HTMLElement ? [cell] : []
    })
}

const boxOf = (table: HTMLElement, head: HTMLElement): ColumnBox => {
  const rect = head.getBoundingClientRect()
  return {
    head,
    id: head.getAttribute('data-column-id') ?? '',
    cells: columnCells(table, head),
    left: rect.left,
    width: rect.width
  }
}

const setShift = (cells: HTMLElement[], x: number, animated: boolean): void => {
  cells.forEach((cell) => {
    if (animated) cell.setAttribute('data-column-shift', '')
    else cell.removeAttribute('data-column-shift')
    cell.style.translate = x ? `${x}px 0` : ''
  })
}

const clearCells = (cells: HTMLElement[]): void => {
  cells.forEach((cell) => {
    cell.removeAttribute('data-column-shift')
    cell.removeAttribute('data-column-dragging')
    cell.style.translate = ''
  })
}

const shiftDuration = (cell: HTMLElement): number => {
  const value = globalThis.getComputedStyle(cell).transitionDuration.split(',')[0] ?? ''
  const amount = Number.parseFloat(value)
  if (!Number.isFinite(amount)) return 0
  return value.trim().endsWith('ms') ? amount : amount * 1000
}

const afterShift = (cell: HTMLElement | undefined, done: () => void): void => {
  const wait = cell ? shiftDuration(cell) : 0
  if (!wait) done()
  else globalThis.setTimeout(done, wait + 20)
}

const scrollerOf = (el: HTMLElement): HTMLElement | null => {
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowX } = globalThis.getComputedStyle(node)
    const scrolls = overflowX === 'auto' || overflowX === 'scroll'
    if (scrolls && node.scrollWidth > node.clientWidth) return node
  }
  return null
}

const isStuck = (header: HTMLElement): boolean => {
  for (let node = header.parentElement; node; node = node.parentElement) {
    if (globalThis.getComputedStyle(node).overflowY !== 'visible') return node.scrollTop > 0
  }
  return false
}

const edgeStep = (scroller: HTMLElement, x: number): number => {
  const rect = scroller.getBoundingClientRect()
  const left = x - rect.left
  const right = rect.right - x
  if (left < EDGE) return -Math.ceil(((EDGE - Math.max(left, 0)) / EDGE) * MAX_SCROLL_STEP)
  if (right < EDGE) return Math.ceil(((EDGE - Math.max(right, 0)) / EDGE) * MAX_SCROLL_STEP)
  return 0
}

const createSlot = (table: HTMLElement, dragged: ColumnBox): HTMLElement | null => {
  const host = table.parentElement
  const first = dragged.cells[0]?.getBoundingClientRect()
  const last = dragged.cells[dragged.cells.length - 1]?.getBoundingClientRect()
  if (!host || !first || !last) return null
  const box = host.getBoundingClientRect()
  const slot = document.createElement('div')
  slot.setAttribute('data-column-slot', '')
  slot.setAttribute('aria-hidden', 'true')
  slot.className = SLOT_CLASS
  slot.style.left = `${dragged.left - box.left - host.clientLeft}px`
  slot.style.top = `${first.top - box.top - host.clientTop}px`
  slot.style.width = `${dragged.width}px`
  slot.style.height = `${last.bottom - first.top}px`
  host.append(slot)
  return slot
}

const offsetFor = (drag: ColumnDrag, target: number): number => {
  const { others, from } = drag
  const span = target > from ? others.slice(from, target) : others.slice(target, from)
  const distance = span.reduce((sum, column) => sum + column.width, 0)
  return target > from ? distance : -distance
}

const layoutOthers = (drag: ColumnDrag, target: number): void => {
  drag.others.forEach((column, index) => {
    const before = index < drag.from
    const after = index < target
    const forward = before && !after ? drag.dragged.width : 0
    setShift(column.cells, !before && after ? -drag.dragged.width : forward, true)
  })
}

const placeSlot = (drag: ColumnDrag, target: number): void => {
  if (!drag.slot) return
  drag.slot.setAttribute('data-column-shift', '')
  drag.slot.style.translate = `${offsetFor(drag, target)}px 0`
}

export const beginColumnDrag = (
  table: HTMLElement,
  head: HTMLElement,
  startX: number
): ColumnDrag | null => {
  const columns = movableRun(head)
    .map((item) => boxOf(table, item))
    .sort((a, b) => a.left - b.left)
  const from = columns.findIndex((column) => column.head === head)
  const dragged = columns[from]
  const first = columns[0]
  const last = columns[columns.length - 1]
  if (!dragged || !first || !last || columns.length < 2) return null
  const scroller = scrollerOf(head)
  const header = head.closest<HTMLElement>('thead')
  table.setAttribute('data-column-drag', '')
  dragged.cells.forEach((cell) => cell.setAttribute('data-column-dragging', ''))
  if (header && !isStuck(header)) header.style.zIndex = 'auto'
  return {
    table,
    startX,
    pointerX: startX,
    dragged,
    others: columns.filter((column) => column !== dragged),
    from,
    target: from,
    scroller,
    scrollStart: scroller?.scrollLeft ?? 0,
    minDx: first.left - dragged.left,
    maxDx: last.left + last.width - dragged.left - dragged.width,
    slot: createSlot(table, dragged),
    header
  }
}

const targetOf = (drag: ColumnDrag, dx: number): number => {
  if (dx >= drag.maxDx) return drag.others.length
  if (dx <= drag.minDx) return 0
  const center = drag.dragged.left + dx + drag.dragged.width / 2
  return drag.others.filter((column) => column.left + column.width / 2 < center).length
}

export const updateColumnDrag = (drag: ColumnDrag): void => {
  const scrolled = drag.scroller ? drag.scroller.scrollLeft - drag.scrollStart : 0
  const dx = Math.min(Math.max(drag.pointerX - drag.startX + scrolled, drag.minDx), drag.maxDx)
  setShift(drag.dragged.cells, dx, false)
  const target = targetOf(drag, dx)
  if (target === drag.target) return
  drag.target = target
  layoutOthers(drag, target)
  placeSlot(drag, target)
}

export const scrollColumnDrag = (drag: ColumnDrag): void => {
  const { scroller } = drag
  const step = scroller ? edgeStep(scroller, drag.pointerX) : 0
  if (!scroller || !step) return
  const before = scroller.scrollLeft
  scroller.scrollLeft = before + step
  if (scroller.scrollLeft !== before) updateColumnDrag(drag)
}

const clearColumnDrag = (drag: ColumnDrag): void => {
  clearCells([drag.dragged, ...drag.others].flatMap((column) => column.cells))
  drag.slot?.remove()
  drag.table.removeAttribute('data-column-drag')
  if (drag.header) drag.header.style.zIndex = ''
}

export const settleColumnDrag = (
  drag: ColumnDrag,
  moved: boolean,
  commit: (toId: string | null) => Promise<void>
): void => {
  const target = moved ? drag.target : drag.from
  if (target !== drag.target) {
    layoutOthers(drag, target)
    placeSlot(drag, target)
  }
  setShift(drag.dragged.cells, offsetFor(drag, target), true)
  const landed = target > drag.from ? drag.others[target - 1] : drag.others[target]
  const toId = target === drag.from ? null : (landed?.id ?? null)
  afterShift(drag.dragged.cells[0], () => {
    void commit(toId).then(() => clearColumnDrag(drag))
  })
}

export const suppressNextClick = (el: HTMLElement): void => {
  const swallow = (event: Event): void => {
    event.stopPropagation()
    event.preventDefault()
  }
  el.addEventListener('click', swallow, { capture: true, once: true })
  globalThis.setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0)
}

const headsOf = (table: HTMLElement): HTMLElement[] => [
  ...table.querySelectorAll<HTMLElement>('th[data-column-id]')
]

export const slideColumns = async (
  table: HTMLElement,
  move: () => Promise<void>
): Promise<void> => {
  const before = new Map(headsOf(table).map((head) => [head, head.getBoundingClientRect().left]))
  await move()
  const moved = headsOf(table)
    .filter((head) => before.has(head))
    .map((head) => ({
      cells: columnCells(table, head),
      x: (before.get(head) ?? 0) - head.getBoundingClientRect().left
    }))
    .filter((column) => column.x !== 0)
  moved.forEach((column) => setShift(column.cells, column.x, false))
  table.getBoundingClientRect()
  moved.forEach((column) => setShift(column.cells, 0, true))
  afterShift(moved[0]?.cells[0], () => moved.forEach((column) => clearCells(column.cells)))
}

export const gripOf = (table: HTMLElement, id: string): HTMLElement | null =>
  headsOf(table)
    .find((head) => head.getAttribute('data-column-id') === id)
    ?.querySelector<HTMLElement>('[data-column-grip]') ?? null
