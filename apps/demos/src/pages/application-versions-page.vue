<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleNow } from '../blocks/detail-version.sample'
  import type { ResourceVersionRow } from '../blocks/resource-detail.sample'
  import ResourceVersionsTable, {
    type ResourceVersionState
  } from '../blocks/resource-detail-resource-versions-table.vue'
  import { useApplicationPage } from '../lib/application-page'
  import {
    addVersion,
    applicationVersionPath,
    applicationVersions,
    deployVersion,
    workingVersion
  } from '../lib/applications'

  const STATES: Record<string, ResourceVersionState> = {
    draft: { label: 'Draft', severity: 'neutral' },
    building: { label: 'Building', severity: 'info' },
    failed: { label: 'Failed', severity: 'danger' },
    ready: { label: 'Ready', severity: 'success' },
    deploying: { label: 'Deploying', severity: 'info' },
    deployed: { label: 'Deployed', variant: 'primary' },
    archived: { label: 'Archived', severity: 'neutral' }
  }

  const router = useRouter()
  const { application } = useApplicationPage()

  const rows = computed<ResourceVersionRow[]>(() =>
    applicationVersions(application.value.name).map((entry) => ({
      id: entry.id,
      name: entry.name,
      state: entry.state,
      description: entry.comment,
      author: entry.author,
      authorAvatar: entry.authorAvatar,
      createdAt: entry.createdAt
    }))
  )

  const versionHref = (version: ResourceVersionRow) =>
    applicationVersionPath(application.value.name, version.id)

  const loading = ref(false)
  const creating = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onAddVersion = () => {
    if (creating.value) return
    const name = application.value.name
    creating.value = true
    setTimeout(() => {
      const version = addVersion(name, workingVersion(name)?.id ?? '')
      creating.value = false
      toast.success(`Version ${version.name} created.`, { closable: true })
      void router.push(applicationVersionPath(name, version.id))
    }, 900)
  }

  const onDeploy = (_event: Event, version: ResourceVersionRow) => {
    deployVersion(application.value.name, version.id)
    toast.success(`Version ${version.name} deployed.`, {
      description: `${application.value.name} serves it in Production.`,
      closable: true
    })
  }

  const onOpen = (_event: Event, version: ResourceVersionRow) => {
    void router.push(versionHref(version))
  }
</script>

<template>
  <ConfigProvider
    :now="sampleNow"
    class="flex min-h-0 flex-1 flex-col"
  >
    <div
      class="layout-column layout-boundary flex min-w-0 flex-1 flex-col pb-(--layout-section-gap)"
    >
      <PageHeader
        title="Versions"
        description="Each version is an isolated snapshot of this application's settings, source and rules. Open one to view it, or deploy a Ready version."
        size="small"
      >
        <template #actions>
          <Button
            label="New version"
            icon="az az-plus"
            variant="outline"
            size="medium"
            :loading="creating"
            @click="onAddVersion"
          />
        </template>
      </PageHeader>

      <ResourceVersionsTable
        :versions="rows"
        :states="STATES"
        :deployable-states="['ready']"
        :loading="loading"
        :export-name="`${application.name}-versions.csv`"
        :version-href="versionHref"
        @refresh="refresh"
        @open="onOpen"
        @deploy="onDeploy"
      />
    </div>
  </ConfigProvider>
</template>
