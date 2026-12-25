<script setup lang="ts">
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import type { RuleListControl } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { RuleListRule } from './view-rule-list.vue'

  export interface RuleMoveCellProps {
    /** The rule of the row. */
    row: RuleListRule
    /** The label of its phase. */
    phaseLabel: string
    /** How many rules the phase has. */
    total: number
    /** The narrow layout: one Move menu instead of the position field and the arrows, and no drag handle. */
    narrow: boolean
    /** Why the rule cannot move, or nothing. */
    lockReason: string
    /** The zero-based position of the rule. */
    position: number
    /** How many locked rules lead the phase. */
    pinned: number
    /** The rule can move up. */
    canMoveUp: boolean
    /** The rule can move down. */
    canMoveDown: boolean
    /** The value the position field shows. */
    positionValue: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleMoveCellProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    'menu-select': [value: DropdownMenuItemValue]
    step: [direction: number, control: RuleListControl]
    'position-input': [value: string]
    commit: [refocus: boolean]
    cancel: []
  }>()

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))

  const STEP_BUTTONS_CLASS =
    'flex items-center gap-(--spacing-2xs) opacity-0 transition-opacity ' +
    'duration-fast-02 ease-productive-entrance focus-within:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none [[data-reorder-row]:hover_&]:opacity-100'
</script>

<template>
  <div
    v-if="narrow"
    :data-rule-id="row.id"
    class="flex items-center justify-center"
  >
    <DropdownMenu
      side="bottom"
      align="end"
      :disabled="Boolean(lockReason)"
      @select="(_event, value) => emit('menu-select', value)"
    >
      <DropdownMenu.Trigger>
        <IconButton
          icon="az az-move-vertical"
          variant="ghost"
          size="medium"
          data-control="menu"
          :disabled="Boolean(lockReason)"
          :disabled-reason="lockReason"
          :aria-label="copy.moveMenuAriaLabel(row.name, position + 1, total)"
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Group>
        <DropdownMenu.Item
          value="top"
          :label="copy.moveToTop"
          :disabled="!canMoveUp"
        />
        <DropdownMenu.Item
          value="up"
          :label="copy.moveUp"
          :disabled="!canMoveUp"
        />
        <DropdownMenu.Item
          value="down"
          :label="copy.moveDown"
          :disabled="!canMoveDown"
        />
        <DropdownMenu.Item
          value="bottom"
          :label="copy.moveToBottom"
          :disabled="!canMoveDown"
        />
      </DropdownMenu.Group>
    </DropdownMenu>
  </div>
  <div
    v-else
    :data-rule-id="row.id"
    class="flex items-center gap-(--spacing-2xs)"
  >
    <Tooltip :content="lockReason || copy.positionHint">
      <span class="inline-flex w-14 shrink-0 tabular-nums [&_input]:text-center">
        <Input
          :model-value="positionValue"
          size="small"
          inputmode="numeric"
          autocomplete="off"
          data-control="position"
          class="w-full"
          :disabled="Boolean(lockReason)"
          :aria-label="
            lockReason
              ? copy.positionLockedAriaLabel(position + 1, row.name, phaseLabel, lockReason)
              : copy.positionAriaLabel(row.name, phaseLabel, pinned + 1, total)
          "
          @update:model-value="(value: string) => emit('position-input', value)"
          @focus="($event.target as HTMLInputElement).select()"
          @keydown.enter.prevent="emit('commit', true)"
          @keydown.esc.prevent="emit('cancel')"
          @blur="emit('commit', false)"
        />
      </span>
    </Tooltip>
    <span
      data-slot="step-buttons"
      :class="STEP_BUTTONS_CLASS"
    >
      <Tooltip :content="lockReason || copy.moveUp">
        <IconButton
          icon="az az-chevron-up"
          variant="outline"
          size="small"
          data-control="up"
          :aria-label="copy.moveRuleUp(row.name)"
          :disabled="!canMoveUp"
          :disabled-reason="lockReason"
          @click="emit('step', -1, 'up')"
        />
      </Tooltip>
      <Tooltip :content="lockReason || copy.moveDown">
        <IconButton
          icon="az az-chevron-down"
          variant="outline"
          size="small"
          data-control="down"
          :aria-label="copy.moveRuleDown(row.name)"
          :disabled="!canMoveDown"
          :disabled-reason="lockReason"
          @click="emit('step', 1, 'down')"
        />
      </Tooltip>
    </span>
  </div>
</template>
