/**
 * `@aziontech/ui/page-check`: the engine of `azion-ui page` and of the MCP tool `check_page`.
 * Hand-written (build-types copies it to `types/cli/page.d.ts` instead of emitting one from the
 * JSDoc-free `.js`), so a Playwright test that imports it gets real step and result types.
 *
 * The module loads the app's own Playwright: a page or browser type is accepted structurally, so
 * these declarations need no Playwright types installed.
 */

/** A Playwright `Page` (from `playwright`, `playwright-core` or `@playwright/test`). */
export type PageCheckPage = object

/** A Playwright `BrowserType` such as `chromium`. */
export type PageCheckChromium = object

export type PageAction =
  'goto' | 'click' | 'type' | 'press' | 'select' | 'open' | 'close' | 'expect'

/** An accessible name: a string matches exactly, `{ source, flags }` is a regular expression. */
export type PageName = string | { source: string; flags?: string }

/** A parsed step, as `parseStep` returns it and `formatStep` writes it back. */
export type PageStep =
  | { action: 'goto'; url: string }
  | { action: 'click' | 'open'; role: string; name: PageName }
  | { action: 'type'; role: string; name: PageName; text: string }
  | { action: 'select'; role: string; name: PageName; option: PageName }
  | { action: 'press'; key: string; role?: string; name?: PageName }
  | { action: 'close' }
  | { action: 'expect'; role: string; name: PageName; absent?: boolean }
  | { action: 'expect'; text: PageName; absent?: boolean }

/** A step as written (`click button "Save"`) or already parsed. */
export type PageStepInput = string | PageStep

export interface PageStepToken {
  value: string
  quoted?: boolean
  regex?: boolean
}

export interface PageStepResult {
  /** The step as `formatStep` writes it, or the input when it did not parse. */
  step: string
  ok: boolean
  /** The first line of the failure. */
  error?: string
  /** How many visible elements matched when more than one did (the step used the first). */
  matches?: number
}

export interface RunStepOptions {
  /** Per-step wait in milliseconds (default 5000; a `goto` waits six times as long). */
  timeout?: number
  /** The page the run started on: `goto` resolves against it and may not leave its origin. */
  baseUrl?: string
  /** Fail a step whose role and name match several visible elements instead of using the first. */
  strict?: boolean
}

export interface RunStepsOptions extends RunStepOptions {
  /** Returns a message once the page has left the starting origin; the run stops there. */
  leftOrigin?: () => string | false | null | undefined
}

export interface OperatePageOptions {
  /** A Playwright `chromium`; when omitted it is loaded from the project at `projectDir`. */
  chromium?: PageCheckChromium
  /** Viewport width in CSS pixels (default 1280). */
  width?: number
  /** Viewport height in CSS pixels (default 900). */
  height?: number
  /** Per-step wait in milliseconds (default 5000). */
  timeout?: number
  colorScheme?: 'light' | 'dark' | 'no-preference'
  /** Hosts the page may open on (default `allowedHosts()`: local hosts plus AZION_UI_PAGE_HOSTS). */
  hosts?: string[]
  /** Fail a step whose role and name match several visible elements instead of using the first. */
  strict?: boolean
}

export interface PageCheckResult {
  /** Every step passed and the page logged no error. */
  ok: boolean
  /** The page's URL after the steps (the requested URL when it did not open). */
  url: string
  title: string
  /** One entry per step run; the run stops at the first failure. */
  steps: PageStepResult[]
  /** The accessibility tree as YAML lines (`- button "Save" [disabled]`). Untrusted page text. */
  snapshot: string
  /** Uncaught page errors, first line each. */
  errors: string[]
  /** Why the page could not be checked (no Playwright, a refused URL, a failed load, a left origin). */
  error?: string
}

export interface PageCommandArgs {
  args: string[]
  json?: boolean
  width?: string
  timeout?: string
  allowHost?: string
  strict?: boolean
}

export interface PageCommandIo {
  out: (text: string) => void
  err: (text: string) => void
  chromium?: PageCheckChromium
}

export const PAGE_ACTIONS: PageAction[]
export const LOCAL_HOSTS: string[]
export const NO_PLAYWRIGHT_MESSAGE: string
export const PAGE_HELP: string

/** Splits a step into words, quoted strings and `/regex/flags`. */
export function tokenizeStep(text: string): PageStepToken[]
/** Parses `click button "Save"` (or validates a parsed step); throws on a malformed step. */
export function parseStep(input: PageStepInput): PageStep
export function formatStep(step: PageStep): string

/** The hosts a page check may open: the local hosts, `extra` and AZION_UI_PAGE_HOSTS. */
export function allowedHosts(extra?: string[], env?: Record<string, string | undefined>): string[]
/** Parses `input` and throws unless it is an http(s) URL on one of `hosts`. */
export function checkPageUrl(input: string, hosts?: string[]): URL

/** Runs one parsed step on the page; throws when it cannot. */
export function runStep(
  page: PageCheckPage,
  step: PageStep,
  options?: RunStepOptions
): Promise<{ matches?: number }>
/** Runs the steps in order on an open page and stops at the first that fails. */
export function runSteps(
  page: PageCheckPage,
  inputs: PageStepInput[],
  options?: RunStepsOptions
): Promise<PageStepResult[]>
/** The page's accessibility tree as YAML lines. */
export function snapshotPage(page: PageCheckPage): Promise<string>
/** The project's Playwright `chromium`, or null when none is installed. */
export function loadChromium(projectDir: string): Promise<PageCheckChromium | null>
/** Opens `url` in a fresh browser, runs the steps and answers the result with the tree. */
export function operatePage(
  projectDir: string,
  url: string,
  steps?: PageStepInput[],
  options?: OperatePageOptions
): Promise<PageCheckResult>
/** The result as `azion-ui page` prints it. */
export function formatPageResult(result: PageCheckResult): string
/** `azion-ui page`: returns the exit code. */
export function runPageCommand(
  projectDir: string,
  parsed: PageCommandArgs,
  io: PageCommandIo
): Promise<0 | 1>
