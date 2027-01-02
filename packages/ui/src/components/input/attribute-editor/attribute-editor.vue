<script setup lang="ts" generic="TItem extends object = Record<string, unknown>">
  import { computed, provide, ref, useAttrs, useId, useSlots } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import { useAttributeEditorCopy } from './composables/use-attribute-editor-copy'
  import { useAttributeEditorDrag } from './composables/use-attribute-editor-drag'
  import { useAttributeEditorLayout } from './composables/use-attribute-editor-layout'
  import {
    type AttributeEditorRowsWiring,
    useAttributeEditorRows
  } from './composables/use-attribute-editor-rows'
  import { AttributeEditorInjectionKey } from './injection-key'
  import { BOX_CLASS, GROUP_CLASS, GROUP_FOOTER_CLASS } from './lib/attribute-editor-classes'
  import { ATTRIBUTE_EDITOR_JOINS, clearLeadJoins, joinIn } from './lib/joins'
  import { createRowKeys, hideLeavingRow, positionIn, rowErrorsAt, rowItemAt } from './lib/rows'
  import AttributeEditorConnector from './parts/attribute-editor-connector.vue'
  import AttributeEditorGroupBar from './parts/attribute-editor-group-bar.vue'
  import AttributeEditorHeader from './parts/attribute-editor-header.vue'
  import AttributeEditorRow from './parts/attribute-editor-row.vue'
  import type {
    AttributeEditorCellSlots,
    AttributeEditorColumn,
    AttributeEditorErrors,
    AttributeEditorJoin,
    AttributeEditorRowActionsScope,
    AttributeEditorRowDetailsScope,
    AttributeEditorRowScope,
    AttributeEditorSize
  } from './types'

  defineOptions({ name: 'AttributeEditor', inheritAttrs: false })

  const props = withDefaults(
    defineProps<{
      /** Columns of every row: key of the item field, label, placeholder, required. */
      definition?: AttributeEditorColumn[]
      /** Error per cell, aligned with the rows (nested per group in grouped mode). Empty shows none. */
      errors?: AttributeEditorErrors
      /** Label of the Add button. Empty uses the locale catalog. */
      addButtonLabel?: string
      /** Accessible name of the Remove button, followed by the row number. Empty uses the locale catalog. */
      removeButtonLabel?: string
      /** Label of the Add group button in grouped mode. Empty uses the locale catalog. */
      addGroupLabel?: string
      /** Text shown when there are no rows. Empty uses the locale catalog. */
      emptyTitle?: string
      /** Most rows allowed (per group in grouped mode); Add is disabled at the limit and the rows left are announced. */
      limit?: number
      /** Most groups allowed in grouped mode. */
      groupLimit?: number
      /** Fewest rows kept; rows at the minimum lose their Remove button. */
      minItems?: number
      /** Builds a new row. Unset creates an item with an empty string per column key. */
      newItem?: () => TItem
      /** Hides Remove on the rows it returns false for. Unset makes every row removable. */
      itemRemovable?: (item: TItem) => boolean
      /** Size of the default controls and the Remove button, on the 28 / 32 / 40 rhythm. */
      size?: AttributeEditorSize
      /** Disables every control, Add and Remove. */
      disabled?: boolean
      /** Disables Add only, for example until the last row is filled in. */
      addDisabled?: boolean
      /**
       * Shows a grip and Move up / Move down on every row (and every group in grouped mode) when there is
       * more than one; rows move by dragging the grip, with the buttons, with Arrow Up / Arrow Down on the
       * grip or Alt+Arrow Up / Alt+Arrow Down anywhere in the row. The new order goes out through v-model.
       */
      reorderable?: boolean
      /**
       * Grouped mode: the row field that holds how the row joins the one before (and or or, the Rules Engine
       * conditional). Set, every row after the first shows its own join as a button that switches it, the first
       * row of each group keeps null, each group's Add becomes an And and an Or button, and the groups are joined
       * by and. Empty joins every row by and, and the groups by or.
       */
      joinKey?: string
      /** Accessible name of the list of rows. */
      ariaLabel?: string
    }>(),
    {
      definition: () => [],
      errors: () => [],
      addButtonLabel: '',
      removeButtonLabel: '',
      addGroupLabel: '',
      emptyTitle: '',
      limit: undefined,
      groupLimit: undefined,
      minItems: 0,
      newItem: undefined,
      itemRemovable: undefined,
      size: 'medium',
      disabled: false,
      addDisabled: false,
      reorderable: false,
      joinKey: '',
      ariaLabel: ''
    }
  )

  const emit = defineEmits<{
    add: [event: MouseEvent, detail: { index: number; groupIndex?: number }]
    remove: [
      event: MouseEvent | KeyboardEvent,
      detail: { index: number; item: TItem; groupIndex?: number }
    ]
  }>()

  const items = defineModel<TItem[]>('items', { default: () => [] })
  const groups = defineModel<TItem[][] | undefined>('groups')

  const slots = defineSlots<
    {
      row?(scope: AttributeEditorRowScope<TItem>): unknown
      empty?(): unknown
      actions?(): unknown
      info?(): unknown
      'row-actions'?(scope: AttributeEditorRowActionsScope<TItem>): unknown
      'row-details'?(scope: AttributeEditorRowDetailsScope<TItem>): unknown
      limit?(scope: { count: number; limit: number; left: number }): unknown
    } & AttributeEditorCellSlots<TItem>
  >()

  const attrs = useAttrs()
  const { t } = useTranslate({ attributeEditor: en.attributeEditor })
  const baseId = useId()
  const rootEl = ref<HTMLElement | null>(null)
  const addEl = ref<{ $el?: HTMLElement } | null>(null)
  const { announce } = useAnnouncer()
  const hintId = `${baseId}-reorder-hint`
  const limitId = (groupIndex = 0) => `${baseId}-limit-${groupIndex}`

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'attribute-editor'
  })

  const grouped = computed(() => groups.value !== undefined)
  const groupList = computed<TItem[][]>(() =>
    grouped.value ? (groups.value ?? []) : [items.value]
  )
  const total = computed(() => groupList.value.reduce((sum, group) => sum + group.length, 0))

  const keys = createRowKeys(baseId)
  const rowKey = (item: TItem) => keys.keyOf(item, 'row')
  const groupKey = (group: TItem[]) => keys.keyOf(group, 'group')
  const cloneGroups = () => keys.clone(groupList.value)

  const joined = computed(() => grouped.value && props.joinKey !== '')
  const joinOf = (item: object): AttributeEditorJoin | undefined =>
    joined.value ? joinIn(item, props.joinKey) : undefined
  const groupJoin = computed<AttributeEditorJoin>(() => (joined.value ? 'and' : 'or'))
  const addJoins = computed(() => (joined.value ? ATTRIBUTE_EDITOR_JOINS : [null]))
  const { addLabel, groupAddLabel, emptyText, addJoinedLabel, removeLabel, limitText } =
    useAttributeEditorCopy(props, t, groupJoin)

  const columnCount = computed(() => Math.max(props.definition.length, 1))

  const limitShown = computed(() => props.limit !== undefined && !props.disabled)
  const rowErrors = (index: number, groupIndex: number | undefined) =>
    rowErrorsAt(props.errors as unknown[], index, groupIndex)

  const removable = (item: TItem) =>
    !props.disabled && total.value > props.minItems && (props.itemRemovable?.(item) ?? true)

  const position = (index: number, groupIndex: number | undefined) =>
    positionIn(groupList.value, index, groupIndex)

  const commit = (next: TItem[][], message?: () => string) => {
    if (grouped.value)
      groups.value = joined.value ? clearLeadJoins(next, props.joinKey, keys) : next
    else items.value = next[0] ?? []
    if (message) announce(message())
  }

  const wiring: AttributeEditorRowsWiring<TItem> = {
    grouped,
    groupList,
    total,
    keys,
    cloneGroups,
    commit,
    position,
    removable,
    say: (key, params) => t(`attributeEditor.${key}`, params),
    limitNote: limitText,
    onAdd: (event, detail) => emit('add', event, detail),
    onRemove: (event, detail) => emit('remove', event, detail),
    rootEl,
    addEl
  }
  const move = useAttributeEditorRows(props, wiring)
  const { add, addGroup, remove, update } = move

  const toggleJoin = (index: number, groupIndex: number | undefined) => {
    const item = groupList.value[groupIndex ?? 0]?.[index]
    if (!item || !joined.value || props.disabled) return
    const next: AttributeEditorJoin = joinOf(item) === 'or' ? 'and' : 'or'
    update(index, groupIndex, props.joinKey, next)
    announce(
      t('attributeEditor.joinChanged', {
        index: position(index, groupIndex),
        word: t(`attributeEditor.${next}`)
      })
    )
  }

  const { rowReorderShown, groupReorderShown, actionCount, fit, atLimit, canAddGroup } =
    useAttributeEditorLayout(props, {
      customRow: () => Boolean(slots.row),
      grouped,
      groupList,
      columns: columnCount
    })

  const drag = useAttributeEditorDrag(
    props,
    rootEl,
    (event) => rowItemAt(event, rootEl.value, groupList.value, grouped.value, rowKey),
    move.onRowKeydown,
    (scope, from, to, groupIndex) =>
      scope === 'group' ? move.moveGroup(from, to) : move.moveRow(from, groupIndex, to)
  )
  const { armed, onDragstart, onDragover, onDrop, onDragend, dragging, dropEdge } = drag

  provide(AttributeEditorInjectionKey, {
    testId,
    slots: useSlots(),
    props,
    hintId,
    groupCount: computed(() => groupList.value.length),
    joinOf,
    toggleJoin,
    rowErrors,
    position,
    removeLabel,
    update,
    remove,
    move,
    drag
  })
</script>

<script lang="ts">
  export type {
    AttributeEditorCellScope,
    AttributeEditorCellSlots,
    AttributeEditorColumn,
    AttributeEditorErrors,
    AttributeEditorItem,
    AttributeEditorJoin,
    AttributeEditorRowActionsScope,
    AttributeEditorRowDetailsScope,
    AttributeEditorRowErrors,
    AttributeEditorRowScope,
    AttributeEditorSize
  } from './types'
</script>

<template>
  <div
    data-slot="attribute-editor"
    ref="rootEl"
    v-bind="$attrs"
    class="group group/attribute-editor @container/attribute-editor flex w-full min-w-0 flex-col gap-(--spacing-md)"
    :style="{ '--attribute-editor-columns': String(columnCount) }"
    :data-testid="testId"
    :data-size="size"
    :data-fit="fit"
    :data-mode="grouped ? 'grouped' : 'list'"
    :data-disabled="disabled || null"
  >
    <p
      v-if="total === 0"
      class="m-0 text-body-sm text-(--text-muted)"
      :data-testid="`${testId}__empty`"
    >
      <slot name="empty">{{ emptyText }}</slot>
    </p>

    <TransitionGroup
      v-if="total > 0"
      :tag="grouped ? 'ol' : 'div'"
      :role="grouped ? 'list' : undefined"
      class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-sm) p-0"
      :aria-label="grouped ? ariaLabel || undefined : undefined"
      enter-active-class="animate-content-enter motion-reduce:animate-none"
      leave-active-class="animate-content-exit motion-reduce:animate-none"
      @before-leave="hideLeavingRow"
    >
      <component
        :is="grouped ? 'li' : 'div'"
        v-for="(group, groupIndex) in groupList"
        :key="grouped ? groupKey(group) : 'list'"
        :class="GROUP_CLASS"
        :data-grouped="grouped || null"
        :data-group-index="grouped ? groupIndex : undefined"
        :data-dragging="grouped ? dragging('group', groupIndex, undefined) : undefined"
        :data-drop="grouped ? dropEdge('group', groupIndex, undefined) : undefined"
        :draggable="grouped && armed === groupKey(group) ? 'true' : undefined"
        :data-testid="grouped ? `${testId}__group` : undefined"
        @dragstart="grouped && onDragstart($event, 'group', groupKey(group), groupIndex, undefined)"
        @dragover="grouped && onDragover($event, 'group', groupIndex, undefined)"
        @drop="grouped && onDrop($event, 'group', undefined)"
        @dragend="onDragend"
      >
        <span
          v-if="grouped && groupIndex > 0"
          class="flex"
          ><AttributeEditorConnector
            :word="groupJoin"
            :toggle="false"
        /></span>
        <div
          :class="BOX_CLASS"
          :data-grouped="grouped || null"
        >
          <AttributeEditorGroupBar
            v-if="groupReorderShown"
            :group-index="groupIndex"
            :group-key="groupKey(group)"
          />
          <div
            :role="grouped ? 'group' : undefined"
            :aria-label="
              grouped ? t('attributeEditor.group', { index: groupIndex + 1 }) : undefined
            "
            class="flex min-w-0 flex-col gap-(--spacing-sm)"
          >
            <AttributeEditorHeader
              v-if="!slots.row && definition.length && group.length"
              :action-count="actionCount(group)"
              :grouped="grouped"
              :reorder-shown="rowReorderShown(group)"
            />

            <TransitionGroup
              tag="ul"
              role="list"
              class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-sm) p-0"
              :aria-label="!grouped ? ariaLabel || undefined : undefined"
              enter-active-class="animate-content-enter motion-reduce:animate-none"
              leave-active-class="animate-content-exit motion-reduce:animate-none"
              @before-leave="hideLeavingRow"
            >
              <AttributeEditorRow
                v-for="(item, index) in group"
                :key="rowKey(item)"
                :item="item"
                :index="index"
                :group-index="grouped ? groupIndex : undefined"
                :grouped="grouped"
                :group-length="group.length"
                :reorder-shown="rowReorderShown(group)"
                :removable="removable(item)"
                :item-key="rowKey(item)"
              />
            </TransitionGroup>
          </div>

          <div
            v-if="grouped"
            :class="GROUP_FOOTER_CLASS"
          >
            <Button
              v-for="join in addJoins"
              :key="join ?? 'add'"
              :label="
                join
                  ? t(join === 'and' ? 'attributeEditor.addAnd' : 'attributeEditor.addOr')
                  : addLabel
              "
              :aria-label="join ? addJoinedLabel(join) : undefined"
              icon="az az-plus"
              :variant="join ? 'outline' : 'ghost'"
              size="small"
              :disabled="disabled || addDisabled || atLimit(group)"
              :aria-describedby="limitShown ? limitId(groupIndex) : undefined"
              :data-join="join ?? undefined"
              :data-testid="`${testId}__add`"
              @click="add($event, groupIndex, join ? { [joinKey]: join } : undefined)"
            />
            <span
              v-if="limitShown"
              :id="limitId(groupIndex)"
              class="text-label-sm text-(--text-muted)"
              >{{ limitText(group.length) }}</span
            >
          </div>
        </div>
      </component>
    </TransitionGroup>

    <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
      <div class="flex flex-wrap items-center gap-(--spacing-xs)">
        <Button
          v-if="!grouped"
          key="add"
          ref="addEl"
          :label="addLabel"
          icon="az az-plus"
          variant="outline"
          size="medium"
          :disabled="disabled || addDisabled || atLimit(items)"
          :aria-describedby="limitShown ? limitId() : undefined"
          :data-testid="`${testId}__add`"
          @click="add($event)"
        />
        <Button
          v-else
          key="add-group"
          ref="addEl"
          :label="groupAddLabel"
          icon="az az-plus"
          variant="outline"
          size="medium"
          :disabled="!canAddGroup"
          :data-testid="`${testId}__add-group`"
          @click="addGroup"
        />
        <slot name="actions" />
      </div>
      <p
        v-if="!grouped && limitShown"
        :id="limitId()"
        class="m-0 text-label-sm text-(--text-muted)"
        :data-testid="`${testId}__limit`"
      >
        <slot
          name="limit"
          :count="items.length"
          :limit="limit ?? 0"
          :left="Math.max((limit ?? 0) - items.length, 0)"
          >{{ limitText(items.length) }}</slot
        >
      </p>
      <slot name="info" />
    </div>

    <span
      v-if="reorderable"
      :id="hintId"
      class="sr-only"
      >{{ t('attributeEditor.reorderHint') }}</span
    >
  </div>
</template>
