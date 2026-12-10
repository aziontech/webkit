<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './lib/resource-copy'
  import SettingsSaveBar from './parts/settings-save-bar.vue'
  import {
    sampleProject,
    sampleProjectModules,
    sampleProjectTabs,
    sampleSubscriptionModules
  } from './sample'

  /** The saved project settings, and the values a save sends. */
  export interface EditResourceProject {
    /** The project name. */
    name: string
    /** Whether the project serves traffic. */
    active: boolean
    /** Which modules are on, by module key. */
    modules: Record<string, boolean>
  }

  export interface EditResourceProps {
    /** The saved settings; the form opens on them and Discard returns to them. Left out, the sample renders. */
    resource?: EditResourceProject
    /** Unsaved edits the form opens with on top of the resource, so it starts dirty. */
    defaultDraft?: Partial<EditResourceProject>
    /** The version saved elsewhere after the form opened: a notice offers Reload, and Save asks before it overwrites. */
    stale?: EditResourceProject
    /** The save is in flight: the fields turn read-only, Discard locks and Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the error toast with Retry; the edits are kept. */
    error?: string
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
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: EditResourceProject]
    discard: [event: MouseEvent]
  }>()

  const activeTab = defineModel<string>('tab', { default: 'main-settings' })

  defineSlots<{
    /** Sections after Subscription modules, inside the form, such as the Danger zone. */
    sections(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const copyOf = (project: EditResourceProject) =>
    JSON.parse(JSON.stringify(project)) as EditResourceProject
  const record = computed<EditResourceProject>(() => props.resource ?? sampleProject)
  const form = reactive<EditResourceProject>(copyOf(record.value))
  const saving = computed(() => props.loading)
  const baseline = ref(JSON.stringify(record.value))
  Object.assign(form, copyOf({ ...record.value, ...props.defaultDraft }))
  const dirty = computed(() => JSON.stringify(form) !== baseline.value)
  const SAVE_TOAST = 'resource-save'

  const freshness = ref<'conflict' | 'reloaded' | null>(props.stale ? 'conflict' : null)
  const overwriteOpen = ref(false)
  const noticeEl = ref<{ $el?: HTMLElement } | null>(null)
  let editsBeforeReload: EditResourceProject | null = null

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

  const save = async (event: Event) => {
    if (saving.value) return
    if (!form.name.trim()) {
      nameError.value = true
      nextTick(() => document.getElementById('resource-name')?.focus())
      return
    }
    if (freshness.value === 'conflict') {
      overwriteOpen.value = true
      return
    }
    submit(event)
  }

  const submit = async (event: Event) => {
    toast.dismiss(SAVE_TOAST)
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
      id: SAVE_TOAST,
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
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="sticky top-0 z-1 bg-(--bg-canvas)">
      <PageTabs v-model="activeTab">
        <Tabs.Trigger
          v-for="tab in sampleProjectTabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
      </PageTabs>
    </div>

    <div class="relative flex min-h-0 flex-1 flex-col">
      <section class="min-h-0 flex-1">
        <div class="flex min-h-full flex-col">
          <form
            class="flex min-h-full flex-col"
            :aria-label="copy.projectFormLabel"
            novalidate
            @submit.prevent="save"
          >
            <div
              class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
            >
              <PageHeader
                :title="copy.settingsTitle"
                :description="copy.projectDescription"
                size="small"
              />

              <div
                v-if="stale"
                class="mt-(--layout-section-gap)"
                aria-live="polite"
              >
                <Alert
                  v-if="freshness === 'conflict'"
                  key="conflict"
                  ref="noticeEl"
                  severity="warning"
                  data-testid="stale-record-notice"
                >
                  <strong class="font-medium">{{ copy.staleTitle }}</strong>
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
                  <strong class="font-medium">{{ copy.reloadedTitle }}</strong>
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

              <fieldset
                :data-stale="stale ? '' : null"
                class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0 data-[stale]:mt-(--spacing-lg)"
              >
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
                              id="resource-name"
                              v-model="form.name"
                              size="large"
                              :readonly="saving"
                              class="w-full"
                              :aria-label="copy.nameTitle"
                              required
                              :invalid="nameError"
                              :aria-describedby="nameError ? 'resource-name-message' : undefined"
                            />
                            <FieldError
                              v-if="nameError"
                              id="resource-name-message"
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

                <SettingsGroup
                  :label="copy.subscriptionModulesLabel"
                  :hint="copy.subscriptionModulesHint"
                  anchor="subscription-modules"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          v-for="mod in sampleSubscriptionModules"
                          :key="mod.key"
                          :title="mod.title"
                          variant="compact"
                        >
                          <template #description>
                            <span class="flex flex-col items-start gap-(--spacing-2xs)">
                              <span>{{ mod.description }}</span>
                              <span class="sm:hidden">
                                <Link
                                  :label="copy.contactSales"
                                  href="https://example.com/contact-sales"
                                  target="_blank"
                                  size="small"
                                  :aria-label="copy.contactSalesAbout(mod.title)"
                                />
                              </span>
                            </span>
                          </template>
                          <div class="flex items-center gap-(--spacing-sm)">
                            <span class="max-sm:hidden">
                              <Link
                                :label="copy.contactSales"
                                href="https://example.com/contact-sales"
                                target="_blank"
                                size="small"
                                :aria-label="copy.contactSalesAbout(mod.title)"
                              />
                            </span>
                            <Tooltip :content="copy.contactSalesHint">
                              <Switch
                                v-model="form.modules[mod.key]"
                                readonly
                                :aria-label="mod.title"
                              />
                            </Tooltip>
                          </div>
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <slot name="sections" />
              </fieldset>
            </div>

            <SettingsSaveBar
              :visible="dirty || saving"
              :saving="saving"
              :discard-label="freshness === 'conflict' ? copy.discardAndReload : copy.discard"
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
