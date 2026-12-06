<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Spinner from '@aziontech/ui/spinner'
  import SplitButton from '@aziontech/ui/split-button'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import type {
    VersionDetailAction,
    VersionDetailRevertDiff,
    VersionDetailSaveAction,
    VersionDetailVersion
  } from '../detail-version.vue'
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
    /** The save actions of a draft; the first is the primary, the rest fill the menu. */
    actions: VersionDetailAction[]
    /** The draft is building: the bar shows the run and Cancel build. */
    building: boolean
  }

  const props = defineProps<VersionBarProps>()

  const emit = defineEmits<{
    save: [event: MouseEvent, action: VersionDetailSaveAction]
    'cancel-build': [event: MouseEvent]
    'add-version': [event: MouseEvent]
    redeploy: [event: MouseEvent]
    revert: [event: MouseEvent]
  }>()

  const picked = ref<VersionDetailSaveAction | undefined>()
  const saveOption = computed(
    () => props.actions.find((option) => option.value === picked.value) ?? props.actions[0]
  )
  const busy = computed(() => props.creating || props.building)
  const confirmOpen = ref(false)

  const isDraft = computed(() => props.viewed.state === 'draft')
  const statusLabel = computed(() => {
    if (props.creating) return 'Creating new version…'
    if (props.building) return `Building ${props.viewed.name}…`
    if (props.reverting) return `Reverting to ${props.viewed.name}…`
    if (isDraft.value) return 'Draft'
    return props.viewed.state === 'deployed'
      ? 'Viewing a deployed version'
      : 'Viewing an earlier version'
  })
  const statusLine = computed(() => {
    if (props.creating) return `Copying ${props.viewed.name} into a new draft.`
    if (props.building) return 'The draft is read-only until the build ends.'
    if (isDraft.value && props.actions[0]?.value === 'deploy')
      return 'This version is open for editing. Every build deploys to the environments that use it.'
    if (isDraft.value)
      return 'This version is open for editing. Save and build makes it ready to deploy.'
    return props.viewed.comment
  })

  const save = (event: MouseEvent) => {
    if (saveOption.value) emit('save', event, saveOption.value.value)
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
        v-if="busy || isDraft"
        class="hidden size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) md:flex"
        aria-hidden="true"
      >
        <span
          v-if="busy"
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
            v-if="!busy"
            class="hidden shrink-0 sm:inline-flex"
          >
            <Tag
              :label="isDraft ? 'Editable' : 'Read-only'"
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
        <Button
          v-if="building"
          label="Cancel build"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('cancel-build', event)"
        />
        <SplitButton
          v-else-if="isDraft && !creating && saveOption"
          :label="saveOption.label"
          :icon="saveOption.value === 'deploy' ? 'az az-cloud-upload' : ''"
          variant="primary"
          size="medium"
          :items="actions"
          @click="save"
          @item-click="(_event, item) => (picked = item.value as VersionDetailSaveAction)"
        />
        <template v-else>
          <Button
            label="Add version"
            variant="outline"
            size="medium"
            icon="az az-plus"
            :loading="creating"
            @click="(event: MouseEvent) => emit('add-version', event)"
          />
          <Button
            v-if="viewed.state !== 'ready'"
            label="Redeploy"
            variant="outline"
            size="medium"
            icon="az az-refresh"
            :disabled="creating"
            @click="(event: MouseEvent) => emit('redeploy', event)"
          />
          <ConfirmDialog
            v-else
            v-model:open="confirmOpen"
            :title="`Revert to ${viewed.name}?`"
            :description="`Reverting deploys ${viewed.name} to Production in place of ${version.name}. ${version.name} stays in the version history, so you can redeploy it later.`"
            :confirm-label="`Revert to ${viewed.name}`"
            variant="primary"
            size="medium"
            @confirm="confirmRevert"
          >
            <template #trigger>
              <Button
                :label="`Revert to ${viewed.name}`"
                variant="primary"
                size="medium"
                icon="az az-undo"
                :loading="reverting"
              />
            </template>
            <RevertDiff
              :revert-diff="revertDiff"
              :deployed-name="version.name"
            />
          </ConfirmDialog>
        </template>
      </div>
    </div>
  </footer>
</template>
