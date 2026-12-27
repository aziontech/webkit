import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import type { Component } from 'vue'

import DetailDnsZone from '../../../blocks/detail/detail-dns-zone/detail-dns-zone.vue'
import { sampleZone } from '../../../blocks/detail/detail-dns-zone/sample'
import DetailResource from '../../../blocks/detail/detail-resource/detail-resource.vue'
import { sampleResource } from '../../../blocks/detail/detail-resource/sample'
import ResourceBuild from '../../../blocks/detail/detail-resource/variants/resource-build.vue'
import ResourceVersions from '../../../blocks/detail/detail-resource/variants/resource-versions.vue'
import DetailVersion from '../../../blocks/detail/detail-version/detail-version.vue'
import { sampleVersionPage } from '../../../blocks/detail/detail-version/sample'
import EditResource from '../../../blocks/edit/edit-resource/edit-resource.vue'
import { sampleProject } from '../../../blocks/edit/edit-resource/sample'
import DeployableSettings from '../../../blocks/edit/edit-resource/variants/deployable-settings.vue'
import PolicySettings from '../../../blocks/edit/edit-resource/variants/policy-settings.vue'
import WafSettings from '../../../blocks/edit/edit-resource/variants/waf-settings.vue'
import ViewQueryEditor from '../../../blocks/view/view-query-editor/view-query-editor.vue'
import { useToastRegion } from '../toast-region'

useToastRegion()

afterEach(() => cleanup())

const pages: [string, Component, Record<string, unknown>, string, string][] = [
  ['detail-resource', DetailResource, { resource: sampleResource }, 'analytics-app', ''],
  ['detail-resource ResourceVersions', ResourceVersions, {}, 'analytics-app', 'Versions'],
  ['detail-resource ResourceBuild', ResourceBuild, {}, 'analytics-app', 'Build'],
  [
    'detail-dns-zone Records',
    DetailDnsZone,
    { tab: 'records', zone: sampleZone },
    'main-zone',
    'Records'
  ],
  ['detail-version', DetailVersion, sampleVersionPage, '', 'Settings'],
  ['edit-resource', EditResource, { resource: sampleProject }, 'web-app', 'Settings'],
  ['edit-resource PolicySettings', PolicySettings, {}, 'production-policy', 'Settings'],
  ['edit-resource WafSettings', WafSettings, {}, 'Core protection', 'Main settings'],
  ['edit-resource DeployableSettings', DeployableSettings, {}, 'resource-01', 'Settings'],
  ['view-query-editor', ViewQueryEditor, { name: 'orders-eu' }, 'orders-eu', '']
]

describe('tabbed pages: one h1, the resource, and tab headings one level down', () => {
  it.each(pages)('%s', (_name, page, props, resource, tabHeading) => {
    const view = render(page, { props })
    const h1s = view.container.querySelectorAll('h1')

    expect(h1s).toHaveLength(1)
    if (resource) expect(h1s[0]?.textContent?.trim()).toBe(resource)
    if (tabHeading) {
      const title = Array.from(
        view.container.querySelectorAll('[data-testid="page-header__title"]')
      ).find((heading) => heading.textContent?.trim() === tabHeading)
      expect(title?.tagName).toBe('H2')
    }
  })
})
