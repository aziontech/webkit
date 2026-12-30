<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'

  import type { PropertyFilterToken } from '../../../../composables/use-collection/lib/property-filter'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import ToggleGroup from '../../../action/toggle-group/toggle-group.vue'
  import Chip from '../../../input/chip/chip.vue'
  import FilterMenuStrip from '../../filter-menu/parts/filter-menu-strip.vue'
  import type { UsePropertyFilterTokensReturn } from '../composables/use-property-filter-tokens'

  defineOptions({ name: 'PropertyFilterTokens', inheritAttrs: false })

  interface Props {
    /** Token state of the filter. */
    filter: UsePropertyFilterTokensReturn
    /** Text of a token chip. */
    labelOf: (token: PropertyFilterToken) => string
    /** Items that match the query. Hidden when unset. */
    totalCount?: number
    /** Disables the tokens and the controls. */
    disabled: boolean
    /** Shows the Add group button. */
    grouped: boolean
    /** Shows the Match all / Match any toggle. */
    showOperations: boolean
    /** Shows the Clear filters button. */
    showClear: boolean
    /** Test id of the filter. */
    testId: string
  }

  const props = withDefaults(defineProps<Props>(), { totalCount: undefined })

  const emit = defineEmits<{
    'add-group': [event: MouseEvent]
    clear: [event: MouseEvent]
    emptied: [event: MouseEvent]
  }>()

  const { t } = useTranslate({ propertyFilter: en.propertyFilter })

  const { tokens, groups, operation, pendingGroup, conditionCount } = props.filter

  const operationOptions = computed(() => [
    { label: t('propertyFilter.matchAll'), value: 'and' },
    { label: t('propertyFilter.matchAny'), value: 'or' }
  ])

  const rowEl = ref<HTMLElement | null>(null)

  const removeButtons = (): HTMLElement[] =>
    Array.from(
      rowEl.value?.querySelectorAll<HTMLElement>(
        `[data-testid="${CSS.escape(props.testId)}__token__remove"]`
      ) ?? []
    )

  const removeAt = async (event: MouseEvent, remove: () => void): Promise<void> => {
    const buttons = removeButtons()
    const position = buttons.findIndex((button) => button === event.currentTarget)
    remove()
    if (buttons.length < 2) {
      emit('emptied', event)
      return
    }
    await nextTick()
    if (document.activeElement && document.activeElement !== document.body) return
    const left = removeButtons()
    left[Math.min(Math.max(position, 0), left.length - 1)]?.focus()
  }
</script>

<template>
  <div
    ref="rowEl"
    role="group"
    :aria-label="t('propertyFilter.tokens')"
    :aria-disabled="disabled || undefined"
    :data-testid="`${testId}__tokens`"
    class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs) @3xl/property-filter:flex-nowrap"
  >
    <div
      class="flex min-w-0 max-w-full items-center gap-(--spacing-xs) @max-xs/property-filter:contents"
    >
      <FilterMenuStrip
        :previous-label="t('propertyFilter.previous')"
        :next-label="t('propertyFilter.next')"
        :test-id="testId"
        :disabled="disabled"
      >
        <div
          class="flex min-h-(--height-row-sm) w-max items-center gap-(--spacing-xs) pointer-coarse:gap-(--spacing-sm)"
        >
          <template
            v-for="(token, index) in tokens"
            :key="`${index}-${token.propertyKey ?? ''}-${token.operator}-${token.value}`"
          >
            <span
              v-if="index > 0"
              :data-disabled="disabled || null"
              class="shrink-0 text-label-sm text-(--text-muted) data-[disabled]:text-(--text-disabled)"
              >{{ operation === 'or' ? t('propertyFilter.or') : t('propertyFilter.and') }}</span
            >
            <Chip
              :label="labelOf(token)"
              :disabled="disabled"
              :data-testid="`${testId}__token`"
              variant="filled"
              size="small"
              removable
              class="max-w-(--container-xs) shrink-0"
              @remove="(event) => removeAt(event, () => filter.removeToken(index))"
            />
          </template>
          <template
            v-for="(group, groupIndex) in groups"
            :key="`group-${groupIndex}`"
          >
            <span
              v-if="tokens.length || groupIndex > 0"
              :data-disabled="disabled || null"
              class="shrink-0 text-label-sm text-(--text-muted) data-[disabled]:text-(--text-disabled)"
              >{{ operation === 'or' ? t('propertyFilter.or') : t('propertyFilter.and') }}</span
            >
            <div
              role="group"
              :aria-label="t('propertyFilter.group', { index: groupIndex + 1 })"
              :data-testid="`${testId}__group`"
              class="flex shrink-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) px-(--spacing-xs) py-px min-h-(--height-control-md)"
            >
              <template
                v-for="(token, index) in group.tokens"
                :key="`${groupIndex}-${index}-${token.propertyKey ?? ''}-${token.operator}-${token.value}`"
              >
                <span
                  v-if="index > 0"
                  :data-disabled="disabled || null"
                  class="shrink-0 text-label-sm text-(--text-muted) data-[disabled]:text-(--text-disabled)"
                  >{{
                    group.operation === 'or' ? t('propertyFilter.or') : t('propertyFilter.and')
                  }}</span
                >
                <Chip
                  :label="labelOf(token)"
                  :disabled="disabled"
                  :data-testid="`${testId}__token`"
                  variant="filled"
                  size="small"
                  removable
                  class="max-w-(--container-xs) shrink-0"
                  @remove="
                    (event) => removeAt(event, () => filter.removeGroupToken(groupIndex, index))
                  "
                />
              </template>
              <ToggleGroup
                v-if="group.tokens.length > 1"
                :model-value="group.operation"
                :options="operationOptions"
                :aria-label="t('propertyFilter.groupOperation', { index: groupIndex + 1 })"
                :disabled="disabled"
                :data-testid="`${testId}__group-operation`"
                size="small"
                @update:model-value="filter.setGroupOperation(groupIndex, $event)"
              />
            </div>
          </template>
          <template v-if="pendingGroup">
            <span
              v-if="conditionCount > 0"
              :data-disabled="disabled || null"
              class="shrink-0 text-label-sm text-(--text-muted) data-[disabled]:text-(--text-disabled)"
              >{{ operation === 'or' ? t('propertyFilter.or') : t('propertyFilter.and') }}</span
            >
            <Chip
              :label="t('propertyFilter.newGroup')"
              :data-testid="`${testId}__pending-group`"
              variant="dashed"
              size="small"
            />
          </template>
        </div>
      </FilterMenuStrip>
      <Button
        key="button-2"
        v-if="showClear"
        :label="t('propertyFilter.clear')"
        :disabled="disabled"
        :data-testid="`${testId}__clear`"
        variant="ghost"
        size="small"
        class="shrink-0"
        @click="emit('clear', $event)"
      />
    </div>
    <Button
      v-if="grouped && groups.length && !pendingGroup"
      :label="t('propertyFilter.addGroup')"
      :disabled="disabled"
      :data-testid="`${testId}__add-group`"
      icon="az az-plus"
      variant="ghost"
      size="small"
      class="shrink-0"
      @click="emit('add-group', $event)"
    />
    <ToggleGroup
      v-if="conditionCount > 1 && showOperations"
      :model-value="operation"
      :options="operationOptions"
      :aria-label="t('propertyFilter.operation')"
      :disabled="disabled"
      :data-testid="`${testId}__operation`"
      size="small"
      class="shrink-0"
      @update:model-value="filter.setOperation"
    />
    <span
      v-if="totalCount !== undefined"
      :data-testid="`${testId}__count`"
      class="ms-auto shrink-0 text-label-sm text-(--text-muted) tabular-nums"
      ><bdi>{{ t('propertyFilter.matches', { count: totalCount }) }}</bdi></span
    >
  </div>
</template>
