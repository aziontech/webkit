<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PasswordInput from '@aziontech/ui/password-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import { buildCommandDefaults, buildToken } from './detail-resource.sample'
  import type { BuildBranchRowMatch } from './detail-resource-build-branch-row.vue'
  import BuildCommandRow from './detail-resource-build-command-row.vue'
  import ResourceBuildRepository from './detail-resource-resource-build-repository.vue'

  /** The build settings of the application. */
  export interface ApplicationBuildSettings {
    /** Pushes to the matching branches deploy to Production. */
    productionBranch: string
    /** How a pushed branch is compared with the production branch. */
    productionBranchMatch: BuildBranchRowMatch
    /** Pushes to the matching branches deploy a preview. */
    previewBranch: string
    /** How a pushed branch is compared with the preview branch. */
    previewBranchMatch: BuildBranchRowMatch
    /** The command that builds the application while it is overridden. */
    buildCommand: string
    /** The build command replaces the default one. */
    buildCommandOverride: boolean
    /** The command that deploys the build while it is overridden. */
    deployCommand: string
    /** The deploy command replaces the default one. */
    deployCommandOverride: boolean
  }

  export interface ApplicationBuildFormProps {
    /** The connected repository, owner and name; empty, the Git repository band shows the connect state. */
    repository?: string
    /** The hint of the Git repository band while no repository is connected; empty, the default wording. */
    connectHint?: string
    /** The Git provider authorization is in flight; Continue with GitHub spins. */
    connecting?: boolean
    /** The settings differ from the saved ones. */
    dirty: boolean
    /** A save is in flight. */
    saving: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationBuildFormProps>(), {
    repository: '',
    connectHint: '',
    connecting: false,
    labels: () => ({})
  })

  const build = defineModel<ApplicationBuildSettings>('form', { required: true })

  const emit = defineEmits<{
    /** Save was pressed or the form was submitted, with the settings to store. */
    save: [event: Event, settings: ApplicationBuildSettings]
    /** Discard was pressed. */
    discard: []
    /** The save shortcut ran. */
    'save-shortcut': []
    /** Disconnect was pressed on the connected repository. */
    disconnect: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const connected = computed(() => props.repository !== '')
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
      <Subheader
        :title="copy.build"
        :description="connected ? copy.buildDescription : copy.applicationBuildNoRepository"
        size="small"
      />

      <form
        class="mt-(--layout-section-gap) flex min-w-0 flex-col"
        :aria-label="copy.buildSettings"
        novalidate
        @submit.prevent="(event: Event) => emit('save', event, { ...build })"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">{{ copy.buildSettings }}</legend>
          <ResourceBuildRepository
            v-model:settings="build"
            :repository="repository"
            :connected="connected"
            :connecting="connecting"
            :saving="saving"
            :connected-hint="copy.applicationRepositoryHint"
            :connect-hint="connectHint || copy.applicationConnectHint"
            :connect-title="copy.applicationConnectTitle"
            :connect-description="copy.applicationConnectDescription"
            bordered
            :labels="labels"
            @disconnect="(event: MouseEvent) => emit('disconnect', event)"
            @connect="(event: MouseEvent) => emit('connect', event)"
          />

          <SettingsGroup
            :label="copy.buildConfiguration"
            :hint="copy.buildConfigurationHint"
            anchor="build-configuration"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <BuildCommandRow
                    v-model="build.buildCommand"
                    v-model:override="build.buildCommandOverride"
                    :title="copy.buildCommand"
                    :hint="copy.buildCommandDescription"
                    :default-command="buildCommandDefaults.buildCommand"
                    :override-label="copy.overrideBuildCommand"
                    :labels="labels"
                  />
                  <BuildCommandRow
                    v-model="build.deployCommand"
                    v-model:override="build.deployCommandOverride"
                    :title="copy.deployCommand"
                    :hint="copy.deployCommandDescription"
                    :default-command="buildCommandDefaults.deployCommand"
                    :override-label="copy.overrideDeployCommand"
                    :labels="labels"
                  />
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <SettingsGroup
            v-if="connected"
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
        </fieldset>
      </form>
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
        @save="emit('save-shortcut')"
      >
        <span
          v-if="saving"
          data-testid="application-build-form__saving"
          >{{ copy.savingChanges }}</span
        >
        <template v-else>{{ copy.unsavedChanges }}</template>
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="emit('discard')"
          />
          <Button
            variant="primary"
            size="medium"
            :loading="saving"
            @click="(event: MouseEvent) => emit('save', event, { ...build })"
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
</template>
