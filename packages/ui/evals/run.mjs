#!/usr/bin/env node

import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { freemem } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

import { createBase, createRunApp } from './lib/apps.mjs'
import { ARMS, projectInstructions, writeJson } from './lib/arms.mjs'
import { costOf, LIMITS, parseCells, planCells, runKey, stopReason } from './lib/plan.mjs'
import { byArm, publicRun, table } from './lib/report.mjs'
import { runSession } from './lib/session.mjs'
import { taskById, TASKS } from './tasks.mjs'

const USAGE = `usage: node evals/run.mjs <plan|run|grade|report> --work <folder> [options]

  plan      print the runs and the limits; nothing is started and nothing is spent
  run       start the paid agent sessions (needs --pay)
  grade     type-check, build and use the pages the agents left; free
  report    print the table and write the results

  --work <folder>     where the apps, logs and results go
  --cells <list>      task:arm[:attempt],...   default: every task and arm once
  --tarballs <folder> the packed @aziontech/ui, theme and icons
  --before <folder>   the repository files of the older docs
  --now <folder>      the repository files of the newer docs
  --model <id>        default claude-sonnet-5-5
  --out <file>        where report writes the JSON
  --pay               accept that the sessions cost money
`

const FLAGS = {
  work: { type: 'string' },
  cells: { type: 'string' },
  tarballs: { type: 'string' },
  before: { type: 'string' },
  now: { type: 'string' },
  model: { type: 'string', default: 'claude-sonnet-5-5' },
  out: { type: 'string' },
  pay: { type: 'boolean', default: false }
}

const say = (text) => process.stdout.write(`${text}\n`)
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

function openState(work) {
  const file = join(work, 'runs.json')
  const runs = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
  return { runs, save: () => writeJson(file, runs) }
}

const gradeFile = (work, key) => join(work, 'grades', `${key}.json`)

function gradedRuns(work) {
  return openState(work)
    .runs.filter((one) => !one.void)
    .map((one) => {
      const file = gradeFile(work, runKey(one))
      return existsSync(file) ? { ...one, grade: JSON.parse(readFileSync(file, 'utf8')) } : one
    })
}

const cellsOf = (options) =>
  options.cells
    ? parseCells(options.cells)
    : planCells(
        TASKS.map((task) => task.id),
        ARMS
      )

const freeGb = () => {
  const available = /MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))?.[1]
  return (available ? Number(available) * 1024 : freemem()) / 1024 ** 3
}

async function runCell(cell, options, state) {
  const { work, model } = options
  const task = taskById(cell.task)
  const key = runKey(cell)
  const app = join(work, 'apps', key)
  const docs = { before: resolve(options.before), now: resolve(options.now) }
  createRunApp({ base: join(work, 'base'), app, task, arm: cell.arm, docs })
  mkdirSync(join(work, 'logs'), { recursive: true })
  const log = createWriteStream(join(work, 'logs', `${key}.jsonl`))
  say(`start ${key}`)
  const session = await runSession({
    app,
    log,
    prompt: task.prompt,
    model,
    budget: LIMITS.usdPerRun,
    minutes: LIMITS.minutesPerRun,
    instructions: projectInstructions(app)
  })
  state.runs.push({ ...cell, model, session })
  state.save()
  say(`end ${key}: ${session.ending}, $${costOf(session).toFixed(2)}, ${session.seconds} s`)
}

async function run(options) {
  if (!options.pay) throw new Error('run spends money: pass --pay')
  const tarballs = readdirSync(options.tarballs).map((file) => resolve(options.tarballs, file))
  const state = openState(options.work)
  createBase(join(options.work, 'base'), tarballs)
  const done = new Set(state.runs.map(runKey))
  const waiting = cellsOf(options).filter((cell) => !done.has(runKey(cell)))
  const running = new Set()
  while (waiting.length) {
    if (running.size >= LIMITS.atOnce) {
      await Promise.race(running)
      continue
    }
    const reason = stopReason({ runs: state.runs, running: running.size })
    if (reason && !running.size) {
      say(`stopped at ${reason}; not started: ${waiting.map(runKey).join(', ')}`)
      return
    }
    if (reason) {
      await Promise.race(running)
      continue
    }
    if (freeGb() < LIMITS.freeGb) {
      await pause(15_000)
      continue
    }
    const job = runCell(waiting.shift(), options, state).finally(() => running.delete(job))
    running.add(job)
  }
  await Promise.all(running)
}

async function grade(options) {
  const { gradeApp } = await import('./lib/grade.mjs')
  const wanted = options.cells && new Set(parseCells(options.cells).map(runKey))
  mkdirSync(join(options.work, 'grades'), { recursive: true })
  for (const one of gradedRuns(options.work)) {
    const key = runKey(one)
    if (wanted ? !wanted.has(key) : one.grade) continue
    const shots = join(options.work, 'shots', key)
    const result = await gradeApp(join(options.work, 'apps', key), taskById(one.task), shots)
    writeJson(gradeFile(options.work, key), result)
    const failed = result.checks.filter(({ pass }) => !pass).map(({ name }) => name)
    say(`${key}: works ${result.works}, standard ${result.standard}; ${failed.join('; ')}`)
  }
}

function report(options) {
  const runs = gradedRuns(options.work)
  const voided = openState(options.work).runs.filter((one) => one.void)
  const arms = byArm(runs, ARMS)
  say(table(runs))
  say(JSON.stringify(arms, null, 2))
  if (options.out)
    writeJson(resolve(options.out), {
      limits: LIMITS,
      arms,
      voided: voided.map(publicRun),
      runs: runs.map(publicRun)
    })
}

function plan(options) {
  const cells = cellsOf(options)
  say(cells.map(runKey).join('\n'))
  say(`${cells.length} run(s); limits ${JSON.stringify(LIMITS)}`)
}

const COMMANDS = { plan, run, grade, report }

export async function main(argv) {
  const { values, positionals } = parseArgs({ args: argv, options: FLAGS, allowPositionals: true })
  const command = COMMANDS[positionals[0]]
  if (!command || (positionals[0] !== 'plan' && !values.work)) {
    say(USAGE)
    return 2
  }
  await command({ ...values, work: values.work && resolve(values.work) })
  return 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.message}\n`)
      process.exit(1)
    }
  )
}
