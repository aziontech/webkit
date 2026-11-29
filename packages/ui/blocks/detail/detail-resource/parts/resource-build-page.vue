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
  import { computed, reactive, ref } from 'vue'

  import { buildToken, resourceTabs as tabs } from '../sample'
  import ResourceBuildRepository from './resource-build-repository.vue'
  import ResourceTabBar from './resource-tab-bar.vue'
  import TabRouteEmpty from './tab-route-empty.vue'

  export interface ResourceBuildPageProps {
    /** A repository is connected: the Git repository band lists it with its branches instead of the connect card. */
    connected?: boolean
  }

  withDefaults(defineProps<ResourceBuildPageProps>(), {
    connected: false
  })

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const activeTab = ref('build')
  const tabLabel = computed(() => tabs.find((tab) => tab.value === activeTab.value)?.label ?? '')

  const buildDefaults = { buildCommand: 'platform build', deployCommand: 'platform deploy --local' }

  const settings = reactive({
    ...buildDefaults,
    productionBranch: 'main',
    previewBranch: 'develop'
  })
  const saving = ref(false)
  const baseline = ref(JSON.stringify(settings))
  const dirty = computed(() => JSON.stringify(settings) !== baseline.value)

  const save = () => {
    saving.value = true
    setTimeout(() => {
      baseline.value = JSON.stringify(settings)
      saving.value = false
    }, 800)
  }

  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    save()
  }

  const discard = () => {
    Object.assign(settings, JSON.parse(baseline.value) as typeof settings)
  }
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <ResourceTabBar
      v-model="activeTab"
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
                title="Build"
                :description="
                  connected
                    ? 'How code reaches this resource, and what the CLI builds it with.'
                    : 'This resource has no repository. Connect one here, or keep deploying from your terminal.'
                "
                size="small"
              >
                <template #actions>
                  <Button
                    label="Deploy"
                    icon="az az-cloud-upload"
                    variant="outline"
                    size="medium"
                  />
                </template>
              </PageHeader>

              <div class="mt-(--layout-section-gap) flex min-w-0 flex-col">
                <ResourceBuildRepository
                  :settings="settings"
                  :connected="connected"
                  :saving="saving"
                  @disconnect="(event: MouseEvent) => emit('disconnect', event)"
                />

                <SettingsGroup
                  label="Build configuration"
                  hint="How the CLI builds this resource."
                  anchor="build-configuration"
                >
                  <form
                    aria-label="Build configuration"
                    novalidate
                    @submit.prevent="save"
                  >
                    <Card :padded="false">
                      <template #default>
                        <fieldset
                          class="m-0 flex min-w-0 flex-col border-0 p-0"
                          :disabled="saving"
                        >
                          <legend class="sr-only">Build configuration</legend>
                          <Item.List>
                            <SettingsRow
                              title="Framework preset"
                              description="The preset the CLI builds with."
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <div class="flex flex-1 cursor-not-allowed">
                                  <Tooltip
                                    content="Detected from platform.config and can't be changed here."
                                    class="w-full"
                                  >
                                    <div class="pointer-events-none">
                                      <Input
                                        model-value="Next.js"
                                        size="large"
                                        disabled
                                        aria-label="Framework preset"
                                      />
                                    </div>
                                  </Tooltip>
                                </div>
                              </div>
                            </SettingsRow>

                            <SettingsRow
                              title="Build command"
                              description="The command that builds the resource."
                              stackable
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <Input
                                  v-model="settings.buildCommand"
                                  size="large"
                                  :disabled="saving"
                                  class="w-full"
                                  aria-label="Build command"
                                  monospace
                                  :spellcheck="false"
                                />
                              </div>
                            </SettingsRow>

                            <SettingsRow
                              title="Deploy command"
                              description="The command that deploys the build."
                              stackable
                            >
                              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                                <Input
                                  v-model="settings.deployCommand"
                                  size="large"
                                  :disabled="saving"
                                  class="w-full"
                                  aria-label="Deploy command"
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
                  label="Deployment"
                  hint="The personal token the workflow authenticates with, kept as a repository secret."
                  anchor="deployment"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          title="API token"
                          description="Stored as the PLATFORM_TOKEN GitHub secret."
                          stackable
                        >
                          <div class="flex w-full items-center gap-(--spacing-xs)">
                            <div class="min-w-0 flex-1">
                              <PasswordInput
                                :model-value="buildToken"
                                aria-label="API token"
                                autocomplete="off"
                                monospace
                                readonly
                              />
                            </div>
                            <CopyButton
                              variant="outline"
                              size="large"
                              :value="buildToken"
                              aria-label="Copy API token"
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
                  Build settings changed.
                  <span class="text-(--text-muted)"
                    >Saving applies them to the next push and build of this resource.</span
                  >
                </template>
                <template v-else>
                  Build configuration changed.
                  <span class="text-(--text-muted)"
                    >Saving applies it to the next build of this resource.</span
                  >
                </template>
                <template #actions>
                  <Button
                    type="button"
                    label="Discard"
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
                    Save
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
        :href="`/resources/analytics-app/${activeTab}`"
      />
    </div>
  </div>
</template>
