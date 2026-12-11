<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import type { ResourceDetailResource } from '../blocks/resource-detail.vue'
  import ResourceSummaryCard from '../blocks/resource-detail-resource-summary-card.vue'
  import { glyphOf } from '../blocks/view-card.frameworks'
  import ApplicationGetStarted from '../components/application-get-started.vue'
  import { getStartedGuide } from '../lib/application-get-started'
  import { useApplicationPage } from '../lib/application-page'
  import {
    applicationOrigin,
    applicationPath,
    applicationVersionPath,
    applicationVersions,
    connectApplicationRepository,
    currentDeployment,
    deployedVersion,
    workingVersion
  } from '../lib/applications'
  import { avatarOf } from '../lib/people'

  const router = useRouter()
  const { application } = useApplicationPage()

  const base = computed(() => applicationPath(application.value.name))
  const deployment = computed(() => currentDeployment(application.value.name))
  const live = computed(() => deployedVersion(application.value.name))
  const working = computed(() => workingVersion(application.value.name))
  const first = computed(() => applicationVersions(application.value.name).at(-1))
  const origin = computed(() => applicationOrigin(application.value.name))
  const guide = computed(() => getStartedGuide(origin.value.source, application.value.name))

  const SEVERITY = { Active: 'success', Degraded: 'warning', Inactive: 'neutral' } as const

  const summary = computed<ResourceDetailResource>(() => {
    const glyph = glyphOf(application.value.framework ?? '')
    return {
      name: application.value.name,
      domain: application.value.domain,
      deploymentId: deployment.value?.id ?? '',
      deploymentHref: deployment.value ? `/app/deployments/${deployment.value.id}` : '',
      environment: deployment.value?.environment ?? '',
      status: application.value.status,
      statusSeverity: SEVERITY[application.value.status],
      createdAt: new Date(first.value?.createdAt ?? Date.now()),
      createdBy: application.value.owner,
      createdByAvatar: avatarOf(application.value.owner),
      framework: glyph.label || 'No framework',
      frameworkIcon: glyph.icon
    }
  })

  const connect = () => {
    connectApplicationRepository(application.value.name)
    toast.success(`Connected ${origin.value.repository}.`, {
      description: `Pushes to ${origin.value.branch} now deploy to Production.`,
      closable: true
    })
  }

  const openDeployments = () => void router.push(`${base.value}/deployments`)

  const onAction = async (_event: Event, value: unknown) => {
    if (value === 'settings') void router.push(`${base.value}/build`)
    if (value === 'copy-url' && (await copyText(`https://${application.value.domain}`)))
      toast.success('URL copied.', { closable: true })
  }
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <section
      class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <ResourceSummaryCard
        :resource="summary"
        @action="onAction"
      >
        <template #source>
          <span
            v-if="origin.repository"
            class="flex min-w-0 items-center gap-(--spacing-sm)"
          >
            <TableCellLink
              :label="origin.repository"
              :href="`https://github.com/${origin.repository}`"
              icon="az az-github"
            />
            <TableCellLink
              :label="origin.branch"
              icon="az az-git-branch"
            />
          </span>
          <span
            v-else
            class="flex min-w-0 items-center gap-(--spacing-sm)"
          >
            <Button
              label="Connect Git Repository"
              variant="link"
              @click="router.push(`${base}/build`)"
            />
            <span
              v-if="origin.source !== 'platform'"
              class="flex min-w-0 items-center gap-(--spacing-2xs)"
            >
              <i
                :class="origin.source === 'drop' ? 'az az-cloud-upload' : 'az az-terminal'"
                class="shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{
                origin.source === 'drop' ? 'Drop' : 'CLI'
              }}</span>
            </span>
          </span>
        </template>
        <div
          class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
        >
          <template v-if="origin.source === 'git'">
            Every push to
            <code class="text-body-code-sm text-(--text-default)">{{ origin.branch }}</code>
            deploys this application to Production.
          </template>
          <template v-else-if="origin.source === 'cli'">
            Run
            <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
            in the linked project to ship a new version.
          </template>
          <template v-else-if="origin.source === 'drop'">
            Drop a new build anywhere on this page to deploy it.
          </template>
          <template v-else>Connect Git, run the CLI or drop your project to deploy it. </template>
          <template v-if="live"> Version {{ live.name }} serves Production. </template>
          <template v-if="working">
            Open
            <span class="inline-flex max-w-full align-bottom">
              <TableCellLink
                :label="working.name"
                :to="applicationVersionPath(application.name, working.id)"
                destination="Versions"
              />
            </span>
            to change its settings, source and rules.
          </template>
        </div>
      </ResourceSummaryCard>

      <ApplicationGetStarted
        v-if="guide"
        :guide="guide"
        @connect="connect"
        @deployments="openDeployments"
      />
    </section>
  </div>
</template>
