import { stripVTControlCharacters } from 'node:util'

const LOST_PAGE = 'Browser connection was closed while running tests'
const STALLED = 'Stalled: no test started or finished'

function lostFiles(lines) {
  const files = []
  lines.forEach((line, index) => {
    const lost = line.match(/Failed to run the test (\S+?)\.?$/)
    if (lost) files.push(lost[1])
    if (line.startsWith(STALLED)) {
      for (const next of lines.slice(index + 1)) {
        const file = next.match(/^ {2}(\S+\.test\.[jt]s)\b/)
        if (!file) break
        files.push(file[1])
      }
    }
  })
  return files
}

function failedFiles(lines) {
  return lines.flatMap((line) => {
    const failed = line.match(/^\s*FAIL\s+(?:\S+\s+)?(\S+\.test\.[jt]s)\s/)
    return failed ? [failed[1]] : []
  })
}

export function engineCrash(output) {
  const text = stripVTControlCharacters(output)
  const signature = [LOST_PAGE, STALLED].find((line) => text.includes(line))
  if (!signature) return null
  const lines = text.split('\n')
  const lost = lostFiles(lines)
  const failed = failedFiles(lines)
  if (!failed.length && /^\s*Tests\s.*\d+ failed/m.test(text)) return null
  const collateral = (file) => lost.some((path) => path === file || path.endsWith(`/${file}`))
  return failed.every(collateral) ? signature : null
}
