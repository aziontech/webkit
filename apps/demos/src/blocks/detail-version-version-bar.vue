<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Spinner from '@aziontech/ui/spinner'
  import SplitButton from '@aziontech/ui/split-button'
  import Tag from '@aziontech/ui/tag'
  import { useBottomBarInset } from '@aziontech/ui/use-bottom-bar-inset'
  import { computed, ref } from 'vue'

  import {
    isEditableState,
    type VersionActionId,
    type VersionActionItem,
    type VersionActions
  } from './detail-version.version-actions'
  import type { VersionDetailRevertDiff, VersionDetailVersion } from './detail-version.vue'
  import RevertDiff from './detail-version-revert-diff.vue'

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
    /** The actions of the viewed version's state. */
    actions: VersionActions
    /** The draft is building: the bar shows the run and Cancel build. */
    building: boolean
  }

  const props = defineProps<VersionBarProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: VersionActionId]
  }>()

  const confirmOpen = ref(false)
  const barEl = ref<HTMLElement | null>(null)
  useBottomBarInset(barEl)
  const busy = computed(
    () => props.creating || props.building || props.viewed.state === 'deploying'
  )
  const editable = computed(() => isEditableState(props.viewed.state))
  const primary = computed(() => props.actions.primary)
  const menu = computed(() =>
    props.actions.menu.map((entry) => ({
      label: entry.label,
      value: entry.value,
      icon: entry.icon
    }))
  )

  const BUSY_LABELS: Partial<Record<VersionDetailVersion['state'], string>> = {
    deploying: 'Deploying',
    deployed: 'Viewing a deployed version',
    ready: 'Viewing an earlier version',
    archived: 'Viewing an archived version',
    failed: 'Build failed'
  }

  const statusLabel = computed(() => {
    if (props.creating) return 'Creating new version…'
    if (props.building) return `Building ${props.viewed.name}…`
    if (props.reverting) return `Reverting to ${props.viewed.name}…`
    if (props.viewed.state === 'deploying') return `Deploying ${props.viewed.name}…`
    return BUSY_LABELS[props.viewed.state] ?? 'Draft'
  })
  const statusLine = computed(() => {
    if (props.creating) return `Copying ${props.viewed.name} into a new draft.`
    if (props.building) return 'The draft is read-only until the build ends.'
    if (props.viewed.state === 'failed')
      return 'The last build failed. Fix the draft, then build it again.'
    if (editable.value && primary.value?.value === 'build-and-deploy')
      return 'This version is open for editing. Every build deploys to the environments that use it.'
    if (editable.value)
      return 'This version is open for editing. Save and build makes it ready to deploy.'
    return props.viewed.comment
  })

  const run = (event: MouseEvent | KeyboardEvent, entry: VersionActionItem | undefined) => {
    if (!entry) return
    if (entry.value === 'revert') {
      confirmOpen.value = true
      return
    }
    emit('action', event, entry.value)
  }
  const runMenu = (event: MouseEvent | KeyboardEvent, value: string | undefined) =>
    run(
      event,
      props.actions.menu.find((entry) => entry.value === value)
    )
  const confirmRevert = (event: MouseEvent) => {
    confirmOpen.value = false
    emit('action', event, 'revert')
  }
</script>

<template>
  <footer
    ref="barEl"
    class="flex min-h-14 shrink-0 flex-col border-t border-(--border-default) bg-(--bg-surface)"
    data-testid="version-detail-bar"
  >
    <div
      class="layout-boundary-inline flex min-w-0 flex-1 flex-wrap items-center gap-(--spacing-sm) py-(--spacing-xs) sm:flex-nowrap"
    >
      <span
        v-if="busy || editable"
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
              :label="editable ? 'Editable' : 'Read-only'"
              :severity="editable ? 'info' : 'neutral'"
              :icon="editable ? '' : 'az az-lock'"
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
          v-if="primary && menu.length"
          :label="primary.label"
          :icon="primary.icon"
          :variant="editable || primary.value === 'revert' ? 'primary' : 'outline'"
          size="medium"
          :items="menu"
          :loading="creating || reverting"
          data-testid="version-detail-bar__actions"
          @click="(event: MouseEvent) => run(event, primary)"
          @item-click="(event, entry) => runMenu(event, entry.value)"
        />
        <Button
          v-else-if="primary"
          :label="primary.label"
          :icon="primary.icon"
          :variant="building ? 'outline' : 'primary'"
          size="medium"
          :loading="creating || reverting"
          data-testid="version-detail-bar__actions"
          @click="(event: MouseEvent) => run(event, primary)"
        />
        <ConfirmDialog
          v-model:open="confirmOpen"
          :title="`Revert to ${viewed.name}?`"
          :description="`Reverting deploys ${viewed.name} to Production in place of ${version.name}. ${version.name} stays in the version history, so you can redeploy it later.`"
          :confirm-label="`Revert to ${viewed.name}`"
          variant="primary"
          size="medium"
          @confirm="confirmRevert"
        >
          <RevertDiff
            :revert-diff="revertDiff"
            :deployed-name="version.name"
          />
        </ConfirmDialog>
      </div>
    </div>
  </footer>
</template>
