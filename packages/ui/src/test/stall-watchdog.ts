import type { Reporter, TestCase, TestModule, TestSpecification } from 'vitest/node'

export interface StallWatchdogOptions {
  /** Minutes with no test file or test case event before the run fails. */
  minutes?: number
  /** Called once the run has stalled; defaults to ending the process with exit code 1. */
  onStall?: (report: string) => void
}

export class StallWatchdog implements Reporter {
  private readonly limit: number
  private readonly onStall: (report: string) => void
  private readonly pending = new Set<string>()
  private readonly queued = new Set<string>()
  private readonly running = new Map<string, string>()
  private timer: ReturnType<typeof setTimeout> | undefined

  constructor(options: StallWatchdogOptions = {}) {
    this.limit = (options.minutes ?? 5) * 60_000
    this.onStall =
      options.onStall ??
      ((report) => {
        process.stderr.write(`${report}\n`)
        process.exit(1)
      })
  }

  onTestRunStart(specifications: ReadonlyArray<TestSpecification>): void {
    for (const specification of specifications) this.pending.add(specification.moduleId)
    this.arm()
  }

  onTestModuleQueued(module: TestModule): void {
    this.queued.add(module.moduleId)
    this.arm()
  }

  onTestModuleStart(module: TestModule): void {
    this.queued.delete(module.moduleId)
    this.running.set(module.moduleId, '')
    this.arm()
  }

  onTestCaseReady(test: TestCase): void {
    this.running.set(test.module.moduleId, test.fullName)
    this.arm()
  }

  onTestCaseResult(test: TestCase): void {
    this.running.set(test.module.moduleId, '')
    this.arm()
  }

  onTestModuleEnd(module: TestModule): void {
    this.pending.delete(module.moduleId)
    this.queued.delete(module.moduleId)
    this.running.delete(module.moduleId)
    this.arm()
  }

  onTestRunEnd(): void {
    clearTimeout(this.timer)
    this.timer = undefined
  }

  report(): string {
    const minutes = this.limit / 60_000
    const running = [...this.running].map(([file, test]) =>
      test ? `  ${relativeToCwd(file)} > ${test}` : `  ${relativeToCwd(file)}`
    )
    const queued = [...this.queued].map((file) => `  ${relativeToCwd(file)} (loading)`)
    const pending = [...this.pending].map((file) => `  ${relativeToCwd(file)}`)
    const started = [...running, ...queued]
    const heading = started.length
      ? `Stalled: no test started or finished for ${minutes} minutes. Running:`
      : `Stalled: no test started or finished for ${minutes} minutes, and no file is loading. One of these never started:`
    return [heading, ...(started.length ? started : pending)].join('\n')
  }

  private arm(): void {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.onStall(this.report()), this.limit)
    this.timer.unref?.()
  }
}

function relativeToCwd(file: string): string {
  const cwd = `${process.cwd()}/`
  return file.startsWith(cwd) ? file.slice(cwd.length) : file
}
