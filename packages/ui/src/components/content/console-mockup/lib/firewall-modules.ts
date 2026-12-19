import type { UseTranslateReturn } from '../../../../composables/use-translate'

export interface FirewallModule {
  key: string
  title: string
  description: string
  locked: boolean
}

export const firewallModules = (t: UseTranslateReturn['t']): FirewallModule[] => [
  {
    key: 'ddos',
    title: t('consoleMockup.ddosProtectionUnmetered'),
    description: t('consoleMockup.ddosModuleDescription'),
    locked: true
  },
  {
    key: 'functions',
    title: t('consoleMockup.functions'),
    description: t('consoleMockup.functionsModuleDescription'),
    locked: false
  },
  {
    key: 'network-shield',
    title: t('consoleMockup.networkShield'),
    description: t('consoleMockup.networkShieldModuleDescription'),
    locked: false
  },
  {
    key: 'waf',
    title: t('consoleMockup.webApplicationFirewall'),
    description: t('consoleMockup.wafModuleDescription'),
    locked: false
  }
]
