<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy, resourceTabsOf } from '../resource-copy'
  import { buildToken, sampleResource } from '../sample'
  import ResourceBuildRepository from './resource-build-repository.vue'
  import ResourceTabBar from './resource-tab-bar.vue'
  import TabRouteEmpty from './tab-route-empty.vue'

  /** The build settings the page edits. */
  export interface ResourceBuildSettings {
    /** The command that builds the project. */
    buildCommand: string
    /** The command that deploys the build. */
    deployCommand: string
    /** The branch that deploys to Production. */
    productionBranch: string
    /** The branch that deploys to Preview. */
    previewBranch: string
  }

  export interface ResourceBuildPageProps {
    /** A repository is connected: the Git repository band lists it with its branches instead of the connect card. */
    connected?: boolean
    /** A save is in flight; the parent sets it while it stores the settings, and the settings count as saved when it turns false. */
    saving?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceBuildPageProps>(), {
    connected: false,
    saving: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Disconnect was pressed on the connected repository. */
    disconnect: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
    /** Deploy was pressed in the page header. */
    deploy: [event: MouseEvent]
    /** Save was pressed, the form was submitted or the save shortcut ran, with the settings to store. */
    save: [event: Event, settings: ResourceBuildSettings]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const activeTab = ref('build')
  const tabs = computed(() => resourceTabsOf(copy.value))
  const tabLabel = computed(
    () => tabs.value.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
  const FRAMEWORK_PRESET = 'Next.js'

  const buildDefaults = { buildCommand: 'platform build', deployCommand: 'platform deploy --local' }

  const settings = reactive<ResourceBuildSettings>({
    ...buildDefaults,
    productionBranch: 'main',
    previewBranch: 'develop'
  })
  const baseline = ref(JSON.stringify(settings))
  const dirty = computed(() => JSON.stringify(settings) !== baseline.value)
  let pending = ''

  const save = (event: Event) => {
    if (props.saving) return
    pending = JSON.stringify(settings)
    emit('save', event, { ...settings })
  }

  watch(
    () => props.saving,
    (now, before) => {
      if (before && !now && pending) {
        baseline.value = pending
        pending = ''
      }
    }
  )

  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || props.saving) return
    save(event)
  }

  const discard = () => {
    Object.assign(settings, JSON.parse(baseline.value) as typeof settings)
  }
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourceTabBar
      v-model="activeTab"
      :heading="sampleResource.name"
      :tabs="tabs"
    />

    <div
      v-if="activeTab === 'build'"
      class="relative flex min-h-0 flex-1 flex-col"
    >
      <section class="min-h-0 flex-1">
        <div class="flex min-h-full flex-col">
          <div class="flex min-w-0 flex-col">
            <div
              class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
            >
              <PageHeader
                :title="copy.build"
                :description="
                  connected ? copy.resourceBuildDescription : copy.resourceBuildNoRepository
                "
                size="small"
                :heading-level="2"
              >
                <template #actions>
                  <Button
                    :label="copy.deploy"
                    icon="az az-cloud-upload"
                    variant="outline"
                    size="medium"
                    @click="(event: MouseEvent) => emit('deploy', event)"
                  />
                </template>
              </PageHeader>

              <div class="mt-(--layout-section-gap) flex min-w-0 flex-col">
                <ResourceBuildRepository
                  :settings="settings"
                  :connected="connected"
                  :saving="saving"
                  :labels="labels"
                  @disconnect="(event: MouseEvent) => emit('disconnect', event)"
                  @connect="(event: MouseEvent) => emit('connect', event)"
                />

                <SettingsGroup
                  :label="copy.buildConfiguration"
                  :hint="copy.resourceBuildConfigurationHint"
                  anchor="build-configuration"
                >
                  <form
                    :aria-label="copy.buildConfiguration"
                    novalidate
                    @submit.prevent="save"
                  >
                    <Card :padded="false">
                      <template #default>
                        <fieldset
                          class="m-0 flex min-w-0 flex-col border-0 p-0"
                          :disabled="saving"
                        >
                          <legend class="sr-only">{{ copy.buildConfiguration }}</legend>
                          <Item.List>
                            <SettingsRow
                              :title="copy.frameworkPreset"
                              :description="copy.frameworkPresetDescription"
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <div class="flex flex-1">
                                  <Tooltip
                                    :content="copy.frameworkPresetLocked"
                                    class="w-full"
                                  >
                                    <Input
                                      :model-value="FRAMEWORK_PRESET"
                                      size="large"
                                      readonly
                                      :aria-label="copy.frameworkPreset"
                                    />
                                  </Tooltip>
                                </div>
                              </div>
                            </SettingsRow>

                            <SettingsRow
                              :title="copy.buildCommand"
                              :description="copy.resourceBuildCommandDescription"
                              stackable
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <Input
                                  v-model="settings.buildCommand"
                                  size="large"
                                  :disabled="saving"
                                  class="w-full"
                                  :aria-label="copy.buildCommand"
                                  monospace
                                  :spellcheck="false"
                                />
                              </div>
                            </SettingsRow>

                            <SettingsRow
                              :title="copy.deployCommand"
                              :description="copy.deployCommandDescription"
                              stackable
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <Input
                                  v-model="settings.deployCommand"
                                  size="large"
                                  :disabled="saving"
                                  class="w-full"
                                  :aria-label="copy.deployCommand"
                                  monospace
                                  :spellcheck="false"
                                />
                              </div>
                            </SettingsRow>
                          </Item.List>
                        </fieldset>
                      </template>
                    </Card>
                  </form>
                </SettingsGroup>

                <SettingsGroup
                  :label="copy.deployment"
                  :hint="copy.deploymentTokenHint"
                  anchor="deployment"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          :title="copy.apiToken"
                          :description="copy.apiTokenDescription"
                          stackable
                        >
                          <div class="flex w-full items-center gap-(--spacing-xs)">
                            <div class="min-w-0 flex-1">
                              <PasswordInput
                                :model-value="buildToken"
                                :aria-label="copy.apiToken"
                                autocomplete="off"
                                monospace
                                readonly
                              />
                            </div>
                            <CopyButton
                              variant="outline"
                              size="large"
                              :value="buildToken"
                              :aria-label="copy.copyApiToken"
                            />
                          </div>
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>
              </div>
            </div>

            <Transition
              enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
              enter-from-class="translate-y-2 opacity-0"
              leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
              leave-to-class="translate-y-2 opacity-0"
            >
              <SaveBar
                v-if="dirty || saving"
                shortcut="meta+s"
                @save="onSaveShortcut"
              >
                <template v-if="connected">
                  {{ copy.buildSettingsChanged }}
                  <span class="text-(--text-muted)">{{
                    copy.resourceBuildSettingsChangedHint
                  }}</span>
                </template>
                <template v-else>
                  {{ copy.buildConfigurationChanged }}
                  <span class="text-(--text-muted)">{{ copy.buildConfigurationChangedHint }}</span>
                </template>
                <template #actions>
                  <Button
                    type="button"
                    :label="copy.discard"
                    variant="outline"
                    size="medium"
                    :disabled="saving"
                    @click="discard"
                  />
                  <Button
                    variant="primary"
                    size="medium"
                    :loading="saving"
                    @click="save"
                    :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
                  >
                    {{ copy.save }}
                    <Kbd
                      meta
                      size="small"
                      aria-hidden="true"
                      >S</Kbd
                    >
                  </Button>
                </template>
              </SaveBar>
            </Transition>
          </div>
        </div>
      </section>
    </div>
    <div
      v-else
      class="relative flex min-h-0 flex-1 flex-col"
    >
      <TabRouteEmpty
        :label="tabLabel"
        :href="`/resources/analytics-app?tab=${activeTab}`"
        :labels="labels"
      />
    </div>
  </div>
</template>
