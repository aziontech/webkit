import type { MessageKey } from '../../../../i18n/types'

export interface ConsoleMockupShellRailGroup {
  key: string
  label: MessageKey | null
  entries: { key: string; icon: string; label: MessageKey }[]
}

export const CONSOLE_MOCKUP_SHELL_RAIL: ConsoleMockupShellRailGroup[] = [
  {
    key: 'start',
    label: null,
    entries: [
      { key: 'overview', icon: 'az az-home', label: 'consoleMockupShell.overview' },
      { key: 'workloads', icon: 'az az-workloads', label: 'consoleMockupShell.workloads' },
      { key: 'deployments', icon: 'az az-deploy-pillar', label: 'consoleMockupShell.deployments' }
    ]
  },
  {
    key: 'build',
    label: 'consoleMockupShell.build',
    entries: [
      { key: 'applications', icon: 'az az-applications', label: 'consoleMockupShell.applications' },
      { key: 'functions', icon: 'az az-functions', label: 'consoleMockupShell.functions' },
      { key: 'variables', icon: 'az az-variables', label: 'consoleMockupShell.variables' },
      { key: 'connectors', icon: 'az az-connectors', label: 'consoleMockupShell.connectors' },
      { key: 'custom-pages', icon: 'az az-custom-pages', label: 'consoleMockupShell.customPages' }
    ]
  },
  {
    key: 'secure',
    label: 'consoleMockupShell.secure',
    entries: [
      { key: 'firewall', icon: 'az az-firewall', label: 'consoleMockupShell.firewall' },
      { key: 'edge-dns', icon: 'az az-edge-dns', label: 'consoleMockupShell.edgeDns' },
      { key: 'waf-rules', icon: 'az az-waf', label: 'consoleMockupShell.wafRules' },
      {
        key: 'certificate-manager',
        icon: 'az az-certificate-manager',
        label: 'consoleMockupShell.certificateManager'
      }
    ]
  }
]

export const CONSOLE_MOCKUP_SHELL_LEGACY_TOKENS = {
  '--text-label-lg-font-weight': '500',
  '--text-label-md-font-weight': '500',
  '--text-label-sm-font-weight': '500',
  '--text-button-lg-font-weight': '600',
  '--text-button-md-font-weight': '600',
  '--text-tag-sm-font-weight': '600',
  '--text-tag-md-font-weight': '600',
  '--text-tag-sm-font-size': '0.6875rem',
  '--text-body-lg-line-height': '1.5',
  '--text-body-md-line-height': '1.5',
  '--text-body-sm-line-height': '1.5',
  '--text-body-xs-line-height': '1.5'
}

export const CONSOLE_MOCKUP_SHELL_FADE_CLASS =
  'pointer-events-none absolute inset-0 z-20 ' +
  'data-[fade=bottom]:[background-image:linear-gradient(to_bottom,transparent_var(--console-mockup-fade-start,55%),var(--console-mockup-fade-color,var(--bg-canvas))_var(--console-mockup-fade-end,100%))] ' +
  'data-[fade=left]:[background-image:linear-gradient(to_left,transparent_var(--console-mockup-fade-start,55%),var(--console-mockup-fade-color,var(--bg-canvas))_var(--console-mockup-fade-end,100%))] ' +
  'data-[fade=right]:[background-image:linear-gradient(to_right,transparent_var(--console-mockup-fade-start,55%),var(--console-mockup-fade-color,var(--bg-canvas))_var(--console-mockup-fade-end,100%))] ' +
  'data-[fade=top]:[background-image:linear-gradient(to_top,transparent_var(--console-mockup-fade-start,55%),var(--console-mockup-fade-color,var(--bg-canvas))_var(--console-mockup-fade-end,100%))] ' +
  'data-[fade=y]:[background-image:linear-gradient(to_bottom,var(--console-mockup-fade-color,var(--bg-canvas))_0%,transparent_var(--console-mockup-fade-edge,22%),transparent_calc(100%-var(--console-mockup-fade-edge,22%)),var(--console-mockup-fade-color,var(--bg-canvas))_100%)]'
