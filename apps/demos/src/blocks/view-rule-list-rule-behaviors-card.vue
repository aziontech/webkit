<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldDescription from '@aziontech/ui/field-description'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, nextTick, ref, watch } from 'vue'

  import {
    type ArgumentField,
    type Behavior,
    BEHAVIOR_ROW_CLASS,
    behaviorArgumentNote,
    DRAG_HANDLE_CLASS,
    type RuleCatalogLookup,
    type RuleForm
  } from './view-rule-list.rule-builder'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { UseBehaviorDragReturn } from './view-rule-list.use-behavior-drag'
  import type { UseRuleBehaviorsReturn } from './view-rule-list.use-rule-behaviors'

  export interface RuleBehaviorsCardProps {
    /** The rule form. */
    form: RuleForm
    /** The form is saving. */
    submitting: boolean
    /** A required argument is empty after a submit. */
    argumentMissing: (behavior: Behavior, field: ArgumentField) => boolean
    /** The behaviors list. */
    list: UseRuleBehaviorsReturn
    /** Dragging behaviors into a new order. */
    drag: UseBehaviorDragReturn
    /** The behaviors catalog the rows read their labels and arguments from. */
    lookup: RuleCatalogLookup
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleBehaviorsCardProps>(), { labels: () => ({}) })

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const behaviorLabel = (value: string) => props.lookup.behaviorLabel(value)
  const behaviorArgument = (value: string) => props.lookup.behaviorArgument(value)
  const textArgument = (value: string) => props.lookup.textArgument(value)
  const selectArgument = (value: string) => props.lookup.selectArgument(value)
  const groupArgument = (value: string) => props.lookup.groupArgument(value)

  const {
    behaviorQuery,
    behaviorMatches,
    onBehaviorPanel,
    optionsFor,
    optionLabelIn,
    setBehaviorType,
    canAddBehavior,
    addBehavior,
    removeBehavior,
    moveBehavior
  } = props.list
  const {
    isDragging,
    isDropTarget,
    onDragstart,
    onDragend,
    onListDragenter,
    onListDragover,
    onListDrop
  } = props.drag

  const listEl = ref<HTMLElement | null>(null)
  watch(
    listEl,
    (el, _previous, onCleanup) => {
      if (!el) return
      el.addEventListener('dragenter', onListDragenter)
      el.addEventListener('dragover', onListDragover)
      el.addEventListener('drop', onListDrop)
      onCleanup(() => {
        el.removeEventListener('dragenter', onListDragenter)
        el.removeEventListener('dragover', onListDragover)
        el.removeEventListener('drop', onListDrop)
      })
    },
    { flush: 'sync' }
  )

  const { announce } = useAnnouncer()
  const focusIn = (behavior: Behavior | undefined, ...controls: string[]) =>
    nextTick(() => {
      const row = listEl.value?.querySelector(`[data-behavior-id="${behavior?.id}"]`)
      controls
        .map((name) => row?.querySelector<HTMLElement>(`[data-control="${name}"]:not(:disabled)`))
        .find(Boolean)
        ?.focus()
    })
  const onMove = (index: number, direction: number, control: string) => {
    const behavior = props.form.behaviors[index]
    const target = index + direction
    if (props.submitting || !behavior || !props.form.behaviors[target]) return
    moveBehavior(index, direction)
    announce(
      copy.value.behaviorMoved(
        behaviorLabel(behavior.type),
        target + 1,
        props.form.behaviors.length
      )
    )
    focusIn(behavior, control, 'handle')
  }
  const onRemove = (index: number) => {
    removeBehavior(index)
    focusIn(props.form.behaviors[index] ?? props.form.behaviors.at(-1), 'handle', 'type')
  }
</script>

<template>
  <Card :padded="false">
    <template #default>
      <div
        class="transition-all duration-moderate-02 ease-productive-entrance data-resizing:overflow-hidden motion-reduce:transition-none"
      >
        <div class="@container/behaviors flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
          <div class="flex items-center gap-(--spacing-xs)">
            <span class="text-overline-sm text-(--text-muted)">{{ copy.then }}</span>
            <span class="h-px flex-1 bg-(--border-default)" />
          </div>

          <div
            ref="listEl"
            class="relative flex flex-col gap-(--spacing-md) @2xl/behaviors:gap-(--spacing-sm)"
          >
            <div
              v-for="(behavior, bIdx) in form.behaviors"
              :key="behavior.id"
              data-drag-row
              :data-behavior-id="behavior.id"
              :data-index="bIdx"
              :data-dragging="isDragging('behavior', bIdx) || null"
              :data-drop="isDropTarget('behavior', bIdx) || null"
              :class="BEHAVIOR_ROW_CLASS"
            >
              <div class="w-full min-w-0 @sm/behaviors:col-span-2 @2xl/behaviors:col-span-1">
                <Select
                  :model-value="behavior.type"
                  size="large"
                  class="w-full"
                  :disabled="submitting"
                  :display-value="behaviorLabel"
                  @update:model-value="setBehaviorType(bIdx, $event)"
                  @update:open="onBehaviorPanel(behavior.id, $event)"
                >
                  <Select.Trigger
                    data-control="type"
                    :aria-label="copy.behavior"
                  />
                  <Select.Content>
                    <template #search>
                      <Input
                        v-model="behaviorQuery[behavior.id]"
                        size="medium"
                        class="w-full"
                        :placeholder="copy.searchBehaviors"
                        :aria-label="copy.searchBehaviors"
                      >
                        <template #leading>
                          <i
                            class="az az-search"
                            aria-hidden="true"
                          />
                        </template>
                      </Input>
                    </template>
                    <Select.Item
                      v-for="option in behaviorMatches(behavior.id)"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </Select.Item>
                    <p
                      v-if="!behaviorMatches(behavior.id).length"
                      class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
                    >
                      {{ copy.noBehaviorMatch(behaviorQuery[behavior.id] ?? '') }}
                    </p>
                  </Select.Content>
                </Select>
              </div>

              <div class="min-w-0">
                <template v-if="behaviorArgument(behavior.type)?.kind === 'text'">
                  <Input
                    v-model="behavior[textArgument(behavior.type).field]"
                    size="large"
                    class="w-full"
                    :aria-label="textArgument(behavior.type).label"
                    :placeholder="textArgument(behavior.type).placeholder"
                    :disabled="submitting"
                    required
                    :invalid="argumentMissing(behavior, textArgument(behavior.type).field)"
                  />
                </template>

                <template v-else-if="behaviorArgument(behavior.type)?.kind === 'select'">
                  <div class="flex flex-col gap-(--spacing-2xs)">
                    <Select
                      :options="optionsFor(selectArgument(behavior.type).source)"
                      v-model="behavior[selectArgument(behavior.type).field]"
                      size="large"
                      class="w-full"
                      :disabled="submitting"
                      :placeholder="selectArgument(behavior.type).placeholder"
                      required
                      :invalid="argumentMissing(behavior, selectArgument(behavior.type).field)"
                      :display-value="
                        (value) => optionLabelIn(selectArgument(behavior.type).source, value)
                      "
                    >
                      <Select.Trigger :aria-label="selectArgument(behavior.type).label" />
                      <Select.Content />
                    </Select>
                    <FieldDescription
                      v-if="
                        behaviorArgumentNote(selectArgument(behavior.type).source, form.phase, copy)
                      "
                    >
                      {{
                        behaviorArgumentNote(selectArgument(behavior.type).source, form.phase, copy)
                      }}
                    </FieldDescription>
                  </div>
                </template>

                <template v-else-if="behaviorArgument(behavior.type)?.kind === 'group'">
                  <div class="flex flex-col gap-(--spacing-xs)">
                    <Input
                      v-for="part in groupArgument(behavior.type).fields"
                      :key="part.field"
                      v-model="behavior[part.field]"
                      size="large"
                      class="w-full"
                      :aria-label="part.label"
                      :placeholder="part.placeholder"
                      :disabled="submitting"
                      required
                      :invalid="argumentMissing(behavior, part.field)"
                    />
                  </div>
                </template>
              </div>

              <div class="flex items-center gap-(--spacing-2xs)">
                <span
                  v-if="form.behaviors.length > 1"
                  role="button"
                  tabindex="0"
                  :aria-label="copy.dragBehavior"
                  draggable="true"
                  data-control="handle"
                  :class="DRAG_HANDLE_CLASS"
                  @dragstart="onDragstart('behavior', bIdx, $event)"
                  @dragend="onDragend"
                  @keydown.up.prevent="onMove(bIdx, -1, 'handle')"
                  @keydown.down.prevent="onMove(bIdx, 1, 'handle')"
                >
                  <i
                    class="az az-menu"
                    aria-hidden="true"
                  />
                </span>
                <Tooltip :content="copy.moveBehaviorUp">
                  <IconButton
                    icon="az az-chevron-up"
                    variant="outline"
                    size="large"
                    data-control="up"
                    :aria-label="copy.moveBehaviorUp"
                    :disabled="submitting || bIdx === 0"
                    @click="onMove(bIdx, -1, 'up')"
                  />
                </Tooltip>
                <Tooltip :content="copy.moveBehaviorDown">
                  <IconButton
                    icon="az az-chevron-down"
                    variant="outline"
                    size="large"
                    data-control="down"
                    :aria-label="copy.moveBehaviorDown"
                    :disabled="submitting || bIdx === form.behaviors.length - 1"
                    @click="onMove(bIdx, 1, 'down')"
                  />
                </Tooltip>
                <Tooltip :content="copy.removeBehavior">
                  <IconButton
                    icon="az az-trash"
                    variant="outline"
                    size="large"
                    :aria-label="copy.removeBehavior"
                    :disabled="submitting || form.behaviors.length <= 1"
                    @click="onRemove(bIdx)"
                  />
                </Tooltip>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-(--spacing-sm)">
            <Button
              type="button"
              :label="copy.addBehavior"
              variant="outline"
              size="medium"
              icon="az az-circle-plus"
              :disabled="submitting || !canAddBehavior"
              @click="addBehavior"
            />
            <span
              v-if="!canAddBehavior"
              class="text-body-sm text-(--text-muted)"
            >
              {{
                form.behaviors.length >= 10
                  ? copy.behaviorLimit
                  : copy.behaviorEndsRule(behaviorLabel(form.behaviors.at(-1)?.type ?? ''))
              }}
            </span>
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>
