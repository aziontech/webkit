<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DetailSource, {
    type DetailSourceChange,
    type DetailSourceView
  } from '../blocks/detail-source.vue'
  import type {
    VersionDetailItem,
    VersionDetailLists
  } from '../blocks/detail-version.detail-version-lists'
  import { sampleNow } from '../blocks/detail-version.sample'
  import DetailVersion, {
    type VersionDetailActionRequest,
    type VersionDetailSave,
    type VersionDetailSettings,
    type VersionDetailTab,
    type VersionDetailVersion
  } from '../blocks/detail-version.vue'
  import RuleList, { type RuleListRule } from '../blocks/view-rule-list.vue'
  import ApplicationNotFound from '../components/application-not-found.vue'
  import {
    addVersion,
    applicationPath,
    applicationVersionPath,
    applicationVersions,
    deleteVersion,
    deployVersion,
    findApplication,
    removeVersionItem,
    saveVersionSettings,
    saveVersionSource,
    setVersionComment,
    setVersionState,
    submitVersionItem,
    versionContent,
    workingVersion
  } from '../lib/applications'

  const TABS: VersionDetailTab[] = [
    'main-settings',
    'source',
    'device-groups',
    'cache-settings',
    'functions-instances',
    'rules-engine'
  ]

  const route = useRoute()
  const router = useRouter()

  const name = computed(() => String(route.params.name ?? ''))
  const application = computed(() => findApplication(name.value))
  const base = computed(() => applicationPath(name.value))
  const resource = computed(() => ({ name: name.value, href: base.value }))
  const trail = computed(() => [
    { label: 'Applications', href: '/app/applications' },
    { label: name.value, href: base.value },
    { label: 'Versions', href: `${base.value}/versions` }
  ])

  const versions = computed(() => applicationVersions(name.value))
  const known = computed(() =>
    versions.value.some((entry) => entry.id === String(route.params.versionId ?? ''))
  )

  const versionId = computed<string>({
    get: () => String(route.params.versionId ?? ''),
    set: (id) => {
      if (id && id !== route.params.versionId)
        void router.push({ path: applicationVersionPath(name.value, id), query: route.query })
    }
  })

  watch(
    [known, application],
    () => {
      if (!application.value || known.value) return
      const fallback = workingVersion(name.value)
      if (fallback) void router.replace(applicationVersionPath(name.value, fallback.id))
    },
    { immediate: true }
  )

  const tab = computed<VersionDetailTab>({
    get: () => {
      const requested = String(route.query.tab ?? '') as VersionDetailTab
      return TABS.includes(requested) ? requested : 'main-settings'
    },
    set: (value) => {
      const { tab: _tab, ...query } = route.query
      void router.replace({ query: value === 'main-settings' ? query : { ...query, tab: value } })
    }
  })

  const content = computed(() => versionContent(name.value, versionId.value))
  const editedSettings = (): VersionDetailSettings => ({
    ...content.value.settings,
    modules: { ...content.value.settings.modules }
  })
  const settings = ref<VersionDetailSettings>(editedSettings())
  watch([name, versionId], () => (settings.value = editedSettings()))
  const savingList = ref(false)
  const lists = computed<VersionDetailLists>(() => ({
    deviceGroups: { records: content.value.deviceGroups, saving: savingList.value },
    cacheSettings: { records: content.value.cacheSettings, saving: savingList.value },
    functionInstances: { records: content.value.functionInstances, saving: savingList.value }
  }))

  const creating = ref(false)
  const reverting = ref(false)
  const building = ref(false)
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined
  let buildTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const SAVED: Record<VersionDetailSave['action'], string> = {
    save: 'Version saved.',
    build: 'Version saved and built.',
    deploy: 'Version built and deployed.'
  }

  const onSave = (_event: MouseEvent, { action, settings: saved }: VersionDetailSave) => {
    saveVersionSettings(name.value, versionId.value, saved)
    if (action === 'save') {
      toast.success(SAVED.save, { closable: true })
      return
    }
    const application = name.value
    const id = versionId.value
    building.value = true
    buildTimer = setTimeout(() => {
      building.value = false
      if (action === 'deploy') deployVersion(application, id)
      else setVersionState(application, id, 'ready')
      toast.success(SAVED[action], { closable: true })
    }, 1200)
  }

  const onCancelBuild = () => {
    clearTimeout(buildTimer)
    building.value = false
    toast.info('Build canceled.', { closable: true })
  }

  const runListChange = (apply: () => void, message: string) => {
    savingList.value = true
    setTimeout(() => {
      apply()
      savingList.value = false
      toast.success(message, { closable: true })
    }, 500)
  }

  const onItemSubmit = (_event: Event, item: VersionDetailItem) => {
    const application = name.value
    const id = versionId.value
    runListChange(
      () => submitVersionItem(application, id, item),
      `${item.record.name || 'Item'} saved.`
    )
  }

  const onItemRemove = (_event: MouseEvent, item: VersionDetailItem) => {
    const application = name.value
    const id = versionId.value
    runListChange(
      () => removeVersionItem(application, id, item),
      `${item.record.name || 'Item'} removed.`
    )
  }

  const onSaveDescription = (_event: MouseEvent, description: string) => {
    setVersionComment(name.value, versionId.value, description)
    toast.success('Description saved.', { closable: true })
  }

  const onAddVersion = () => {
    if (creating.value) return
    const application = name.value
    const source = versionId.value
    creating.value = true
    setTimeout(() => {
      const version = addVersion(application, source)
      creating.value = false
      versionId.value = version.id
      toast.success(`Version ${version.name} created.`, { closable: true })
    }, 900)
  }

  const onRedeploy = () => {
    const application = name.value
    const id = versionId.value
    toast.info('Redeploy started.', { closable: true })
    setTimeout(() => {
      deployVersion(application, id)
      toast.success('Version redeployed.', { closable: true })
    }, 1200)
  }

  const onRevert = (_event: MouseEvent, version: VersionDetailVersion) => {
    const application = name.value
    reverting.value = true
    setTimeout(() => {
      reverting.value = false
      deployVersion(application, version.id)
      toast.success(`Reverted to version ${version.name}.`, { closable: true })
    }, 900)
  }

  const onAction = (_event: MouseEvent | KeyboardEvent, request: VersionDetailActionRequest) => {
    if (request.action === 'deploy') {
      deployVersion(name.value, request.versionId)
      toast.success(`Version ${request.versionId} deployed.`, { closable: true })
    }
    if (request.action === 'archive') {
      setVersionState(name.value, request.versionId, 'archived')
      toast.success(`Version ${request.versionId} archived.`, { closable: true })
    }
    if (request.action === 'delete-version') {
      const application = name.value
      deleteVersion(application, request.versionId)
      toast.success(`Version ${request.versionId} deleted.`, { closable: true })
      void router.replace(`${applicationPath(application)}/versions`)
    }
  }

  const sourceView = ref<DetailSourceView>('read')
  const savingSource = ref(false)
  watch(versionId, () => (sourceView.value = 'read'))

  const onSaveSource = (_event: MouseEvent, changes: DetailSourceChange[]) => {
    const application = name.value
    const id = versionId.value
    savingSource.value = true
    setTimeout(() => {
      saveVersionSource(application, id, changes)
      savingSource.value = false
      sourceView.value = 'read'
      toast.success(changes.length === 1 ? '1 file saved.' : `${changes.length} files saved.`, {
        closable: true
      })
    }, 800)
  }

  const savingRules = ref(false)
  const onSaveRules = () => {
    if (savingRules.value) return
    savingRules.value = true
    setTimeout(() => {
      savingRules.value = false
      toast.success('Rule order saved.', { closable: true })
    }, 900)
  }

  const onEditRule = (_event: MouseEvent, rule: RuleListRule) =>
    router.push(`/app/secure/rules/${encodeURIComponent(rule.id)}/edit`)
</script>

<template>
  <DetailVersion
    v-if="application"
    v-model:version-id="versionId"
    v-model:tab="tab"
    v-model:settings="settings"
    :saved-settings="content.settings"
    :resource="resource"
    :versions="versions"
    :breadcrumbs="trail"
    :lists="lists"
    :now="sampleNow"
    :creating="creating"
    :reverting="reverting"
    :building="building"
    :loading="loading"
    @save="onSave"
    @cancel-build="onCancelBuild"
    @item-submit="onItemSubmit"
    @item-remove="onItemRemove"
    @save-description="onSaveDescription"
    @add-version="onAddVersion"
    @add-environment="toast.info('Adding an environment is not part of this demo.')"
    @redeploy="onRedeploy"
    @revert="onRevert"
    @action="onAction"
    @retry="refresh"
  >
    <template #source="{ readonly }">
      <DetailSource
        :key="versionId"
        v-model:view="sourceView"
        :files="content.files"
        :name="name"
        :readonly="readonly"
        :saving="savingSource"
        class="h-full!"
        @save="onSaveSource"
      />
    </template>
    <template #rules-engine="{ readonly }">
      <RuleList
        :readonly="readonly"
        :saving="savingRules"
        scrollable
        @create="router.push('/app/secure/rules/new')"
        @edit="onEditRule"
        @save="onSaveRules"
      />
    </template>
  </DetailVersion>
  <ApplicationNotFound
    v-else
    :name="name"
  />
</template>
