<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import BuildBranchRow, { type BuildBranchRowMatch } from './detail-resource-build-branch-row.vue'
  import BuildRepositoryRow from './detail-resource-build-repository-row.vue'
  import ResourceBuildGitMark from './detail-resource-resource-build-git-mark.vue'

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
    /** The connect card title; empty, the resource wording. */
    connectTitle?: string
    /** The connect card description; empty, the resource wording. */
    connectDescription?: string
    /** The connect state is a bordered empty state with the GitHub button alone, instead of the dashed card. */
    bordered?: boolean
    /** Where Manage connected providers leads; empty hides the link. */
    providersHref?: string
    /** The disconnect request is in flight: the dialog stays open and Disconnect spins; when it ends with no `disconnectError`, the dialog closes. */
    disconnecting?: boolean
    /** Why the disconnect was refused, shown in the dialog, which stays open for another try. */
    disconnectError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceBuildRepositoryProps>(), {
    repository: '',
    connecting: false,
    connectedHint: '',
    connectHint: '',
    connectTitle: '',
    connectDescription: '',
    bordered: false,
    providersHref: '',
    disconnecting: false,
    disconnectError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** The disconnect was confirmed in its dialog. */
    disconnect: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
  }>()

  const settings = defineModel<ResourceBuildBranches>('settings', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const disconnectOpen = ref(false)
  const disconnectFailure = ref('')
  const disconnect = (event: MouseEvent) => {
    if (!props.disconnecting) emit('disconnect', event)
  }
  watch(disconnectOpen, (isOpen) => {
    if (isOpen) disconnectFailure.value = ''
  })
  watch([() => props.disconnecting, () => props.disconnectError], ([busy, message], [wasBusy]) => {
    disconnectFailure.value = busy || !disconnectOpen.value ? '' : message
    if (wasBusy && !busy && !message) disconnectOpen.value = false
  })
  watch(
    () => props.connected,
    (connected) => {
      if (!connected) disconnectOpen.value = false
    }
  )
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
              @disconnect="disconnectOpen = true"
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
    <EmptyState
      v-else-if="bordered"
      key="connect-bordered"
      :heading-level="3"
      bordered
      size="medium"
      :title="connectTitle || copy.connectRepository"
      :description="connectDescription || copy.connectRepositoryDescription"
      class="w-full"
    >
      <template #icon>
        <ResourceBuildGitMark />
      </template>
      <template #actions>
        <Button
          type="button"
          :label="copy.continueWithGithub"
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
      key="connect"
    >
      <template #default>
        <div
          class="flex rounded-(--shape-card) border border-dashed border-(--border-default) bg-(--bg-surface-raised) lg:min-h-0 lg:flex-1"
        >
          <EmptyState
            :heading-level="3"
            size="medium"
            :title="connectTitle || copy.connectRepository"
            :description="connectDescription || copy.connectRepositoryDescription"
            class="w-full"
          >
            <template #icon>
              <ResourceBuildGitMark />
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
                v-if="providersHref"
                :label="copy.manageProviders"
                :href="providersHref"
                size="large"
              />
            </template>
          </EmptyState>
        </div>
      </template>
    </Card>

    <ConfirmDialog
      v-model:open="disconnectOpen"
      :title="copy.disconnectTitle"
      :description="copy.disconnectDescription"
      :confirm-label="copy.disconnect"
      :loading="disconnecting"
      @confirm="disconnect"
    >
      <template
        v-if="disconnectFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="disconnectFailure"
        />
      </template>
    </ConfirmDialog>
  </SettingsGroup>
</template>
