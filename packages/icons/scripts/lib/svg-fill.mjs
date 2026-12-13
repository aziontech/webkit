const ICON_CANVAS = 14
const ROW_STEP = 0.05
const CURVE_STEPS = 12
const ARC_STEPS = 24
const MAX_AREA_DIFFERENCE = 0.05

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

const numbers = (text) => (text.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number)

const ARGUMENT_COUNTS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }

const arcArguments = (body) => {
  const out = []
  let rest = body
  const number = /^[\s,]*(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/i
  const flag = /^[\s,]*([01])/
  while (rest.trim().replace(/,/g, '') !== '') {
    for (let slot = 0; slot < 7; slot++) {
      const match = (slot === 3 || slot === 4 ? flag : number).exec(rest)
      if (!match) return out
      out.push(Number(match[1]))
      rest = rest.slice(match[0].length)
    }
  }
  return out
}

const tokenize = (d) => {
  const commands = []
  for (const [, letter, body] of d.matchAll(
    /([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g
  )) {
    const count = ARGUMENT_COUNTS[letter.toLowerCase()]
    if (count === 0) {
      commands.push([letter, []])
      continue
    }
    const args = letter.toLowerCase() === 'a' ? arcArguments(body) : numbers(body)
    for (let index = 0; index < args.length; index += count) {
      const implicit =
        index > 0 && letter.toLowerCase() === 'm' ? (letter === 'm' ? 'l' : 'L') : letter
      commands.push([implicit, args.slice(index, index + count)])
    }
  }
  return commands
}

const arcPoints = (x1, y1, rx, ry, rotation, large, sweep, x2, y2) => {
  if (rx === 0 || ry === 0) return [[x2, y2]]
  const phi = (rotation * Math.PI) / 180
  const cos = Math.cos(phi)
  const sin = Math.sin(phi)
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const xp = cos * dx + sin * dy
  const yp = -sin * dx + cos * dy
  rx = Math.abs(rx)
  ry = Math.abs(ry)
  const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry)
  if (lambda > 1) {
    rx *= Math.sqrt(lambda)
    ry *= Math.sqrt(lambda)
  }
  const numerator = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp
  const denominator = rx * rx * yp * yp + ry * ry * xp * xp
  const factor = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, numerator / denominator))
  const cxp = (factor * rx * yp) / ry
  const cyp = (-factor * ry * xp) / rx
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
  const start = angle(1, 0, (xp - cxp) / rx, (yp - cyp) / ry)
  let delta = angle((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry)
  if (!sweep && delta > 0) delta -= 2 * Math.PI
  if (sweep && delta < 0) delta += 2 * Math.PI
  const points = []
  for (let step = 1; step <= ARC_STEPS; step++) {
    const theta = start + (delta * step) / ARC_STEPS
    points.push([
      cx + rx * Math.cos(theta) * cos - ry * Math.sin(theta) * sin,
      cy + rx * Math.cos(theta) * sin + ry * Math.sin(theta) * cos
    ])
  }
  return points
}

export const flattenPath = (d) => {
  const rings = []
  let ring = null
  let x = 0
  let y = 0
  let controlX = 0
  let controlY = 0
  let previous = ''
  const push = (px, py) => {
    if (!ring) {
      ring = [[x, y]]
      rings.push(ring)
    }
    ring.push([px, py])
  }
  const cubic = (x1, y1, x2, y2, x3, y3) => {
    for (let step = 1; step <= CURVE_STEPS; step++) {
      const t = step / CURVE_STEPS
      const u = 1 - t
      push(
        u ** 3 * x + 3 * u ** 2 * t * x1 + 3 * u * t ** 2 * x2 + t ** 3 * x3,
        u ** 3 * y + 3 * u ** 2 * t * y1 + 3 * u * t ** 2 * y2 + t ** 3 * y3
      )
    }
    controlX = x2
    controlY = y2
    x = x3
    y = y3
  }
  const quadratic = (x1, y1, x2, y2) => {
    cubic(
      x + (2 / 3) * (x1 - x),
      y + (2 / 3) * (y1 - y),
      x2 + (2 / 3) * (x1 - x2),
      y2 + (2 / 3) * (y1 - y2),
      x2,
      y2
    )
    controlX = x1
    controlY = y1
  }
  let startX = 0
  let startY = 0
  for (const [letter, args] of tokenize(d)) {
    const relative = letter === letter.toLowerCase()
    const ox = relative ? x : 0
    const oy = relative ? y : 0
    switch (letter.toLowerCase()) {
      case 'm':
        x = ox + args[0]
        y = oy + args[1]
        startX = x
        startY = y
        ring = null
        break
      case 'l':
        push(ox + args[0], oy + args[1])
        x = ox + args[0]
        y = oy + args[1]
        break
      case 'h':
        push(ox + args[0], y)
        x = ox + args[0]
        break
      case 'v':
        push(x, oy + args[0])
        y = oy + args[0]
        break
      case 'c':
        cubic(ox + args[0], oy + args[1], ox + args[2], oy + args[3], ox + args[4], oy + args[5])
        break
      case 's': {
        const reflect = 'CcSs'.includes(previous)
        cubic(
          reflect ? 2 * x - controlX : x,
          reflect ? 2 * y - controlY : y,
          ox + args[0],
          oy + args[1],
          ox + args[2],
          oy + args[3]
        )
        break
      }
      case 'q':
        quadratic(ox + args[0], oy + args[1], ox + args[2], oy + args[3])
        break
      case 't': {
        const reflect = 'QqTt'.includes(previous)
        quadratic(
          reflect ? 2 * x - controlX : x,
          reflect ? 2 * y - controlY : y,
          ox + args[0],
          oy + args[1]
        )
        break
      }
      case 'a': {
        const [rx, ry, rotation, large, sweep, ex, ey] = args
        for (const [px, py] of arcPoints(x, y, rx, ry, rotation, large, sweep, ox + ex, oy + ey)) {
          push(px, py)
        }
        x = ox + ex
        y = oy + ey
        break
      }
      case 'z':
        x = startX
        y = startY
        ring = null
        break
    }
    previous = letter
  }
  return rings.filter((points) => points.length > 2)
}

const crossings = (rings, rowY) => {
  const out = []
  for (const points of rings) {
    for (let index = 0; index < points.length; index++) {
      const [x1, y1] = points[index]
      const [x2, y2] = points[(index + 1) % points.length]
      if (y1 === y2) continue
      const upward = y1 < y2
      const low = upward ? y1 : y2
      const high = upward ? y2 : y1
      if (rowY < low || rowY >= high) continue
      out.push({ x: x1 + ((rowY - y1) / (y2 - y1)) * (x2 - x1), direction: upward ? 1 : -1 })
    }
  }
  return out.sort((a, b) => a.x - b.x)
}

const spans = (rowCrossings, filled) => {
  const out = []
  let winding = 0
  for (let index = 0; index < rowCrossings.length - 1; index++) {
    winding += rowCrossings[index].direction
    if (filled(winding)) out.push([rowCrossings[index].x, rowCrossings[index + 1].x])
  }
  return out
}

const NONZERO = (winding) => winding !== 0
const EVENODD = (winding) => winding % 2 !== 0

const merge = (intervals) => {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  const out = []
  for (const [start, end] of sorted) {
    const last = out[out.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else out.push([start, end])
  }
  return out
}

const symmetricDifference = (a, b) => {
  const edges = [...new Set([...a.flat(), ...b.flat()])].sort((p, q) => p - q)
  const inside = (intervals, point) => intervals.some(([s, e]) => point > s && point < e)
  let length = 0
  for (let index = 0; index < edges.length - 1; index++) {
    const middle = (edges[index] + edges[index + 1]) / 2
    if (inside(a, middle) !== inside(b, middle)) length += edges[index + 1] - edges[index]
  }
  return length
}

export const fontFillDifference = (svg) => {
  const paths = [...svg.matchAll(/<path\b[^>]*>/g)].map(([tag]) => ({
    rings: flattenPath(attribute(tag, 'd') ?? ''),
    rule: (attribute(tag, 'fill-rule') ?? 'nonzero') === 'evenodd' ? EVENODD : NONZERO
  }))
  const allRings = paths.flatMap(({ rings }) => rings)
  let area = 0
  for (let rowY = ROW_STEP / 2; rowY < ICON_CANVAS; rowY += ROW_STEP) {
    const drawn = merge(paths.flatMap(({ rings, rule }) => spans(crossings(rings, rowY), rule)))
    const font = merge(spans(crossings(allRings, rowY), NONZERO))
    area += symmetricDifference(drawn, font) * ROW_STEP
  }
  return area
}

export const fillRuleIssues = (svg) => {
  const difference = fontFillDifference(svg)
  if (difference <= MAX_AREA_DIFFERENCE) return []
  return [
    `the font fills ${difference.toFixed(2)} units² differently from the SVG: the glyph merges every path and fills it nonzero, so a hole drawn by fill-rule="evenodd" or by a second path must wind opposite to its outline`
  ]
}
