<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import Link from '@aziontech/ui/link'
  import PasswordInput from '@aziontech/ui/password-input'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import { buildToken } from '../sample'

  /** The build settings of the application. */
  export interface ApplicationBuildSettings {
    /** Pushes to it deploy to Production. */
    productionBranch: string
    /** Pushes to it deploy a preview. */
    previewBranch: string
    /** The command that builds the application. */
    buildCommand: string
    /** The command that deploys the build. */
    deployCommand: string
  }

  export interface ApplicationBuildFormProps {
    /** The connected repository, owner and name. */
    repository: string
    /** The settings differ from the saved ones. */
    dirty: boolean
    /** A save is in flight. */
    saving: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationBuildFormProps>(), { labels: () => ({}) })

  const build = defineModel<ApplicationBuildSettings>('form', { required: true })

  const emit = defineEmits<{
    save: [event: Event, settings: ApplicationBuildSettings]
    discard: []
    'save-shortcut': []
    disconnect: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <div
    class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
  >
    <Subheader
      :title="copy.build"
      :description="copy.buildDescription"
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
        <SettingsGroup
          :label="copy.gitRepository"
          :hint="copy.applicationRepositoryHint"
          anchor="git-repository"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.connectedRepository"
                  variant="compact"
                  stackable
                >
                  <template #description>
                    <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
                      <i
                        class="az az-github shrink-0"
                        aria-hidden="true"
                      />
                      <Link
                        inline
                        :label="repository"
                        :href="`https://github.example.com/${repository}`"
                        target="_blank"
                      />
                    </span>
                  </template>
                  <Button
                    type="button"
                    :label="copy.disconnect"
                    variant="danger"
                    size="small"
                    @click="(event: MouseEvent) => emit('disconnect', event)"
                  />
                </SettingsRow>
                <SettingsRow
                  :title="copy.productionBranch"
                  :description="copy.productionBranchDescription"
                  stackable
                >
                  <Input
                    v-model="build.productionBranch"
                    size="large"
                    class="w-full"
                    :aria-label="copy.productionBranch"
                    monospace
                    :spellcheck="false"
                  />
                </SettingsRow>
                <SettingsRow
                  :title="copy.previewBranch"
                  :description="copy.previewBranchDescription"
                  stackable
                >
                  <Input
                    v-model="build.previewBranch"
                    size="large"
                    class="w-full"
                    :aria-label="copy.previewBranch"
                    monospace
                    :spellcheck="false"
                  />
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>

        <SettingsGroup
          :label="copy.buildConfiguration"
          :hint="copy.buildConfigurationHint"
          anchor="build-configuration"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.buildCommand"
                  :description="copy.buildCommandDescription"
                  stackable
                >
                  <Input
                    v-model="build.buildCommand"
                    size="large"
                    class="w-full"
                    :aria-label="copy.buildCommand"
                    monospace
                    :spellcheck="false"
                  />
                </SettingsRow>
                <SettingsRow
                  :title="copy.deployCommand"
                  :description="copy.deployCommandDescription"
                  stackable
                >
                  <Input
                    v-model="build.deployCommand"
                    size="large"
                    class="w-full"
                    :aria-label="copy.deployCommand"
                    monospace
                    :spellcheck="false"
                  />
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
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
      </fieldset>
    </form>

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
        {{ copy.buildSettingsChanged }}
        <span class="text-(--text-muted)">{{ copy.buildSettingsChangedHint }}</span>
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
