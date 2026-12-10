<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Spinner from '@aziontech/ui/spinner'
  import SplitButton from '@aziontech/ui/split-button'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import type { VersionDetailRevertDiff, VersionDetailVersion } from '../detail-version.vue'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import RevertDiff from './revert-diff.vue'

  export interface VersionBarProps {
    /** The version the page is on. */
    viewed: VersionDetailVersion
    /** The version a revert replaces: the deployed one. */
    version: VersionDetailVersion
    /** What the revert changes. */
    revertDiff: VersionDetailRevertDiff
    /** A new version is being copied from the viewed one. */
    creating: boolean
    /** A revert to the viewed version is running. */
    reverting: boolean
    /** Why the page cannot tell which version serves traffic; empty when it can. */
    liveUnknownReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionBarProps>(), {
    liveUnknownReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: MouseEvent, action: string]
    'add-version': [event: MouseEvent]
    redeploy: [event: MouseEvent]
    revert: [event: MouseEvent]
  }>()

  const saveAction = ref<string | undefined>('deploy')
  const confirmOpen = ref(false)

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const saveOptions = computed(() => [
    { label: copy.value.saveAndDeploy, value: 'deploy' },
    { label: copy.value.saveAndBuild, value: 'build' },
    { label: copy.value.save, value: 'save' }
  ])

  const isDraft = computed(() => props.viewed.state === 'draft')
  const liveUnknown = computed(
    () =>
      props.viewed.state === 'ready' &&
      (props.liveUnknownReason !== '' || props.version.id === props.viewed.id)
  )
  const statusLabel = computed(() => {
    if (props.creating) return copy.value.creatingVersion
    if (props.reverting) return copy.value.revertingTo(props.viewed.name)
    if (isDraft.value) return copy.value.stateDraft
    if (props.viewed.state === 'unknown') return copy.value.viewingUnknown
    if (liveUnknown.value) return copy.value.viewingBuilt
    return props.viewed.state === 'deployed'
      ? copy.value.viewingDeployed
      : copy.value.viewingEarlier
  })
  const statusLine = computed(() => {
    if (props.creating) return copy.value.copyingInto(props.viewed.name)
    if (isDraft.value) return copy.value.draftLine
    if (liveUnknown.value) return props.liveUnknownReason || copy.value.liveUnknownLine
    return props.viewed.comment
  })

  const save = (event: MouseEvent) => emit('save', event, saveAction.value ?? 'deploy')
  const confirmDeploy = (event: MouseEvent) => {
    confirmOpen.value = false
    emit('redeploy', event)
  }
  const confirmRevert = (event: MouseEvent) => {
    confirmOpen.value = false
    emit('revert', event)
  }
</script>

<template>
  <footer
    class="flex min-h-14 shrink-0 flex-col border-t border-(--border-default) bg-(--bg-surface)"
    data-testid="version-detail-bar"
  >
    <div
      class="layout-boundary-inline flex min-w-0 flex-1 flex-wrap items-center gap-(--spacing-sm) py-(--spacing-xs) sm:flex-nowrap"
    >
      <span
        v-if="creating || isDraft"
        class="hidden size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) md:flex"
        aria-hidden="true"
      >
        <span
          v-if="creating"
          class="flex size-4"
        >
          <Spinner class="w-full" />
        </span>
        <i
          v-else
          class="az az-file-pen text-body-sm text-(--text-default)"
        />
      </span>
      <div
        class="flex min-w-0 flex-[1_1_100%] flex-col sm:flex-1"
        role="status"
      >
        <div class="flex min-w-0 items-center gap-(--spacing-xs)">
          <span class="truncate text-body-sm text-(--text-default)">{{ statusLabel }}</span>
          <span
            v-if="!creating"
            class="hidden shrink-0 sm:inline-flex"
          >
            <Tag
              :label="isDraft ? copy.editable : copy.readOnly"
              :severity="isDraft ? 'info' : 'neutral'"
              :icon="isDraft ? '' : 'az az-lock'"
              size="small"
            />
          </span>
        </div>
        <p
          class="hidden truncate text-body-xs text-(--text-muted) md:block"
          :title="statusLine"
        >
          {{ statusLine }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <SplitButton
          v-if="isDraft && !creating"
          :label="saveOptions.find((option) => option.value === saveAction)?.label"
          :icon="saveAction === 'deploy' ? 'az az-cloud-upload' : ''"
          variant="primary"
          size="medium"
          :items="saveOptions"
          @click="save"
          @item-click="(_event, item) => (saveAction = item.value)"
        />
        <template v-else>
          <Button
            :label="copy.addVersion"
            variant="outline"
            size="medium"
            icon="az az-plus"
            :loading="creating"
            @click="(event: MouseEvent) => emit('add-version', event)"
          />
          <Button
            v-if="viewed.state === 'deployed'"
            :label="copy.redeploy"
            variant="outline"
            size="medium"
            icon="az az-refresh"
            :disabled="creating"
            @click="(event: MouseEvent) => emit('redeploy', event)"
          />
          <ConfirmDialog
            key="deploy-dialog"
            v-else-if="liveUnknown"
            v-model:open="confirmOpen"
            :title="`Deploy ${viewed.name}?`"
            :description="`Deploying makes ${viewed.name} the version that serves traffic. The version serving now stays in the version history, so you can redeploy it later.`"
            :confirm-label="`Deploy ${viewed.name}`"
            variant="primary"
            size="medium"
            @confirm="confirmDeploy"
          >
            <template #trigger>
              <Button
                :label="`Deploy ${viewed.name}`"
                variant="primary"
                size="medium"
                icon="az az-cloud-upload"
              />
            </template>
          </ConfirmDialog>
          <ConfirmDialog
            key="revert-dialog"
            v-else-if="viewed.state === 'ready'"
            v-model:open="confirmOpen"
            :title="copy.revertTitle(viewed.name)"
            :description="copy.revertDescription(viewed.name, version.name)"
            :confirm-label="copy.revertTo(viewed.name)"
            variant="primary"
            size="medium"
            @confirm="confirmRevert"
          >
            <template #trigger>
              <Button
                :label="copy.revertTo(viewed.name)"
                variant="primary"
                size="medium"
                icon="az az-undo"
                :loading="reverting"
              />
            </template>
            <RevertDiff
              :revert-diff="revertDiff"
              :deployed-name="version.name"
              :labels="labels"
            />
          </ConfirmDialog>
        </template>
      </div>
    </div>
  </footer>
</template>
