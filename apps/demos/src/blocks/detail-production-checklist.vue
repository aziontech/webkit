<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import {
    PRODUCTION_CHECKLIST_COPY,
    type ProductionChecklistCopy
  } from './detail-production-checklist.production-checklist-copy'

  /** One gate between the generated hostname and production. */
  export interface ProductionChecklistStep {
    /** Stable id of the gate. */
    id: string
    /** Icon class of the gate. */
    icon: string
    /** Verb-first gate title. */
    title: string
    /** What the gate gives the service, shown in the drawer. */
    description: string
    /** Label of the drawer action; empty uses the title. */
    actionLabel: string
    /** Whether the gate is done. */
    done: boolean
    /** What the gate now serves, shown beside the Done tag. */
    doneNote: string
  }

  export type ProductionChecklistLabels = Partial<ProductionChecklistCopy>

  export interface ProductionChecklistProps {
    /** The gates, in order. Left out or empty, the card shows its empty state. */
    steps?: ProductionChecklistStep[]
    /** Opens the drawer on mount when v-model:open is not bound. */
    defaultOpen?: boolean
    /** The gates are loading: the card holds skeleton rows. */
    loading?: boolean
    /** Why the gates could not load, shown in a danger alert with Try again in place of the rows. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ProductionChecklistLabels
  }

  const props = withDefaults(defineProps<ProductionChecklistProps>(), {
    steps: () => [],
    defaultOpen: false,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A gate action in the drawer was pressed. */
    'step-action': [event: MouseEvent, step: ProductionChecklistStep]
    /** The drawer Done button was pressed. */
    done: [event: MouseEvent]
    /** Try again in the load error alert was pressed. */
    retry: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  if (props.defaultOpen) open.value = true

  const copy = computed<ProductionChecklistCopy>(() => ({
    ...PRODUCTION_CHECKLIST_COPY,
    ...props.labels
  }))

  const blocked = computed(() => props.loading || props.error !== '')
  const empty = computed(() => props.steps.length === 0)

  const onStepAction = (event: MouseEvent, step: ProductionChecklistStep) => {
    open.value = false
    emit('step-action', event, step)
  }

  const onDone = (event: MouseEvent) => {
    open.value = false
    emit('done', event)
  }

  const doneCount = computed(() => props.steps.filter((step) => step.done).length)
  const nextId = computed(() => props.steps.find((step) => !step.done)?.id ?? '')
  const complete = computed(() => props.steps.length > 0 && doneCount.value === props.steps.length)
  const progressLabel = computed(() =>
    complete.value ? copy.value.ready : copy.value.progress(doneCount.value, props.steps.length)
  )
  const stepStatus = (step: ProductionChecklistStep) =>
    step.done
      ? copy.value.stepDone
      : step.id === nextId.value
        ? copy.value.stepNext
        : copy.value.stepNotStarted

  const STEP_MEDIA_CLASS =
    'flex size-8 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) text-(--text-default) transition-colors duration-fast-02 ' +
    'ease-productive-entrance ' +
    'group-data-done/item:border-(--primary) group-data-done/item:bg-transparent group-data-done/item:text-(--primary) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <Card
    data-block="detail/detail-production-checklist"
    :padded="false"
    :data-complete="complete || null"
  >
    <template #header>
      <div class="flex min-w-0 flex-1 items-center gap-(--spacing-sm)">
        <h2 class="truncate text-label-md text-(--text-default)">{{ copy.title }}</h2>

        <Tag
          v-if="!blocked && !empty"
          :label="progressLabel"
          :severity="complete ? 'success' : 'neutral'"
          size="small"
          class="shrink-0"
        />
      </div>

      <Tooltip
        v-if="!blocked && !empty"
        :content="copy.expand"
        class="shrink-0"
      >
        <IconButton
          icon="az az-app-window"
          :aria-label="copy.expandLabel"
          variant="outline"
          size="small"
          @click="open = true"
        />
      </Tooltip>
    </template>

    <template #default>
      <div
        v-if="error"
        class="p-(--spacing-md)"
      >
        <Alert
          severity="danger"
          size="small"
          :label="copy.loadError(error)"
          :action-label="copy.retry"
          data-testid="detail-production-checklist__error"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
      </div>
      <div
        v-else-if="loading"
        class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)"
        aria-busy="true"
        data-testid="detail-production-checklist__loading"
      >
        <Skeleton
          v-for="row in 4"
          :key="row"
          width="100%"
          height="1.5rem"
        />
      </div>
      <EmptyState
        v-else-if="empty"
        size="small"
        icon="az az-square-check"
        :title="copy.emptyTitle"
        :description="copy.emptyDescription"
      />
      <div
        v-else-if="!complete"
        class="flex flex-col"
      >
        <div
          v-for="step in steps"
          :key="`${step.id}:${step.done ? 'done' : 'todo'}`"
          :data-done="step.done || null"
          :data-next="step.id === nextId || null"
          class="group/step transition-colors duration-fast-02 ease-productive-entrance data-next:bg-(--primary-mask) motion-reduce:transition-none"
        >
          <Item
            size="small"
            clickable
            @click="open = true"
          >
            <Item.Media>
              <i
                :class="step.icon"
                class="text-body-sm leading-none text-(--text-muted) group-data-next/step:text-(--primary)"
                aria-hidden="true"
              />
            </Item.Media>

            <Item.Content>
              <Item.Title>
                <span class="group-data-done/step:text-(--text-muted)">{{ step.title }}</span>
              </Item.Title>
            </Item.Content>

            <Item.Actions>
              <i
                v-if="step.done"
                class="az az-check text-body-sm leading-none text-(--success-mark)"
                aria-hidden="true"
              />
              <span class="sr-only">{{ stepStatus(step) }}</span>
            </Item.Actions>
          </Item>
        </div>
      </div>
    </template>
  </Card>

  <Drawer
    data-block="detail/detail-production-checklist"
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <DrawerTitle>{{ copy.title }}</DrawerTitle>
            <Tag
              v-if="!empty"
              :label="progressLabel"
              :severity="complete ? 'success' : 'neutral'"
              size="small"
              class="shrink-0"
            />
          </div>
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.drawerDescription }}
          </p>
        </div>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--spacing-lg)">
          <Item
            v-for="step in steps"
            :key="`${step.id}:${step.done ? 'done' : 'todo'}`"
            variant="inline"
            size="medium"
            :data-done="step.done || null"
          >
            <Item.Media class="self-start">
              <span
                :class="STEP_MEDIA_CLASS"
                aria-hidden="true"
              >
                <i
                  :class="step.done ? 'az az-check' : step.icon"
                  class="text-body-sm leading-none"
                />
              </span>
            </Item.Media>

            <Item.Content>
              <Item.Title>
                {{ step.title }}
              </Item.Title>
              <p class="text-pretty text-body-sm text-(--text-muted)">
                {{ step.description }}
              </p>
              <div
                v-if="step.done"
                class="mt-(--spacing-sm) flex min-w-0 flex-wrap items-center gap-(--spacing-xs)"
              >
                <Tag
                  icon="az az-check"
                  :label="copy.doneTag"
                  severity="neutral"
                  size="medium"
                />
                <span
                  v-if="step.doneNote"
                  class="min-w-0 text-body-sm text-(--text-muted)"
                  >{{ step.doneNote }}</span
                >
              </div>
              <Button
                v-else
                class="mt-(--spacing-sm) self-start"
                :label="step.actionLabel || step.title"
                variant="outline"
                size="small"
                @click="onStepAction($event, step)"
              />
            </Item.Content>
          </Item>
        </div>
      </PanelBody>

      <PanelFooter>
        <Button
          :label="copy.done"
          variant="primary"
          size="medium"
          @click="onDone"
        />
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
