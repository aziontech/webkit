import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { MessageKey } from '../../../../i18n/types'
import type { LogViewerLine } from '../../../code/log-viewer/injection-key'
import { DEPLOYMENT_LOGS } from './sample-deployment-logs'

export type DeploymentLogTuple = [time: string, message: string, type?: DeploymentLogLineType]

export type DeploymentLogLineType = 'text' | 'success' | 'warning'

export interface DeploymentStep {
  key: string
  title: string
  description: string
  duration?: number
  durationLabel?: string
  logs: DeploymentLogTuple[]
  failLogs?: DeploymentLogTuple[]
}

export type DeploymentLogView = 'phased' | 'complete'

export function deploymentSteps(t: UseTranslateReturn['t']): DeploymentStep[] {
  return [
    {
      key: 'token',
      title: t('consoleMockup.azionToken'),
      description: t('consoleMockup.deployTokenCreated'),
      duration: 3,
      ...DEPLOYMENT_LOGS.token
    },
    {
      key: 'clone',
      title: t('consoleMockup.cloneTemplate'),
      description: t('consoleMockup.templateClonedGithub'),
      duration: 4,
      ...DEPLOYMENT_LOGS.clone
    },
    {
      key: 'install',
      title: t('consoleMockup.installDependencies'),
      description: t('consoleMockup.packagesInstalled', { count: 478 }),
      duration: 9,
      ...DEPLOYMENT_LOGS.install
    },
    {
      key: 'build',
      title: t('consoleMockup.build'),
      description: t('consoleMockup.projectBuiltInto', { path: 'dist/' }),
      duration: 8,
      ...DEPLOYMENT_LOGS.build
    },
    {
      key: 'upload',
      title: t('consoleMockup.upload'),
      description: t('consoleMockup.staticAssetsUploaded'),
      duration: 5,
      ...DEPLOYMENT_LOGS.upload
    },
    {
      key: 'application',
      title: t('consoleMockup.application'),
      description: t('consoleMockup.applicationCacheCreated'),
      duration: 5,
      ...DEPLOYMENT_LOGS.application
    },
    {
      key: 'rules',
      title: t('consoleMockup.rulesEngine'),
      description: t('consoleMockup.rulesApplied'),
      duration: 4,
      ...DEPLOYMENT_LOGS.rules
    },
    {
      key: 'deploy',
      title: t('consoleMockup.publish'),
      description: t('consoleMockup.repositoryWiredPublished'),
      duration: 4,
      ...DEPLOYMENT_LOGS.deploy
    }
  ]
}

export const STEP_GAP_MS = 450

export const logViews = (
  t: UseTranslateReturn['t']
): { label: string; value: DeploymentLogView }[] => [
  { label: t('consoleMockup.phased'), value: 'phased' },
  { label: t('consoleMockup.complete'), value: 'complete' }
]

export type DeploymentPhase = 'running' | 'success' | 'error'

export type DeploymentStepStatus = 'success' | 'running' | 'error' | 'skipped' | 'pending'

export const STEP_TAGS: Partial<
  Record<DeploymentStepStatus, { label: MessageKey; severity: 'danger' | 'neutral' }>
> = {
  error: { label: 'consoleMockup.failed', severity: 'danger' },
  skipped: { label: 'consoleMockup.skipped', severity: 'neutral' }
}

export const tuplesFor = (step: DeploymentStep, failAt: string): DeploymentLogTuple[] => {
  if (step.key !== failAt || !step.failLogs?.length) return step.logs
  return step.failLogs.map(([time, message]) => [
    time,
    message,
    message.includes('[ERROR]') ? 'warning' : 'text'
  ])
}

export const stepStatusOf = (
  phase: DeploymentPhase,
  active: number,
  i: number
): DeploymentStepStatus => {
  if (phase === 'error') {
    if (i < active) return 'success'
    return i === active ? 'error' : 'skipped'
  }
  if (phase === 'success' || i < active) return 'success'
  if (i === active && phase === 'running') return 'running'
  return 'pending'
}

export const progressOf = (phase: DeploymentPhase, revealed: number[], total: number): number =>
  phase === 'success' ? 100 : Math.round((revealed.reduce((sum, n) => sum + n, 0) / total) * 100)

export const formatDuration = (s: number): string =>
  s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`

export const flatLines = (byStep: LogViewerLine[][]): LogViewerLine[] =>
  byStep.flatMap((lines, step) => lines.map((line) => ({ ...line, id: `${step}-${line.id}` })))

export const toLine = ([time, message, type]: DeploymentLogTuple, i: number): LogViewerLine => {
  const kind =
    type ??
    (message.includes('vulnerabilit')
      ? 'warning'
      : /successfully|finalized/.test(message)
        ? 'success'
        : 'text')
  return kind === 'warning'
    ? { id: String(i), time, type: 'text', level: 'warn', message }
    : { id: String(i), time, type: kind, message }
}

export const stepDurationLabel = (step: DeploymentStep, seconds: number): string => {
  if (step.durationLabel) return step.durationLabel
  return seconds > 0 ? formatDuration(seconds) : ''
}

export const outcomeOf = (
  t: UseTranslateReturn['t'],
  phase: DeploymentPhase,
  time: string
): string => {
  if (phase === 'success')
    return time ? t('consoleMockup.deployedIn', { time }) : t('consoleMockup.deployed')
  if (phase === 'error')
    return time ? t('consoleMockup.failedAfter', { time }) : t('consoleMockup.failed')
  return time
}

export const indexOfKey = (steps: DeploymentStep[], key: string): number =>
  key ? steps.findIndex((step) => step.key === key) : -1
