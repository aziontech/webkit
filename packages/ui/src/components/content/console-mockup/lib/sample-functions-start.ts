import type { AgentClient, TerminalScriptLine, TerminalScriptName } from './functions-start'

export const FUNCTION_NAME = 'auth-handler'
const FUNCTION_DOMAIN = 'k7q2fmx4ze.map.azionedge.net'
export const FUNCTION_APPLICATION = 'azion-site'
const STAGING_DOMAIN = 'p3vx8nq1tb.map.azionedge.net'
const PRODUCTION_DOMAIN = 'www.example.com'

export const TERMINAL_TITLE = 'Azion CLI'

const command = (text: string): TerminalScriptLine => ({ kind: 'command', text })
const out = (text: string): TerminalScriptLine => ({ kind: 'output', text })
const ask = (text: string, answer: string): TerminalScriptLine => ({ kind: 'ask', text, answer })
const progress = (text: string, done: string): TerminalScriptLine => ({
  kind: 'progress',
  text,
  done
})
const gap: TerminalScriptLine = { kind: 'gap', text: '' }

export const TERMINAL_SCRIPTS: Record<TerminalScriptName, TerminalScriptLine[]> = {
  start: [
    command('azion init'),
    ask("Your application's name", FUNCTION_NAME),
    ask('Choose a preset', 'JavaScript'),
    ask('Choose a template', 'Hello World'),
    command('azion dev'),
    progress('Building your function', 'Build completed successfully'),
    out('Function running on port 0.0.0.0:3333'),
    command('azion deploy'),
    progress('Uploading source files', 'Upload completed successfully!'),
    progress('Deploying your application', 'Your Application was deployed successfully'),
    out(`Domain: https://${FUNCTION_DOMAIN}`),
    command(`curl https://${FUNCTION_DOMAIN}/`),
    out('Hello World')
  ],
  deploy: [
    command(`azion link --preset javascript --name ${FUNCTION_NAME} --auto`),
    progress('Configuring project', 'Project successfully configured'),
    gap,
    command('azion deploy --auto'),
    progress('Uploading source files', 'Upload completed successfully!'),
    progress('Deploying your application', 'Your Application was deployed successfully'),
    out(`Domain: https://${FUNCTION_DOMAIN}`),
    gap,
    command(`curl https://${FUNCTION_DOMAIN}/`),
    out('Hello World')
  ],
  staging: [
    command('azion deploy --environment Staging --auto'),
    progress('Uploading source files', 'Upload completed successfully!'),
    progress('Building release 4127', 'Release 4127 is ready'),
    out(`Domain: https://${STAGING_DOMAIN}`),
    gap,
    command(`curl -I https://${STAGING_DOMAIN}/`),
    out('HTTP/2 200'),
    gap,
    command('azion deploy --environment Production --auto'),
    progress('Uploading source files', 'Upload completed successfully!'),
    progress('Building release 4128', 'Release 4128 is ready'),
    out('Release 4128 is now active'),
    out(`Domain: https://${PRODUCTION_DOMAIN}`)
  ]
}

export const AGENT_CLIENTS: AgentClient[] = [
  { mark: 'claude', name: 'Claude Code', label: 'Claude Code', icon: 'az-color az-claude' },
  { mark: 'cursor', name: 'Cursor', label: 'Cursor', icon: 'az-color az-cursor' },
  { mark: 'chatgpt', name: 'ChatGPT', label: 'ChatGPT', icon: 'az-color az-openai' }
]
