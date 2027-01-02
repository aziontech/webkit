export const LIMITS = { runs: 30, usd: 40, atOnce: 3, usdPerRun: 3, minutesPerRun: 25, freeGb: 12 }

export function runKey({ task, arm, attempt }) {
  return `${task}.${arm}.${attempt}`
}

export function parseCells(text) {
  return text.split(',').map((cell) => {
    const [task, arm, attempt = '1'] = cell.split(':')
    return { task, arm, attempt: Number(attempt) }
  })
}

export function planCells(tasks, arms, attempt = 1) {
  return tasks.flatMap((task, row) =>
    arms.map((_, column) => ({ task, arm: arms[(row + column) % arms.length], attempt }))
  )
}

export const costOf = (session, limits = LIMITS) => session?.costUsd ?? limits.usdPerRun

export function stopReason({ runs, running }, limits = LIMITS) {
  if (runs.length + running >= limits.runs) return `the limit of ${limits.runs} runs`
  const spent = runs.reduce((sum, run) => sum + costOf(run.session, limits), 0)
  if (spent + (running + 1) * limits.usdPerRun > limits.usd) {
    return `the limit of ${limits.usd} US dollars (${spent.toFixed(2)} spent, ${running} running)`
  }
  return ''
}
