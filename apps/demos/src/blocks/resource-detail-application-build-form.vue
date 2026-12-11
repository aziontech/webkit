<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PasswordInput from '@aziontech/ui/password-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { buildCommandDefaults, buildToken } from './resource-detail.sample'
  import BuildBranchRow, { type BuildBranchRowMatch } from './resource-detail-build-branch-row.vue'
  import BuildCommandRow from './resource-detail-build-command-row.vue'
  import BuildRepositoryRow from './resource-detail-build-repository-row.vue'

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
    /** The hint of the Git repository band while no repository is connected. */
    connectHint?: string
    /** The Git provider authorization is in flight; Continue with GitHub spins. */
    connecting?: boolean
    /** The settings differ from the saved ones. */
    dirty: boolean
    /** A save is in flight. */
    saving: boolean
  }

  const props = withDefaults(defineProps<ApplicationBuildFormProps>(), {
    repository: '',
    connectHint: 'Connect a provider to build this application from a repository.',
    connecting: false
  })

  const connected = computed(() => props.repository !== '')

  const build = defineModel<ApplicationBuildSettings>('form', { required: true })

  const emit = defineEmits<{
    save: []
    discard: []
    'save-shortcut': []
    disconnect: [event: MouseEvent]
    connect: [event: MouseEvent]
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
      <Subheader
        title="Build"
        :description="
          connected
            ? 'How code reaches this application, and what the CLI builds it with.'
            : 'This application has no repository. Connect one here, or keep deploying from your terminal.'
        "
        size="small"
      />

      <form
        class="mt-(--layout-section-gap) flex min-w-0 flex-col"
        aria-label="Build settings"
        novalidate
        @submit.prevent="emit('save')"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">Build settings</legend>
          <SettingsGroup
            label="Git repository"
            :hint="
              connected
                ? 'The repository this application builds from, and the branches a push deploys.'
                : connectHint
            "
            anchor="git-repository"
          >
            <EmptyState
              v-if="!connected"
              key="connect"
              :heading-level="3"
              bordered
              size="medium"
              title="Connect your repository"
              description="Select a Git provider to connect your repository and start the deployment process."
              class="w-full"
            >
              <template #icon>
                <span class="relative flex size-10 items-center justify-center">
                  <span
                    aria-hidden="true"
                    class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5"
                  />
                  <span
                    aria-hidden="true"
                    class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
                  />
                  <span
                    class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
                  >
                    <i
                      class="az az-github text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </template>
              <template #actions>
                <Button
                  type="button"
                  label="Continue with GitHub"
                  icon="az az-github"
                  variant="secondary"
                  size="large"
                  class="self-center"
                  :loading="connecting"
                  @click="(event: MouseEvent) => emit('connect', event)"
                />
              </template>
            </EmptyState>
            <Card
              v-else
              key="repository"
              :padded="false"
            >
              <template #default>
                <Item.List>
                  <BuildRepositoryRow
                    :repository="repository"
                    @disconnect="(event: MouseEvent) => emit('disconnect', event)"
                  />
                  <BuildBranchRow
                    v-model="build.productionBranch"
                    v-model:match="build.productionBranchMatch"
                    title="Production branch"
                    hint="Pushes to the matching branches build and deploy to Production."
                  />
                  <BuildBranchRow
                    v-model="build.previewBranch"
                    v-model:match="build.previewBranchMatch"
                    title="Preview branch"
                    hint="Pushes to the matching branches deploy a preview with its own URL. Production is untouched."
                  />
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <SettingsGroup
            label="Build configuration"
            hint="How the CLI builds this application."
            anchor="build-configuration"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <BuildCommandRow
                    v-model="build.buildCommand"
                    v-model:override="build.buildCommandOverride"
                    title="Build command"
                    hint="The command that builds the application."
                    :default-command="buildCommandDefaults.buildCommand"
                  />
                  <BuildCommandRow
                    v-model="build.deployCommand"
                    v-model:override="build.deployCommandOverride"
                    title="Deploy command"
                    hint="The command that deploys the build."
                    :default-command="buildCommandDefaults.deployCommand"
                  />
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <SettingsGroup
            v-if="connected"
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
          >Saving changes…</span
        >
        <template v-else>You have unsaved changes.</template>
        <template #actions>
          <Button
            type="button"
            label="Discard"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="emit('discard')"
          />
          <Button
            variant="primary"
            size="medium"
            :loading="saving"
            @click="emit('save')"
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
</template>
