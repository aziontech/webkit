<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'

  import { buildRepository } from '../sample'
  import BuildBranchRow, { type BuildBranchRowMatch } from './build-branch-row.vue'
  import BuildRepositoryRow from './build-repository-row.vue'

  /** The branches a push deploys. */
  export interface ResourceBuildBranches {
    /** Pushes to the matching branches deploy to Production. */
    productionBranch: string
    /** How a pushed branch is compared with the production branch. */
    productionBranchMatch: BuildBranchRowMatch
    /** Pushes to the matching branches deploy a preview. */
    previewBranch: string
    /** How a pushed branch is compared with the preview branch. */
    previewBranchMatch: BuildBranchRowMatch
  }

  export interface ResourceBuildRepositoryProps {
    /** A repository is connected: the band lists it with its branches instead of the connect card. */
    connected: boolean
    /** A save is in flight. */
    saving: boolean
  }

  defineProps<ResourceBuildRepositoryProps>()

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const settings = defineModel<ResourceBuildBranches>('settings', { required: true })
</script>

<template>
  <SettingsGroup
    label="Git repository"
    :hint="
      connected
        ? 'The repository this resource builds from, and the branches a push deploys.'
        : 'Connect a provider to build this resource from a repository.'
    "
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
          <legend class="sr-only">Git repository</legend>
          <Item.List>
            <BuildRepositoryRow
              :repository="buildRepository"
              @disconnect="(event: MouseEvent) => emit('disconnect', event)"
            />

            <BuildBranchRow
              v-model="settings.productionBranch"
              v-model:match="settings.productionBranchMatch"
              title="Production branch"
              hint="Pushes to the matching branches build and deploy to Production."
            />

            <BuildBranchRow
              v-model="settings.previewBranch"
              v-model:match="settings.previewBranchMatch"
              title="Preview branch"
              hint="Pushes to the matching branches deploy a preview with its own URL. Production is untouched."
            />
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
            title="Connect Git repository"
            description="Select a Git provider, then select the repository this resource builds from. Until then, new code reaches it from the CLI only."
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
                label="Continue with GitHub"
                icon="az az-github"
                variant="secondary"
                size="large"
              />
              <Link
                label="Manage connected providers"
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
