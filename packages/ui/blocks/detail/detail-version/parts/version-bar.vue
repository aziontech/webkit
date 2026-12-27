<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Spinner from '@aziontech/ui/spinner'
  import SplitButton from '@aziontech/ui/split-button'
  import Tag from '@aziontech/ui/tag'
  import { useBottomBarInset } from '@aziontech/ui/use-bottom-bar-inset'
  import { computed, ref } from 'vue'

  import type { VersionDetailRevertDiff, VersionDetailVersion } from '../detail-version.vue'
  import { isLiveUnknown } from '../detail-version-states'
  import {
    isEditableState,
    type VersionActionId,
    type VersionActionItem,
    type VersionActions
  } from '../lib/version-actions'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import RevertDiff from './revert-diff.vue'

  export interface VersionBarProps {
    /** The version the page is on. */
    viewed: VersionDetailVersion
    /** The version a revert replaces: the deployed one. */
    version: VersionDetailVersion
    /** What the revert changes. */
    revertDiff?: VersionDetailRevertDiff
    /** A new version is being copied from the viewed one. */
    creating: boolean
    /** A revert to the viewed version is running. */
    reverting: boolean
    /** The actions of the viewed version's state. */
    actions: VersionActions
    /** The draft is building: the bar shows the run and Cancel build. */
    building: boolean
    /** The viewed version is built and newer than the deployed one. */
    newBuild?: boolean
    /** Why the page cannot tell which version serves traffic; empty when it can. */
    liveUnknownReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionBarProps>(), {
    revertDiff: undefined,
    newBuild: false,
    liveUnknownReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: VersionActionId]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const confirmOpen = ref<'revert' | 'deploy' | ''>('')
  const barEl = ref<HTMLElement | null>(null)
  useBottomBarInset(barEl)
  const busy = computed(
    () => props.creating || props.building || props.viewed.state === 'deploying'
  )
  const editable = computed(() => isEditableState(props.viewed.state))
  const liveUnknown = computed(
    () => !props.newBuild && isLiveUnknown(props.viewed, props.version, props.liveUnknownReason)
  )
  const primary = computed(() => props.actions.primary)
  const menu = computed(() =>
    props.actions.menu.map((entry) => ({
      label: entry.label,
      value: entry.value,
      icon: entry.icon
    }))
  )

  const VIEWING_LABELS = {
    deployed: 'viewingDeployed',
    ready: 'viewingEarlier',
    archived: 'viewingArchived',
    failed: 'stateFailed',
    unknown: 'viewingUnknown'
  } as const satisfies Partial<Record<VersionDetailVersion['state'], keyof VersionCopy>>

  const statusLabel = computed(() => {
    const name = props.viewed.name
    if (props.creating) return copy.value.creatingVersion
    if (props.building) return copy.value.buildingVersion(name)
    if (props.reverting) return copy.value.revertingTo(name)
    if (props.viewed.state === 'deploying') return copy.value.deployingVersion(name)
    if (props.newBuild || liveUnknown.value) return copy.value.viewingBuilt
    const key = VIEWING_LABELS[props.viewed.state as keyof typeof VIEWING_LABELS]
    return key ? copy.value[key] : copy.value.stateDraft
  })
  const statusLine = computed(() => {
    if (props.creating) return copy.value.copyingInto(props.viewed.name)
    if (props.building) return copy.value.buildingLine
    if (props.viewed.state === 'failed') return copy.value.failedLine
    if (editable.value && primary.value?.value === 'build-and-deploy')
      return copy.value.draftLineDeploys
    if (editable.value) return copy.value.draftLine
    if (liveUnknown.value) return props.liveUnknownReason || copy.value.liveUnknownLine
    return props.viewed.comment
  })

  const run = (event: MouseEvent | KeyboardEvent, entry: VersionActionItem | undefined) => {
    if (!entry) return
    if (entry.value === 'revert' || (entry.value === 'deploy' && props.viewed.state === 'ready')) {
      confirmOpen.value = entry.value
      return
    }
    emit('action', event, entry.value)
  }
  const runMenu = (event: MouseEvent | KeyboardEvent, value: string | undefined) =>
    run(
      event,
      props.actions.menu.find((entry) => entry.value === value)
    )
  const confirm = (event: MouseEvent, action: 'revert' | 'deploy') => {
    confirmOpen.value = ''
    emit('action', event, action)
  }
  const setOpen = (action: 'revert' | 'deploy', open: boolean) => {
    confirmOpen.value = open ? action : ''
  }
</script>

<template>
  <footer
    ref="barEl"
    class="flex min-h-(--height-bar-lg) shrink-0 flex-col border-t border-(--border-default) bg-(--bg-surface)"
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
              :label="editable ? copy.editable : copy.readOnly"
              :severity="editable ? 'info' : 'neutral'"
              :icon="editable ? '' : 'az az-lock'"
              size="small"
            />
          </span>
        </div>
        <p
          class="line-clamp-2 text-pretty text-body-xs text-(--text-muted) max-md:hidden"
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
      </div>
    </div>
    <ConfirmDialog
      key="revert-dialog"
      :open="confirmOpen === 'revert'"
      :title="copy.revertTitle(viewed.name)"
      :description="copy.revertDescription(viewed.name, version.name)"
      :confirm-label="copy.revertTo(viewed.name)"
      variant="primary"
      size="medium"
      @update:open="(open: boolean) => setOpen('revert', open)"
      @confirm="(event: MouseEvent) => confirm(event, 'revert')"
    >
      <RevertDiff
        v-if="revertDiff"
        :revert-diff="revertDiff"
        :deployed-name="version.name"
        :labels="labels"
      />
    </ConfirmDialog>
    <ConfirmDialog
      key="deploy-dialog"
      :open="confirmOpen === 'deploy'"
      :title="copy.deployTitle(viewed.name)"
      :description="copy.deployDescription(viewed.name)"
      :confirm-label="copy.deployVersion(viewed.name)"
      variant="primary"
      size="medium"
      @update:open="(open: boolean) => setOpen('deploy', open)"
      @confirm="(event: MouseEvent) => confirm(event, 'deploy')"
    />
  </footer>
</template>
