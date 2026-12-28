const sum = (values) => values.reduce((total, value) => total + value, 0)
const mean = (values) => (values.length ? sum(values) / values.length : 0)

export const allTokens = ({ input, cacheWrite, cacheRead, output }) =>
  input + cacheWrite + cacheRead + output

export function wilson(passed, total, z = 1.96) {
  if (!total) return [0, 1]
  const rate = passed / total
  const spread = z * Math.sqrt((rate * (1 - rate)) / total + (z * z) / (4 * total * total))
  const middle = rate + (z * z) / (2 * total)
  const scale = 1 + (z * z) / total
  return [(middle - spread) / scale, (middle + spread) / scale]
}

export function summarize(runs) {
  const graded = runs.filter((run) => run.grade)
  const works = graded.filter((run) => run.grade.works).length
  const standard = graded.filter((run) => run.grade.standard).length
  return {
    runs: graded.length,
    works,
    worksRange: wilson(works, graded.length).map((value) => Math.round(value * 100)),
    standard,
    checksPassed: sum(graded.map((run) => run.grade.passed)),
    checks: sum(graded.map((run) => run.grade.total)),
    strictErrors: sum(graded.map((run) => run.grade.strict.detail.length)),
    axeProblems: sum(graded.map((run) => run.grade.axe.detail.length)),
    costUsd: Number(sum(runs.map((run) => run.session.costUsd ?? 0)).toFixed(2)),
    meanCostUsd: Number(mean(runs.map((run) => run.session.costUsd ?? 0)).toFixed(2)),
    meanSeconds: Math.round(mean(runs.map((run) => run.session.seconds ?? 0))),
    meanTurns: Math.round(mean(runs.map((run) => run.session.turns ?? 0))),
    meanTokens: Math.round(mean(runs.map((run) => allTokens(run.session.tokens)))),
    meanOutputTokens: Math.round(mean(runs.map((run) => run.session.tokens.output))),
    meanDocsChars: Math.round(mean(runs.map((run) => run.session.docsChars)))
  }
}

export function byArm(runs, arms) {
  return Object.fromEntries(
    arms.map((arm) => [arm, summarize(runs.filter((run) => run.arm === arm))])
  )
}

export function table(runs) {
  const lines = runs.map(({ task, arm, attempt, session, grade }) =>
    [
      task,
      arm,
      attempt,
      grade ? (grade.works ? 'yes' : 'no') : '-',
      grade ? (grade.standard ? 'yes' : 'no') : '-',
      grade ? `${grade.passed}/${grade.total}` : '-',
      session.costUsd?.toFixed(2) ?? '?',
      session.seconds ?? '?',
      session.turns ?? '?',
      session.docsChars
    ].join(' | ')
  )
  return [
    '| task | arm | run | works | standard | checks | US$ | s | turns | docs read (chars) |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...lines.map((line) => `| ${line} |`)
  ].join('\n')
}

export function publicRun({ session, ...run }) {
  const { finished, ending, turns, costUsd, seconds, tokens, docsChars, docsRead, denied } = session
  return {
    ...run,
    session: {
      finished,
      ending,
      turns,
      costUsd,
      seconds,
      tokens,
      docsChars,
      docsOpened: docsRead.length,
      denied: denied.length
    }
  }
}
