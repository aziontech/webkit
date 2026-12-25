import type { UseTranslateReturn } from '../../../../composables/use-translate'
import { FUNCTION_APPLICATION, FUNCTION_NAME } from './sample-functions-start'

export interface TerminalScriptLine {
  kind: 'command' | 'output' | 'gap' | 'ask' | 'progress'
  text: string
  answer?: string
  done?: string
}

export type TerminalScriptName = 'start' | 'deploy' | 'staging'

export interface AgentClient {
  mark: string
  name: string
  label: string
  icon: string
}

export interface AgentTranscriptEntry {
  kind: 'user' | 'agent' | 'tool'
  text?: string
  server?: string
  tool?: string
  action?: string
  status?: 'preview' | 'running' | 'success'
  detail?: [string, string][]
}

export function agentTranscript(t: UseTranslateReturn['t']): AgentTranscriptEntry[] {
  return [
    {
      kind: 'user',
      text: t('consoleMockup.agentPrompt', { application: FUNCTION_APPLICATION })
    },
    { kind: 'agent', text: t('consoleMockup.agentWroteHandler') },
    {
      kind: 'tool',
      server: 'build',
      tool: 'create_function',
      action: t('consoleMockup.createFunction'),
      status: 'preview',
      detail: [
        ['name', FUNCTION_NAME],
        ['runtime', 'JavaScript'],
        [t('consoleMockup.executionEnvironment'), t('consoleMockup.application')]
      ]
    },
    { kind: 'agent', text: t('consoleMockup.agentPreviewMatches') },
    {
      kind: 'tool',
      server: 'build',
      tool: 'create_function',
      action: t('consoleMockup.createFunction'),
      status: 'success',
      detail: [[FUNCTION_NAME, t('consoleMockup.functionCreated')]]
    },
    {
      kind: 'tool',
      server: 'build',
      tool: 'create_function_instance',
      action: t('consoleMockup.createFunctionInstance'),
      status: 'success',
      detail: [
        [
          t('consoleMockup.functionInstanceOf', { name: FUNCTION_NAME }),
          t('consoleMockup.onApplication', { application: FUNCTION_APPLICATION })
        ]
      ]
    },
    {
      kind: 'tool',
      server: 'build',
      tool: 'create_rule',
      action: t('consoleMockup.createRule'),
      status: 'success',
      detail: [
        [t('consoleMockup.runFunction', { name: FUNCTION_NAME }), t('consoleMockup.requestPhase')]
      ]
    },
    {
      kind: 'agent',
      text: t('consoleMockup.agentDone', { name: FUNCTION_NAME, application: FUNCTION_APPLICATION })
    }
  ]
}
