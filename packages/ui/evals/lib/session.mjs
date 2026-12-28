import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

import { NODE_MEMORY } from './apps.mjs'

export const TOOLS = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash', 'Skill']

const ALLOWED = [
  'Read',
  'Write',
  'Edit',
  'Glob',
  'Grep',
  'Skill',
  'Bash(npm run build)',
  'Bash(npm run build:*)',
  'Bash(npx @aziontech/ui:*)',
  'Bash(npx azion-ui:*)',
  'Bash(npx eslint:*)',
  'Bash(npm run type-check)',
  'Bash(npm run type-check:*)',
  'Bash(npx vue-tsc:*)'
]

const LOCKED_FILES = [
  'package.json',
  'vite.config.ts',
  'eslint.config.mjs',
  'postcss.config.mjs',
  'src/api/**'
]

function sessionSettings() {
  return {
    permissions: {
      deny: ['WebFetch', 'WebSearch', ...LOCKED_FILES.map((file) => `Edit(/${file})`)]
    },
    disableAllHooks: true,
    includeCoAuthoredBy: false
  }
}

export function sessionArgs({ prompt, model, budget, instructions = '' }) {
  return [
    '-p',
    prompt,
    '--model',
    model,
    '--setting-sources',
    'project',
    '--settings',
    JSON.stringify(sessionSettings()),
    '--strict-mcp-config',
    '--no-session-persistence',
    '--permission-mode',
    'acceptEdits',
    '--permission-prompts',
    'none',
    '--tools',
    TOOLS.join(','),
    '--allowedTools',
    ALLOWED.join(','),
    '--max-budget-usd',
    String(budget),
    '--output-format',
    'stream-json',
    '--verbose',
    ...(instructions ? ['--append-system-prompt', instructions] : [])
  ]
}

const KEPT_ENV = /^(HOME|PATH|LANG|LC_ALL|TERM|SHELL|USER|TMPDIR|NODE_EXTRA_CA_CERTS)$/

export function sessionEnv(env = process.env) {
  return {
    ...Object.fromEntries(Object.entries(env).filter(([name]) => KEPT_ENV.test(name))),
    CI: 'true',
    NODE_OPTIONS: NODE_MEMORY,
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    npm_config_offline: 'true',
    npm_config_registry: 'http://127.0.0.1:9/',
    BASH_DEFAULT_TIMEOUT_MS: '300000'
  }
}

export function parseEvents(text) {
  return text.split('\n').flatMap((line) => {
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  })
}

const DOC_PATH =
  /(?:\.agents|\.claude|AGENTS\.md|CLAUDE\.md|@aziontech\/ui\/(?:skills|rules|llms|docs|fragments|README))/

const resultText = (content) =>
  typeof content === 'string' ? content : (content ?? []).map((part) => part.text ?? '').join('')

export function readSession(events) {
  const init = events.find((event) => event.type === 'system' && event.subtype === 'init')
  const end = events.findLast((event) => event.type === 'result')
  const calls = new Map()
  let docsChars = 0
  const docsRead = new Set()
  for (const { message } of events.filter((event) => event.message)) {
    for (const part of Array.isArray(message.content) ? message.content : []) {
      if (part.type === 'tool_use') calls.set(part.id, part)
      if (part.type !== 'tool_result') continue
      const call = calls.get(part.tool_use_id)
      const target = call?.input?.file_path ?? call?.input?.path ?? call?.input?.command ?? ''
      if (!DOC_PATH.test(target) && call?.name !== 'Skill') continue
      docsRead.add(call.name === 'Skill' ? `skill ${call.input.skill}` : target)
      docsChars += resultText(part.content).length
    }
  }
  const usage = end?.usage ?? {}
  return {
    finished: end?.subtype === 'success' && !end.is_error,
    ending: end?.subtype ?? 'no result',
    turns: end?.num_turns ?? null,
    costUsd: end?.total_cost_usd ?? null,
    seconds: end ? Math.round(end.duration_ms / 1000) : null,
    tokens: {
      input: usage.input_tokens ?? 0,
      cacheWrite: usage.cache_creation_input_tokens ?? 0,
      cacheRead: usage.cache_read_input_tokens ?? 0,
      output: usage.output_tokens ?? 0
    },
    docsChars,
    docsRead: [...docsRead],
    denied: (end?.permission_denials ?? []).map(
      (denial) => denial.tool_input?.command ?? denial.tool_input?.file_path ?? denial.tool_name
    ),
    summary: String(end?.result ?? '').slice(0, 1200),
    loaded: init && {
      model: init.model,
      tools: init.tools,
      skills: init.skills,
      mcp: init.mcp_servers,
      plugins: init.plugins,
      memory: init.memory_paths
    }
  }
}

export function runSession({ app, log, prompt, model, budget, minutes, instructions }) {
  return new Promise((resolve, reject) => {
    const child = spawn('claude', sessionArgs({ prompt, model, budget, instructions }), {
      cwd: app,
      env: sessionEnv(),
      stdio: ['ignore', 'pipe', 'pipe']
    })
    child.stdout.pipe(log)
    let problem = ''
    child.stderr.on('data', (chunk) => (problem += chunk))
    const timer = setTimeout(() => child.kill('SIGTERM'), minutes * 60_000)
    child.once('error', reject)
    child.once('close', (code) => {
      clearTimeout(timer)
      log.end(() => {
        const text = existsSync(log.path) ? readFileSync(log.path, 'utf8') : ''
        resolve({
          ...readSession(parseEvents(text)),
          exitCode: code,
          problem: problem.slice(0, 500)
        })
      })
    })
  })
}
