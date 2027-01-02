<script setup lang="ts">
  import { computed, type FunctionalComponent, inject, renderSlot } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import Field from '../../field/field.vue'
  import FieldError from '../../field/field-error/field-error.vue'
  import FieldLabel from '../../field/field-label/field-label.vue'
  import Input from '../../input/input.vue'
  import { AttributeEditorInjectionKey } from '../injection-key'
  import AttributeEditorConnector from './attribute-editor-connector.vue'

  defineOptions({ name: 'AttributeEditorRow', inheritAttrs: false })

  const props = defineProps<{
    item: object
    index: number
    groupIndex: number | undefined
    grouped: boolean
    groupLength: number
    reorderShown: boolean
    removable: boolean
    itemKey: string
  }>()

  const ctx = inject(AttributeEditorInjectionKey)
  if (!ctx) throw new Error('AttributeEditorRow must be used inside AttributeEditor.')
  const { testId, hintId, move, drag } = ctx
  const { armed, dragging, dropEdge } = drag
  const editor = ctx.props
  const { t } = useTranslate({ attributeEditor: en.attributeEditor })

  const RootSlot: FunctionalComponent<{
    name: string
    scope: Record<string, unknown>
  }> = (slotProps, { slots }) =>
    renderSlot(ctx.slots, slotProps.name, { ...slotProps.scope }, slots['default'])

  const errors = computed(() => ctx.rowErrors(props.index, props.groupIndex))
  const place = computed(() => ({
    index: ctx.position(props.index, props.groupIndex)
  }))
  const removeText = computed(() => ctx.removeLabel(place.value.index, props.item))
  const update = (key: string, value: unknown) =>
    ctx.update(props.index, props.groupIndex, key, value)
  const remove = (event: MouseEvent | KeyboardEvent) =>
    ctx.remove(event, props.index, props.groupIndex)

  const lastColumn = computed(() => editor.definition.length - 1)
  const joinable = computed(() => ctx.joinOf(props.item) !== undefined)
  const join = computed(() => ctx.joinOf(props.item) ?? 'and')

  const ROW_CLASS =
    'relative flex min-w-0 flex-col gap-(--spacing-xs) border-t border-(--border-muted) pt-(--spacing-sm) ' +
    'first:border-t-0 first:pt-0 ' +
    'group-data-[fit=md]:@md/attribute-editor:border-t-0 group-data-[fit=xl]:@xl/attribute-editor:border-t-0 group-data-[fit=3xl]:@3xl/attribute-editor:border-t-0 ' +
    'group-data-[fit=md]:@md/attribute-editor:pt-0 group-data-[fit=xl]:@xl/attribute-editor:pt-0 group-data-[fit=3xl]:@3xl/attribute-editor:pt-0 ' +
    'data-[dragging]:rounded-(--shape-card) data-[dragging]:opacity-60 data-[dragging]:outline-dashed data-[dragging]:outline-2 data-[dragging]:outline-offset-2 ' +
    'data-[dragging]:outline-(--accent) ' +
    'data-[drop]:before:pointer-events-none data-[drop]:before:absolute data-[drop]:before:inset-x-0 data-[drop]:before:h-0.5 data-[drop]:before:bg-(--accent) ' +
    "data-[drop]:before:content-[''] data-[drop=before]:before:-top-(--spacing-2xs) data-[drop=after]:before:-bottom-(--spacing-2xs)"

  const fieldOf = (item: object, key: string): unknown => (item as Record<string, unknown>)[key]

  const GRID_CLASS =
    'grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-(--spacing-xs) data-[lead]:grid-cols-[auto_minmax(0,1fr)_auto]'

  const STRIP_CLASS =
    'group/strip order-last col-span-full grid min-w-0 grid-cols-1 gap-(--spacing-sm) ' +
    'group-data-[fit=md]:@md/attribute-editor:col-span-1 group-data-[fit=xl]:@xl/attribute-editor:col-span-1 group-data-[fit=3xl]:@3xl/attribute-editor:col-span-1 ' +
    'group-data-[fit=md]:@md/attribute-editor:order-none group-data-[fit=xl]:@xl/attribute-editor:order-none group-data-[fit=3xl]:@3xl/attribute-editor:order-none ' +
    'group-data-[fit=md]:@md/attribute-editor:gap-0 group-data-[fit=xl]:@xl/attribute-editor:gap-0 group-data-[fit=3xl]:@3xl/attribute-editor:gap-0 ' +
    'group-data-[fit=md]:@md/attribute-editor:grid-cols-[repeat(var(--attribute-editor-columns),minmax(0,1fr))] ' +
    'group-data-[fit=xl]:@xl/attribute-editor:grid-cols-[repeat(var(--attribute-editor-columns),minmax(0,1fr))] ' +
    'group-data-[fit=3xl]:@3xl/attribute-editor:grid-cols-[repeat(var(--attribute-editor-columns),minmax(0,1fr))]'

  const DETAILS_CLASS =
    'order-last col-span-full min-w-0 pt-(--spacing-2xs) empty:hidden ' +
    'group-data-[fit=md]:@md/attribute-editor:order-none group-data-[fit=xl]:@xl/attribute-editor:order-none group-data-[fit=3xl]:@3xl/attribute-editor:order-none ' +
    'group-data-[fit=md]:@md/attribute-editor:pt-0 group-data-[fit=xl]:@xl/attribute-editor:pt-0 group-data-[fit=3xl]:@3xl/attribute-editor:pt-0 ' +
    'group-data-[fit=md]:@md/attribute-editor:col-start-1 group-data-[fit=xl]:@xl/attribute-editor:col-start-1 group-data-[fit=3xl]:@3xl/attribute-editor:col-start-1 ' +
    'group-data-[fit=md]:@md/attribute-editor:in-data-[lead]:col-start-2 group-data-[fit=xl]:@xl/attribute-editor:in-data-[lead]:col-start-2 ' +
    'group-data-[fit=3xl]:@3xl/attribute-editor:in-data-[lead]:col-start-2 ' +
    'group-data-[fit=md]:@md/attribute-editor:col-end-auto group-data-[fit=xl]:@xl/attribute-editor:col-end-auto group-data-[fit=3xl]:@3xl/attribute-editor:col-end-auto'

  const CELL_CLASS =
    'relative flex min-w-0 items-stretch rounded-(--shape-control) border border-(--border-input) bg-(--bg-surface) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    'group-data-[size=small]/attribute-editor:h-(--height-control-sm) group-data-[size=medium]/attribute-editor:h-(--height-control-md) ' +
    'group-data-[size=large]/attribute-editor:h-(--height-control-lg) ' +
    'not-data-[invalid]:not-data-[disabled]:hover:z-1 not-data-[invalid]:not-data-[disabled]:hover:border-(--border-strong) ' +
    'focus-within:z-2 focus-within:ring-2 focus-within:ring-inset focus-within:ring-(--ring-color) ' +
    'data-[invalid]:z-1 data-[invalid]:border-(--danger-border) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:bg-(--bg-disabled) ' +
    '[&>*]:min-w-0 [&>:not([data-slot=checkbox],[data-slot=switch])]:flex-1 [&_:has(>[data-slot=input])]:h-full ' +
    '[&>[data-slot=checkbox]]:mx-(--spacing-sm) [&>[data-slot=checkbox]]:my-auto [&>[data-slot=switch]]:mx-(--spacing-sm) [&>[data-slot=switch]]:my-auto ' +
    '[&_[data-slot=input]]:h-full! [&_[data-slot=input]]:border-0! [&_[data-slot=input]]:rounded-[inherit]! [&_[data-slot=input]]:bg-transparent! ' +
    '[&_:has(>input[data-slot$=-input])]:h-full! [&_:has(>input[data-slot$=-input])]:border-0! ' +
    '[&_:has(>input[data-slot$=-input])]:rounded-[inherit]! [&_:has(>input[data-slot$=-input])]:bg-transparent! ' +
    '[&_[role=combobox]]:h-full! [&_[role=combobox]]:border-0! [&_[role=combobox]]:rounded-[inherit]! [&_[role=combobox]]:bg-transparent! ' +
    '[&_*]:focus-visible:ring-0! [&_*]:focus-visible:ring-offset-0! [&_*]:focus-within:ring-0! [&_*]:focus-within:ring-offset-0! ' +
    'group-data-[fit=md]:@md/attribute-editor:data-[join-start]:-ms-px group-data-[fit=xl]:@xl/attribute-editor:data-[join-start]:-ms-px ' +
    'group-data-[fit=3xl]:@3xl/attribute-editor:data-[join-start]:-ms-px ' +
    'group-data-[fit=md]:@md/attribute-editor:data-[join-start]:rounded-s-none group-data-[fit=xl]:@xl/attribute-editor:data-[join-start]:rounded-s-none ' +
    'group-data-[fit=3xl]:@3xl/attribute-editor:data-[join-start]:rounded-s-none ' +
    'group-data-[fit=md]:@md/attribute-editor:data-[join-end]:rounded-e-none group-data-[fit=xl]:@xl/attribute-editor:data-[join-end]:rounded-e-none ' +
    'group-data-[fit=3xl]:@3xl/attribute-editor:data-[join-end]:rounded-e-none'

  const TRIM_CLASS =
    'group-data-[size=small]/attribute-editor:my-[calc((1.5rem-var(--height-control-sm))/2)] ' +
    'group-data-[size=medium]/attribute-editor:my-[calc((1.5rem-var(--height-control-md))/2)] ' +
    'group-data-[size=large]/attribute-editor:my-[calc((1.5rem-var(--height-control-lg))/2)] ' +
    'group-data-[fit=md]:@md/attribute-editor:my-0 group-data-[fit=xl]:@xl/attribute-editor:my-0 group-data-[fit=3xl]:@3xl/attribute-editor:my-0'

  const LINE_CLASS =
    'hidden items-center gap-(--spacing-2xs) has-[>:not(span:empty)]:flex ' +
    'group-data-[fit=md]:@md/attribute-editor:flex group-data-[fit=xl]:@xl/attribute-editor:flex group-data-[fit=3xl]:@3xl/attribute-editor:flex ' +
    'group-data-[size=small]/attribute-editor:h-(--height-control-sm) group-data-[size=medium]/attribute-editor:h-(--height-control-md) ' +
    'group-data-[size=large]/attribute-editor:h-(--height-control-lg)'

  const CONNECTOR_CLASS =
    'hidden shrink-0 not-empty:flex ' +
    'group-data-[fit=md]:@md/attribute-editor:flex group-data-[fit=xl]:@xl/attribute-editor:flex group-data-[fit=3xl]:@3xl/attribute-editor:flex ' +
    'group-data-[fit=md]:@md/attribute-editor:w-12 group-data-[fit=xl]:@xl/attribute-editor:w-12 group-data-[fit=3xl]:@3xl/attribute-editor:w-12 ' +
    'group-data-[fit=md]:@md/attribute-editor:justify-center group-data-[fit=xl]:@xl/attribute-editor:justify-center group-data-[fit=3xl]:@3xl/attribute-editor:justify-center'

  const REMOVE_PLACEHOLDER_CLASS =
    'hidden ' +
    'group-data-[fit=md]:@md/attribute-editor:block group-data-[fit=xl]:@xl/attribute-editor:block group-data-[fit=3xl]:@3xl/attribute-editor:block ' +
    'group-data-[size=small]/attribute-editor:w-7 group-data-[size=medium]/attribute-editor:w-8 group-data-[size=large]/attribute-editor:w-10'
</script>

<template>
  <li
    :class="ROW_CLASS"
    :data-row="index"
    :data-group="groupIndex"
    :data-dragging="dragging('row', index, groupIndex)"
    :data-drop="dropEdge('row', index, groupIndex)"
    :draggable="armed === itemKey ? 'true' : undefined"
    :data-testid="`${testId}__row`"
  >
    <span
      v-if="ctx.slots['row'] && grouped && index > 0"
      class="self-start"
      ><AttributeEditorConnector
        :word="join"
        :toggle="joinable"
        @toggle="ctx.toggleJoin(index, groupIndex)"
    /></span>
    <RootSlot
      name="row"
      :scope="{
        item,
        index,
        groupIndex,
        errors,
        update,
        remove,
        removable,
        removeLabel: removeText,
        move: (_event: MouseEvent | KeyboardEvent, offset: number) =>
          move.moveRow(index, groupIndex, index + offset)
      }"
    >
      <div
        :class="GRID_CLASS"
        :data-lead="grouped || reorderShown || null"
      >
        <div
          v-if="grouped || reorderShown"
          :class="[LINE_CLASS, grouped && TRIM_CLASS]"
        >
          <span
            v-if="grouped"
            :class="CONNECTOR_CLASS"
            ><AttributeEditorConnector
              v-if="index > 0 || groupIndex === 0"
              :word="index > 0 ? join : 'if'"
              :toggle="index > 0 && joinable"
              @toggle="ctx.toggleJoin(index, groupIndex)"
          /></span>
          <IconButton
            v-if="reorderShown"
            icon="az az-menu"
            variant="ghost"
            :size="editor.size"
            data-reorder="grip"
            :aria-label="t('attributeEditor.reorder', place)"
            :aria-describedby="hintId"
            :disabled="editor.disabled"
            :data-testid="`${testId}__grip`"
            class="cursor-grab text-(--text-muted) hover:text-(--text-default) active:cursor-grabbing"
            @pointerdown="drag.arm(itemKey)"
            @pointerup="drag.disarm"
            @pointercancel="drag.disarm"
            @keydown="move.onGripKeydown($event, index, groupIndex)"
          />
        </div>
        <div :class="STRIP_CLASS">
          <Field
            v-for="(column, columnIndex) in editor.definition"
            :key="column.key"
            class="min-w-0"
            :invalid="Boolean(errors[column.key])"
            :required="column.required"
            :disabled="editor.disabled"
            :data-testid="`${testId}__cell`"
          >
            <FieldLabel
              class="group-data-[fit=md]:@md/attribute-editor:sr-only group-data-[fit=xl]:@xl/attribute-editor:sr-only group-data-[fit=3xl]:@3xl/attribute-editor:sr-only"
              >{{ column.label }}</FieldLabel
            >
            <div
              :class="CELL_CLASS"
              :data-join-start="columnIndex > 0 || null"
              :data-join-end="columnIndex < lastColumn || null"
              :data-invalid="Boolean(errors[column.key]) || null"
              :data-disabled="editor.disabled || null"
              :data-testid="`${testId}__cell-frame`"
            >
              <RootSlot
                :name="`cell-${column.key}`"
                :scope="{
                  item,
                  index,
                  groupIndex,
                  value: fieldOf(item, column.key),
                  update: (value: unknown) => update(column.key, value),
                  invalid: Boolean(errors[column.key])
                }"
              >
                <Input
                  :model-value="String(fieldOf(item, column.key) ?? '')"
                  :placeholder="column.placeholder ?? ''"
                  :size="editor.size"
                  autocomplete="off"
                  :spellcheck="false"
                  @update:model-value="(value: string) => update(column.key, value)"
                />
              </RootSlot>
            </div>
            <FieldError v-if="errors[column.key]">{{ errors[column.key] }}</FieldError>
          </Field>
        </div>
        <div
          :class="[LINE_CLASS, grouped && TRIM_CLASS]"
          class="-col-end-1 justify-end"
        >
          <template v-if="reorderShown">
            <LazyTooltip :content="t('attributeEditor.moveUp', place)">
              <IconButton
                icon="az az-chevron-up"
                variant="ghost"
                :size="editor.size"
                data-reorder="up"
                :aria-label="t('attributeEditor.moveUp', place)"
                :disabled="editor.disabled || index === 0"
                :data-testid="`${testId}__move-up`"
                @click="move.moveRow(index, groupIndex, index - 1)"
              />
            </LazyTooltip>
            <LazyTooltip :content="t('attributeEditor.moveDown', place)">
              <IconButton
                icon="az az-chevron-down"
                variant="ghost"
                :size="editor.size"
                data-reorder="down"
                :aria-label="t('attributeEditor.moveDown', place)"
                :disabled="editor.disabled || index === groupLength - 1"
                :data-testid="`${testId}__move-down`"
                @click="move.moveRow(index, groupIndex, index + 1)"
              />
            </LazyTooltip>
          </template>
          <RootSlot
            name="row-actions"
            :scope="{
              item,
              index,
              groupIndex,
              remove: (event: MouseEvent | KeyboardEvent) => remove(event),
              removable,
              removeLabel: removeText
            }"
          >
            <LazyTooltip
              v-if="removable"
              :content="removeText"
            >
              <IconButton
                icon="az az-trash"
                variant="ghost"
                :size="editor.size"
                :aria-label="removeText"
                :data-testid="`${testId}__remove`"
                @click="remove($event)"
              />
            </LazyTooltip>
            <span
              v-else
              aria-hidden="true"
              :class="REMOVE_PLACEHOLDER_CLASS"
            />
          </RootSlot>
        </div>
        <div
          v-if="ctx.slots['row-details']"
          :class="DETAILS_CLASS"
          :data-testid="`${testId}__details`"
        >
          <RootSlot
            name="row-details"
            :scope="{ item, index, groupIndex, errors, update }"
          />
        </div>
      </div>
    </RootSlot>
  </li>
</template>
