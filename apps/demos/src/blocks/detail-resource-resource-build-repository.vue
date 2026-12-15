<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import BuildBranchRow, { type BuildBranchRowMatch } from './detail-resource-build-branch-row.vue'
  import BuildRepositoryRow from './detail-resource-build-repository-row.vue'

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
    /** The connected repository, owner and name. */
    repository?: string
    /** The Git provider authorization is in flight; Continue with GitHub spins. */
    connecting?: boolean
    /** The band hint while a repository is connected; empty, the resource wording. */
    connectedHint?: string
    /** The band hint while no repository is connected; empty, the resource wording. */
    connectHint?: string
    /** The connect card description; empty, the resource wording. */
    connectDescription?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceBuildRepositoryProps>(), {
    repository: '',
    connecting: false,
    connectedHint: '',
    connectHint: '',
    connectDescription: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Disconnect was pressed on the connected repository. */
    disconnect: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
  }>()

  const settings = defineModel<ResourceBuildBranches>('settings', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.gitRepository"
    :hint="
      connected
        ? connectedHint || copy.gitRepositoryHint
        : connectHint || copy.gitRepositoryConnectHint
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
          <legend class="sr-only">{{ copy.gitRepository }}</legend>
          <Item.List>
            <BuildRepositoryRow
              :repository="repository"
              :labels="labels"
              @disconnect="(event: MouseEvent) => emit('disconnect', event)"
            />

            <BuildBranchRow
              v-model="settings.productionBranch"
              v-model:match="settings.productionBranchMatch"
              :title="copy.productionBranch"
              :hint="copy.productionBranchDescription"
              :labels="labels"
            />

            <BuildBranchRow
              v-model="settings.previewBranch"
              v-model:match="settings.previewBranchMatch"
              :title="copy.previewBranch"
              :hint="copy.previewBranchDescription"
              :labels="labels"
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
            :title="copy.connectRepository"
            :description="connectDescription || copy.connectRepositoryDescription"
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
                :loading="connecting"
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
