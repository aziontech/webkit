<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, nextTick, onMounted, reactive, ref, useId, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { sampleProjectModules } from './edit-resource.sample'
  import ProjectSubscriptionGroup from './edit-resource-project-subscription-group.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  /** The saved project settings, and the values a save sends. */
  export interface EditResourceProject {
    /** The project name. */
    name: string
    /** Whether the project serves traffic. */
    active: boolean
    /** Which modules are on, by module key. */
    modules: Record<string, boolean>
  }

  /** A tab of the resource page; the page is the Settings tab. */
  export type EditResourceTab = 'overview' | 'versions' | 'build' | 'deployments' | 'settings'

  export interface EditResourceProps {
    /** The saved settings; the form opens on them and Discard returns to them. Left out, an empty state takes the form's place. */
    resource?: EditResourceProject
    /** Unsaved edits the form opens with on top of the resource, so it starts dirty. */
    defaultDraft?: Partial<EditResourceProject>
    /** The version saved elsewhere after the form opened: a notice offers Reload, and Save asks before it overwrites. */
    stale?: EditResourceProject
    /** The save is in flight: the fields turn read-only, Discard locks and Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the error toast with Try again; the edits are kept. */
    error?: string
    /** Draws the resource's own tab bar and its hidden h1; false renders the page body alone, inside the app's own tabs. */
    pageTabs?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: EditResourceLabels
  }

  /** The block's own copy, from every settings page; any key replaces the English default. */
  export type EditResourceLabels = Partial<ResourceCopy>

  const props = withDefaults(defineProps<EditResourceProps>(), {
    resource: undefined,
    defaultDraft: () => ({}),
    stale: undefined,
    loading: false,
    error: '',
    pageTabs: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: EditResourceProject]
    discard: [event: MouseEvent]
  }>()

  const activeTab = defineModel<EditResourceTab>('tab', { default: 'settings' })

  defineSlots<{
    /** Sections after Subscription modules, inside the form, such as the Danger zone. */
    sections(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const resourceTabs = computed<{ value: EditResourceTab; label: string }[]>(() => [
    { value: 'overview', label: copy.value.tabOverview },
    { value: 'versions', label: copy.value.tabVersions },
    { value: 'build', label: copy.value.tabBuild },
    { value: 'deployments', label: copy.value.tabDeployments },
    { value: 'settings', label: copy.value.tabSettings }
  ])

  const copyOf = (project: EditResourceProject) =>
    JSON.parse(JSON.stringify(project)) as EditResourceProject
  const record = computed<EditResourceProject>(
    () => props.resource ?? { name: '', active: false, modules: {} }
  )
  const form = reactive<EditResourceProject>(copyOf(record.value))
  const saving = computed(() => props.loading)
  const baseline = ref(JSON.stringify(record.value))
  Object.assign(form, copyOf({ ...record.value, ...props.defaultDraft }))
  const dirty = computed(() => JSON.stringify(form) !== baseline.value)
  const guard = useLeaveGuard(() => form, {
    enabled: dirty,
    scope: 'tab',
    onDiscard: () => Object.assign(form, JSON.parse(baseline.value) as EditResourceProject)
  })
  watch(baseline, () => guard.commit())

  const freshness = ref<'conflict' | 'reloaded' | null>(props.stale ? 'conflict' : null)
  const overwriteOpen = ref(false)
  const noticeEl = ref<{ $el?: HTMLElement } | null>(null)
  let editsBeforeReload: EditResourceProject | null = null

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(freshness, (now) => {
    if (now === 'conflict') announce(`${copy.value.staleTitle} ${copy.value.staleBody}`)
    if (now === 'reloaded') announce(`${copy.value.reloadedTitle} ${copy.value.reloadedBody}`)
  })

  watch(
    () => props.stale,
    (next) => {
      freshness.value = next ? 'conflict' : null
      editsBeforeReload = null
    }
  )

  const reload = () => {
    if (!props.stale) return
    editsBeforeReload = copyOf(form)
    baseline.value = JSON.stringify(props.stale)
    Object.assign(form, copyOf(props.stale))
    freshness.value = 'reloaded'
    nextTick(() => noticeEl.value?.$el?.focus?.())
  }

  const undoReload = () => {
    if (editsBeforeReload) Object.assign(form, editsBeforeReload)
    editsBeforeReload = null
    freshness.value = 'conflict'
  }

  watch(
    () => JSON.stringify(record.value),
    (next) => {
      Object.assign(form, copyOf(record.value))
      baseline.value = next
    }
  )

  const nameError = ref(false)
  watch(
    () => form.name,
    () => {
      nameError.value = false
    }
  )

  const nameId = useId()
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const save = async (event: Event) => {
    if (saving.value) return
    if (!form.name.trim()) {
      nameError.value = true
      nextTick(() => nameEl.value?.focus())
      return
    }
    if (freshness.value === 'conflict') {
      overwriteOpen.value = true
      return
    }
    submit(event)
  }

  const submit = async (event: Event) => {
    toast.dismiss('resource-save')
    emit('submit', event, copyOf(form))
    await nextTick()
    if (props.loading || props.error) return
    baseline.value = JSON.stringify(form)
    freshness.value = null
  }

  const overwrite = (event: MouseEvent) => {
    overwriteOpen.value = false
    submit(event)
  }

  const showFailure = () => {
    toast.error(copy.value.projectSaveFailed, {
      id: 'resource-save',
      description: props.error,
      action: { label: copy.value.retry, onClick: (event: MouseEvent) => save(event) }
    })
  }

  onMounted(() => {
    if (props.error) showFailure()
  })

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now) return
      if (props.error) {
        showFailure()
        return
      }
      baseline.value = JSON.stringify(form)
      freshness.value = null
    }
  )

  const discard = (event: MouseEvent) => {
    if (freshness.value === 'conflict') {
      reload()
      return
    }
    Object.assign(form, JSON.parse(baseline.value) as EditResourceProject)
    freshness.value = null
    emit('discard', event)
  }

  defineExpose({
    /** Asks with the unsaved-changes dialog while the form holds edits; resolves true when the page may be left. */
    confirmLeave: () => guard.confirmLeave()
  })
</script>

<template>
  <div
    data-block="edit/edit-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <h1
      v-if="pageTabs"
      class="sr-only"
    >
      {{ record.name || copy.settingsTitle }}
    </h1>
    <div
      v-if="pageTabs"
      class="sticky top-0 z-10 bg-(--bg-canvas)"
    >
      <PageTabs v-model="activeTab">
        <Tabs.Trigger
          v-for="tab in resourceTabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
      </PageTabs>
    </div>

    <div class="relative flex min-h-0 flex-1 flex-col">
      <section class="min-h-0 flex-1">
        <EmptyState
          v-if="!resource"
          class="min-h-full"
          size="medium"
          icon="az az-settings"
          :title="copy.noProjectTitle"
          :description="copy.noProjectDescription"
        />
        <div
          v-else
          class="flex min-h-full flex-col"
        >
          <form
            class="flex min-h-full flex-col"
            :aria-label="copy.projectFormLabel"
            novalidate
            @submit.prevent="save"
          >
            <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
              <PageHeader
                :title="copy.settingsTitle"
                :description="copy.projectDescription"
                size="small"
                :heading-level="2"
              />

              <div
                v-if="stale"
                class="layout-section-start"
              >
                <Alert
                  v-if="freshness === 'conflict'"
                  key="conflict"
                  ref="noticeEl"
                  severity="warning"
                  data-testid="stale-record-notice"
                >
                  <strong class="[font-weight:inherit]">{{ copy.staleTitle }}</strong>
                  {{ copy.staleBody }}
                  <template #actions>
                    <Button
                      type="button"
                      :label="copy.reload"
                      variant="secondary"
                      size="medium"
                      icon="az az-refresh"
                      :disabled="saving"
                      @click="reload"
                    />
                  </template>
                </Alert>
                <Alert
                  v-else-if="freshness === 'reloaded'"
                  key="reloaded"
                  ref="noticeEl"
                  severity="info"
                  data-testid="stale-record-reloaded"
                >
                  <strong class="[font-weight:inherit]">{{ copy.reloadedTitle }}</strong>
                  {{ copy.reloadedBody }}
                  <template #actions>
                    <Button
                      type="button"
                      :label="copy.undo"
                      variant="secondary"
                      size="medium"
                      @click="undoReload"
                    />
                  </template>
                </Alert>
              </div>

              <fieldset class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0">
                <legend class="sr-only">{{ copy.projectFormLabel }}</legend>

                <SettingsGroup
                  :label="copy.generalLabel"
                  :hint="copy.projectGeneralHint"
                  anchor="general"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          :title="copy.nameTitle"
                          required
                          :description="copy.projectNameDescription"
                        >
                          <div class="flex w-full flex-col gap-(--spacing-xs)">
                            <Input
                              :id="nameId"
                              ref="nameEl"
                              v-model="form.name"
                              size="large"
                              :readonly="saving"
                              class="w-full"
                              :aria-label="copy.nameTitle"
                              required
                              :invalid="nameError"
                              :aria-describedby="nameError ? `${nameId}-message` : undefined"
                            />
                            <FieldError
                              v-if="nameError"
                              :id="`${nameId}-message`"
                              >{{ copy.requiredError }}</FieldError
                            >
                          </div>
                        </SettingsRow>
                        <SettingsRow
                          :title="copy.activeTitle"
                          :description="copy.projectActiveDescription"
                          variant="compact"
                        >
                          <Switch
                            v-model="form.active"
                            :aria-label="copy.activeTitle"
                            :readonly="saving"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <SettingsGroup
                  :label="copy.modulesLabel"
                  :hint="copy.projectModulesHint"
                  anchor="modules"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          v-for="mod in sampleProjectModules"
                          :key="mod.key"
                          :title="mod.title"
                          :description="mod.description"
                          variant="compact"
                        >
                          <Switch
                            v-model="form.modules[mod.key]"
                            :aria-label="mod.title"
                            :readonly="saving"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <ProjectSubscriptionGroup
                  v-model:modules="form.modules"
                  :labels="labels"
                />

                <slot name="sections" />
              </fieldset>
            </div>

            <SettingsSaveBar
              :visible="dirty || saving"
              :saving="saving"
              :discard-label="freshness === 'conflict' ? copy.discardAndReload : copy.discard"
              :guard="guard"
              :labels="labels"
              @save="save"
              @discard="discard"
            >
              {{ copy.projectChanged }}
              <span
                v-if="freshness === 'conflict'"
                class="text-(--text-muted)"
                >{{ copy.saveOverwrites }}</span
              >
              <span
                v-else
                class="text-(--text-muted)"
                >{{ copy.savePublishes }}</span
              >
            </SettingsSaveBar>
          </form>

          <ConfirmDialog
            v-model:open="overwriteOpen"
            :title="copy.overwriteTitle"
            :description="copy.overwriteDescription"
            :confirm-label="copy.overwriteConfirm"
            :cancel-label="copy.goBack"
            variant="primary"
            size="small"
            @confirm="overwrite"
          />
        </div>
      </section>
    </div>
  </div>
</template>
