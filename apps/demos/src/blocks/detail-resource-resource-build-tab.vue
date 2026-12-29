<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import { BUILD_COMMAND_DEFAULTS, BUILD_SETTINGS_DEFAULTS } from './detail-resource.resource-defaults'
  import type { BuildBranchRowMatch } from './detail-resource-build-branch-row.vue'
  import BuildCommandRow from './detail-resource-build-command-row.vue'
  import BuildTokenGroup from './detail-resource-build-token-group.vue'
  import ResourceBuildRepository from './detail-resource-resource-build-repository.vue'

  /** The build settings the tab edits. */
  export interface ResourceBuildSettings {
    /** The command that builds the project while it is overridden. */
    buildCommand: string
    /** The build command replaces the default one. */
    buildCommandOverride: boolean
    /** The command that deploys the build while it is overridden. */
    deployCommand: string
    /** The deploy command replaces the default one. */
    deployCommandOverride: boolean
    /** Pushes to the matching branches deploy to Production. */
    productionBranch: string
    /** How a pushed branch is compared with the production branch. */
    productionBranchMatch: BuildBranchRowMatch
    /** Pushes to the matching branches deploy a preview. */
    previewBranch: string
    /** How a pushed branch is compared with the preview branch. */
    previewBranchMatch: BuildBranchRowMatch
  }

  export interface ResourceBuildEmits {
    /** The disconnect was confirmed in its dialog. */
    disconnect: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
    /** Deploy was pressed beside the Build heading. */
    deploy: [event: MouseEvent]
    /** Save was pressed, the form was submitted or the save shortcut ran, with the settings to store. */
    save: [event: Event, settings: ResourceBuildSettings]
  }

  export interface ResourceBuildTabProps {
    /** A repository is connected: the Git repository band lists it with its branches instead of the connect card. */
    connected?: boolean
    /** The stored build settings the form starts from; a later value replaces them, and unsaved edits stay. Left out, the defaults of a new resource. */
    settings?: ResourceBuildSettings
    /** The connected repository, owner and name. */
    repository?: string
    /** The framework preset the build runs with; empty hides its row. */
    framework?: string
    /** The API token the build deploys with; empty hides its band. */
    token?: string
    /** A save is in flight; the parent sets it while it stores the settings, and the settings count as saved when it turns false. */
    saving?: boolean
    /** Where Manage connected providers leads; empty hides the link. */
    providersHref?: string
    /** The disconnect request is in flight: the dialog stays open and Disconnect spins; when it ends with no `disconnectError`, the dialog closes. */
    disconnecting?: boolean
    /** Why the disconnect was refused, shown in the dialog, which stays open for another try. */
    disconnectError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceBuildTabProps>(), {
    connected: false,
    settings: undefined,
    repository: '',
    framework: '',
    token: '',
    saving: false,
    providersHref: '',
    disconnecting: false,
    disconnectError: '',
    labels: () => ({})
  })

  const emit = defineEmits<ResourceBuildEmits>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const stored = computed(() => JSON.stringify({ ...BUILD_SETTINGS_DEFAULTS, ...props.settings }))
  const form = reactive<ResourceBuildSettings>({ ...BUILD_SETTINGS_DEFAULTS, ...props.settings })
  const guard = useLeaveGuard(() => form, {
    scope: 'tab',
    onDiscard: (saved) => Object.assign(form, saved)
  })
  const dirty = guard.isDirty
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels
  const settingsOf = (text: string) => JSON.parse(text) as ResourceBuildSettings
  let pending = ''

  const save = (event: Event) => {
    if (props.saving) return
    pending = JSON.stringify(form)
    emit('save', event, { ...form })
  }

  watch(
    () => props.saving,
    (now, before) => {
      if (before && !now && pending) {
        guard.commit(settingsOf(pending))
        pending = ''
      }
    }
  )

  watch(stored, (next) => {
    const untouched = !dirty.value
    guard.commit(settingsOf(next))
    if (untouched) guard.discard()
  })

  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || props.saving) return
    save(event)
  }

  defineExpose({
    /** Asks before unsaved edits are lost; resolves true when the page may leave the tab. */
    confirmLeave: guard.confirmLeave
  })
</script>

<template>
  <section class="min-h-0 flex-1">
    <div class="flex min-h-full flex-col">
      <div class="flex min-w-0 flex-col">
        <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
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

          <div class="layout-section-start flex min-w-0 flex-col">
            <ResourceBuildRepository
              :settings="form"
              :repository="repository"
              :connected="connected"
              :saving="saving"
              :disconnecting="disconnecting"
              :disconnect-error="disconnectError"
              :providers-href="providersHref"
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
                          v-if="framework"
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
                                  :model-value="framework"
                                  size="large"
                                  readonly
                                  :aria-label="copy.frameworkPreset"
                                />
                              </Tooltip>
                            </div>
                          </div>
                        </SettingsRow>

                        <BuildCommandRow
                          v-model="form.buildCommand"
                          v-model:override="form.buildCommandOverride"
                          :title="copy.buildCommand"
                          :hint="copy.resourceBuildCommandDescription"
                          :default-command="BUILD_COMMAND_DEFAULTS.buildCommand"
                          :override-label="copy.overrideBuildCommand"
                          :labels="labels"
                        />

                        <BuildCommandRow
                          v-model="form.deployCommand"
                          v-model:override="form.deployCommandOverride"
                          :title="copy.deployCommand"
                          :hint="copy.deployCommandDescription"
                          :default-command="BUILD_COMMAND_DEFAULTS.deployCommand"
                          :override-label="copy.overrideDeployCommand"
                          :labels="labels"
                        />
                      </Item.List>
                    </fieldset>
                  </template>
                </Card>
              </form>
            </SettingsGroup>

            <BuildTokenGroup
              v-if="token"
              :token="token"
              :labels="labels"
            />
          </div>
        </div>

        <Transition
          enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          enter-from-class="translate-y-2 opacity-0"
          leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
          leave-to-class="translate-y-2 opacity-0"
        >
          <SaveBar
            v-if="dirty || saving"
            shortcut="meta+s"
            @save="onSaveShortcut"
          >
            <template v-if="saving">{{ copy.savingChanges }}</template>
            <template v-else>{{ copy.unsavedChanges }}</template>
            <template #actions>
              <Button
                type="button"
                :label="copy.discard"
                variant="outline"
                size="medium"
                :disabled="saving"
                @click="guard.discard()"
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

    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="outline"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </section>
</template>
