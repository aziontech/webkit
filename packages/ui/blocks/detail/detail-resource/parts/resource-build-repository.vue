<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  /** The branches a push deploys. */
  export interface ResourceBuildBranches {
    /** Pushes to it deploy to Production. */
    productionBranch: string
    /** Pushes to it deploy a preview. */
    previewBranch: string
  }

  export interface ResourceBuildRepositoryProps {
    /** A repository is connected: the band lists it with its branches instead of the connect card. */
    connected: boolean
    /** A save is in flight. */
    saving: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceBuildRepositoryProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    /** Disconnect was pressed on the connected repository. */
    disconnect: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
  }>()

  const settings = defineModel<ResourceBuildBranches>('settings', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const repository = 'acme/analytics-app'
</script>

<template>
  <SettingsGroup
    :label="copy.gitRepository"
    :hint="connected ? copy.gitRepositoryHint : copy.gitRepositoryConnectHint"
    anchor="git-repository"
  >
    <Card
      key="repository"
      v-if="connected"
      :padded="false"
    >
      <template #default>
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="saving"
        >
          <legend class="sr-only">{{ copy.gitRepository }}</legend>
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
              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                <Input
                  v-model="settings.productionBranch"
                  size="large"
                  :disabled="saving"
                  class="w-full"
                  :aria-label="copy.productionBranch"
                  monospace
                  :spellcheck="false"
                />
              </div>
            </SettingsRow>

            <SettingsRow
              :title="copy.previewBranch"
              :description="copy.previewBranchDescription"
              stackable
            >
              <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                <Input
                  v-model="settings.previewBranch"
                  size="large"
                  :disabled="saving"
                  class="w-full"
                  :aria-label="copy.previewBranch"
                  monospace
                  :spellcheck="false"
                />
              </div>
            </SettingsRow>
          </Item.List>
        </fieldset>
      </template>
    </Card>
    <Card
      v-else
      key="connect"
    >
      <template #default>
        <div
          class="flex rounded-(--shape-card) border border-dashed border-(--border-default) bg-(--bg-surface-raised) lg:min-h-0 lg:flex-1"
        >
          <EmptyState
            :heading-level="3"
            size="medium"
            :title="copy.connectRepository"
            :description="copy.connectRepositoryDescription"
            class="w-full"
          >
            <template #icon>
              <span class="relative flex size-10 items-center justify-center">
                <span
                  aria-hidden="true"
                  class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-xl,12px)] border border-(--border-strong) bg-(--bg-canvas) opacity-5"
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
                :label="copy.continueWithGithub"
                icon="az az-github"
                variant="secondary"
                size="large"
                @click="(event: MouseEvent) => emit('connect', event)"
              />
              <Link
                :label="copy.manageProviders"
                href="https://example.com/settings/integrations"
                size="large"
              />
            </template>
          </EmptyState>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
