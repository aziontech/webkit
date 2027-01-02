<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Progress from '@aziontech/ui/progress'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useAsyncRun } from '@aziontech/ui/use-async-run'
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

  import {
    DEPLOY_PROGRESS_DIALOG_COPY,
    type DeployProgressDialogCopy
  } from './create-deploy-progress-dialog.deploy-progress-dialog-copy'
  import { MARK, statusMeta } from './create-deploy-progress-dialog.status-meta'

  /** Where one Deployment Setting is in the run. */
  export type DeployProgressDialogStatus = 'queued' | 'deploying' | 'done' | 'failed'

  /** One Deployment Setting the run deploys. */
  export interface DeployProgressDialogItem {
    /** Stable key. */
    id: string
    /** The Deployment Setting name. */
    name: string
    /** The environments and projects it reaches, already phrased. */
    environments: string
    /** Where it is in the run. */
    status: DeployProgressDialogStatus
    /** Why it failed, shown under the row; empty otherwise. */
    message?: string
  }

  /** A Deployment Setting as `create/create-deploy-drawer` hands it off, before the run reports on it. */
  export interface DeployProgressDialogTarget extends Omit<DeployProgressDialogItem, 'status'> {
    /** Where it is in the run; `statuses` wins over it, and left out it is queued. */
    status?: DeployProgressDialogStatus
  }

  /** Copy that replaces the English defaults, key by key. */
  export type DeployProgressDialogLabels = Partial<DeployProgressDialogCopy>

  export interface DeployProgressDialogProps {
    /** The resource being deployed, shown as the page heading; empty, the heading reads Deployment. */
    resourceName?: string
    /** Every Deployment Setting of the run, with its status or as the drawer handed it off. Empty, the dialog says there is nothing to deploy. */
    items?: DeployProgressDialogTarget[]
    /** The status per item id, for a page that tracks the run apart from the target list. */
    statuses?: Record<string, DeployProgressDialogStatus>
    /** The failure reason per item id. */
    messages?: Record<string, string>
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployProgressDialogLabels
  }

  const props = withDefaults(defineProps<DeployProgressDialogProps>(), {
    resourceName: '',
    items: () => [],
    statuses: () => ({}),
    messages: () => ({}),
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent, items: DeployProgressDialogItem[]]
    redeploy: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: true })

  defineSlots<{
    /** The page actions under the heading; left empty, Show progress. */
    actions?(): unknown
  }>()

  const RUN_TOAST = 'deploy-progress-dialog-run'

  const copy = computed<DeployProgressDialogCopy>(() => ({
    ...DEPLOY_PROGRESS_DIALOG_COPY,
    ...props.labels
  }))

  const STATUS_TAG = computed(() => statusMeta(copy.value))

  const items = computed<DeployProgressDialogItem[]>(() =>
    props.items.map((item) => ({
      ...item,
      status: props.statuses[item.id] ?? item.status ?? 'queued',
      message: props.messages[item.id] ?? item.message
    }))
  )

  const filter = ref('all')

  const counts = computed(() => {
    const total = items.value.length
    const done = items.value.filter((item) => item.status === 'done').length
    const failed = items.value.filter((item) => item.status === 'failed').length
    return { total, done, failed, settled: done + failed }
  })

  const empty = computed(() => !items.value.length)

  const running = computed(() => counts.value.settled < counts.value.total)

  const started = computed(() => items.value.some((item) => item.status !== 'queued'))

  const activeName = computed(
    () => items.value.find((item) => item.status === 'deploying')?.name ?? ''
  )

  const percent = computed(() => {
    const { total, settled } = counts.value
    if (!total) return 0
    return Math.round((settled / total) * 100)
  })

  const partial = computed(() => !running.value && counts.value.failed > 0)

  const filterOptions = computed(() => [
    { value: 'all', label: copy.value.filterAll },
    {
      value: 'remaining',
      label: copy.value.filterRemaining(counts.value.total - counts.value.settled),
      disabled: counts.value.total === counts.value.settled
    },
    {
      value: 'failed',
      label: copy.value.filterFailed(counts.value.failed),
      disabled: !counts.value.failed
    },
    { value: 'done', label: copy.value.filterDone(counts.value.done), disabled: !counts.value.done }
  ])

  const visibleItems = computed(() => {
    if (filter.value === 'all') return items.value
    if (filter.value === 'remaining')
      return items.value.filter((item) => item.status === 'deploying' || item.status === 'queued')
    return items.value.filter((item) => item.status === filter.value)
  })

  const noun = (count: number) => copy.value.settingsNoun(count)

  const title = computed(() => {
    const { total, done, failed, settled } = counts.value
    if (empty.value) return copy.value.titleEmpty
    if (running.value) return copy.value.titleRunning(settled, total)
    if (failed) return copy.value.titlePartial(done, total, noun(total))
    return copy.value.titleDeployed(total, noun(total))
  })

  const tally = computed(() => {
    if (empty.value) return copy.value.tallyEmpty
    return counts.value.failed || running.value
      ? copy.value.tallyPartial(counts.value.done, counts.value.failed)
      : copy.value.tallyDeployed(counts.value.done)
  })

  const outcomeSeverity = computed(() => (counts.value.failed ? 'warning' : 'success'))

  const emptyLabel = computed(() =>
    filter.value === 'failed' ? copy.value.emptyFailed : copy.value.emptyState
  )

  const edit = () => {
    filter.value = counts.value.failed ? 'failed' : 'all'
    open.value = true
  }

  const redeploy = (event: MouseEvent) => {
    filter.value = 'all'
    open.value = true
    emit('redeploy', event)
  }

  const retryFailed = (event: MouseEvent) => {
    const failed = items.value.filter((item) => item.status === 'failed')
    filter.value = 'all'
    emit('retry', event, failed)
  }

  const { startRun, settleRun } = useAsyncRun()
  const mounted = ref(true)

  const reportProgress = () =>
    startRun({
      id: RUN_TOAST,
      kind: 'deploy',
      label: props.resourceName,
      running: {
        title: copy.value.toastRunningTitle(props.resourceName),
        description: copy.value.toastRunningDescription(props.resourceName)
      },
      reportsInline: () => mounted.value && open.value,
      onEdit: edit,
      onRestart: () => redeploy(new MouseEvent('click'))
    })

  const report = () => {
    if (!started.value) return
    if (running.value) {
      reportProgress()
      return
    }
    const { total, done, failed } = counts.value
    settleRun(RUN_TOAST, {
      status: failed ? 'failed' : 'succeeded',
      message: failed
        ? {
            title: `${copy.value.titlePartial(done, total, noun(total))}.`,
            description: copy.value.toastFailedDescription(failed)
          }
        : {
            title: `${copy.value.titleDeployed(total, noun(total))}.`,
            description: copy.value.toastDeployedDescription(props.resourceName)
          }
    })
  }

  watch([started, running, open], report)

  const { announce, prepare } = useAnnouncer()
  watch(running, (now) => {
    if (!now && (filter.value === 'remaining' || !counts.value.failed)) filter.value = 'all'
    if (!now && open.value) announce(title.value)
  })

  const actionsEl = ref<HTMLElement | null>(null)

  watch(open, async (now, before) => {
    if (now || !before) return
    await nextTick()
    await nextTick()
    const active = document.activeElement
    const lost = !active || active === document.body || active.closest('[role="dialog"]')
    if (!lost) return
    actionsEl.value?.querySelector<HTMLElement>('button, a[href]')?.focus()
  })

  onMounted(() => {
    prepare()
    report()
  })

  onBeforeUnmount(() => {
    mounted.value = false
  })
</script>

<template>
  <div
    data-block="create/create-deploy-progress-dialog"
    class="layout-column-form layout-boundary flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <header class="flex min-w-0 flex-col gap-(--spacing-2xs)">
      <h1 class="text-balance text-title-md text-(--text-default)">
        {{ resourceName || copy.pageTitle }}
      </h1>
      <p
        v-if="!empty"
        class="text-body-md text-(--text-muted)"
      >
        {{ copy.pageDescription(items.length, noun(items.length)) }}
      </p>
    </header>
    <div
      ref="actionsEl"
      class="flex flex-wrap items-center gap-(--spacing-sm)"
    >
      <slot name="actions">
        <Button
          :label="copy.showProgress"
          variant="outline"
          size="medium"
          icon="az az-list"
          @click="open = true"
        />
      </slot>
    </div>

    <Dialog
      v-model:open="open"
      size="medium"
    >
      <DialogContent>
        <PanelHeader class="w-full">
          <div class="flex min-w-0 items-start gap-(--spacing-sm)">
            <OutcomeIcon
              v-if="!running && !empty"
              :severity="outcomeSeverity"
              size="large"
              animated
              :aria-label="counts.failed ? copy.outcomeSomeFailed : copy.outcomeSucceeded"
              class="shrink-0"
            />
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <DialogTitle>{{ title }}</DialogTitle>
              <DialogDescription>
                {{ tally }}
              </DialogDescription>
            </div>
          </div>
        </PanelHeader>

        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <div
              v-if="running"
              class="flex min-w-0 flex-col gap-(--spacing-xs)"
            >
              <Progress
                :value="percent"
                data-testid="create-deploy-progress-dialog__progress"
                :aria-label="copy.progressLabel"
                size="small"
              />
              <p
                v-if="activeName"
                class="truncate text-body-sm text-(--text-muted)"
              >
                {{ copy.deployingName(activeName) }}
              </p>
            </div>

            <ToggleGroup
              v-if="running || counts.failed"
              v-model="filter"
              :options="filterOptions"
              :aria-label="copy.filterLabel"
              size="small"
              class="self-start"
            />

            <Item.List
              v-if="visibleItems.length"
              :aria-label="copy.listLabel"
            >
              <Item
                v-for="item in visibleItems"
                :key="item.id"
                variant="outline"
                size="small"
              >
                <Item.Media>
                  <OutcomeIcon
                    v-if="MARK[item.status]"
                    :severity="MARK[item.status]"
                    size="small"
                    animated
                    :aria-label="STATUS_TAG[item.status].label"
                  />
                  <i
                    v-else
                    class="az az-sliders-horizontal text-body-md leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ item.name }}</Item.Title>
                  <Item.Description>{{ item.environments }}</Item.Description>
                  <span
                    v-if="item.message"
                    class="text-body-xs text-(--text-danger)"
                  >
                    {{ item.message }}
                  </span>
                </Item.Content>
                <Item.Actions>
                  <StatusIndicator
                    :label="STATUS_TAG[item.status].label"
                    :severity="STATUS_TAG[item.status].severity"
                    :loading="STATUS_TAG[item.status].loading"
                  />
                </Item.Actions>
              </Item>
            </Item.List>
            <ListState
              v-else
              size="medium"
              :count="visibleItems.length"
              :filtered="filter !== 'all'"
              :empty-title="copy.emptyRun"
              :no-match="emptyLabel"
            />
          </div>
        </PanelBody>

        <PanelFooter>
          <Button
            :label="running ? copy.hide : copy.close"
            :variant="partial ? 'outline' : 'primary'"
            size="medium"
            @click="open = false"
          />
          <Button
            v-if="counts.failed && !running"
            :label="copy.retryFailed"
            variant="secondary"
            size="medium"
            icon="az az-refresh"
            @click="retryFailed"
          />
        </PanelFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
