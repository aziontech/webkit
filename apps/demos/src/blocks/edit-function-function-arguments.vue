<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CodeEditor from '@aziontech/ui/code-editor'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import ResizableRoot from '@aziontech/ui/resizable-root'
  import { computed, ref, watch } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import { cleanSchema, loadMonaco } from './edit-function.function-editor'
  import type { UseFunctionFieldsReturn } from './edit-function.use-function-fields'
  import type { FunctionEditorField } from './edit-function.vue'
  import FunctionFieldItem from './edit-function-function-field-item.vue'

  export interface FunctionArgumentsProps {
    /** The save is in flight: the editors and the field list lock. */
    saving: boolean
    /** Prefix of the ids inside the argument form. */
    formId: string
    /** The field list behaviour. */
    fields: UseFunctionFieldsReturn
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FunctionCopy>
  }

  const props = withDefaults(defineProps<FunctionArgumentsProps>(), { labels: () => ({}) })

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))

  const schema = defineModel<string>('schema', { required: true })
  const draftFields = defineModel<FunctionEditorField[]>('draftFields', { required: true })

  const schemaWidth = ref(420)
  const schemaExpanded = ref(true)
  const schemaHeight = ref(240)
  const splitEl = ref<HTMLElement | null>(null)
  const splitWidth = ref(0)
  const splitStacked = computed(() => splitWidth.value > 0 && splitWidth.value < 640)
  const schemaMax = computed(() => {
    if (splitStacked.value) return 480
    if (splitWidth.value === 0) return 720
    return Math.min(720, Math.max(280, Math.floor(splitWidth.value * 0.45)))
  })
  const setSchemaBasis = (value: number | undefined) => {
    if (value === undefined) return
    if (splitStacked.value) schemaHeight.value = value
    else schemaWidth.value = value
  }
  watch(splitEl, (el, _previous, onCleanup) => {
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) splitWidth.value = entry.contentRect.width
    })
    observer.observe(el)
    onCleanup(() => observer.disconnect())
  })

  const removeFormOpen = ref(false)
  const removeForm = () => {
    schema.value = cleanSchema
    draftFields.value = []
    removeFormOpen.value = false
  }
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
    <div
      class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-xs)"
    >
      <span class="text-label-sm text-(--text-muted)">
        {{ copy.fieldsCount(draftFields.length) }}
      </span>
      <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
        <Button
          :label="copy.addField"
          variant="outline"
          size="medium"
          icon="az az-plus"
          :disabled="saving"
          @click="fields.addField"
        />
        <ConfirmDialog
          v-model:open="removeFormOpen"
          :title="copy.removeForm"
          :description="copy.removeFormDescription(draftFields.length)"
          :confirm-label="copy.removeForm"
          size="small"
          @confirm="removeForm"
        >
          <template #trigger>
            <Button
              :label="copy.removeForm"
              variant="outline"
              size="medium"
              icon="az az-x"
              :disabled="saving"
            />
          </template>
        </ConfirmDialog>
      </div>
    </div>
    <div
      ref="splitEl"
      class="flex min-h-0 flex-1"
    >
      <ResizableRoot
        class="w-full"
        :orientation="splitStacked ? 'vertical' : 'horizontal'"
        :aria-label="copy.argumentForm"
      >
        <ResizablePane
          :basis="splitStacked ? schemaHeight : schemaWidth"
          v-model:open="schemaExpanded"
          collapsible
          :min="splitStacked ? 160 : 280"
          :max="schemaMax"
          :aria-label="copy.schema"
          @update:basis="setSchemaBasis"
        >
          <div class="flex min-h-0 w-full flex-1 flex-col">
            <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <div class="flex min-h-0 flex-1 flex-col">
                <CodeEditor
                  :readonly="saving"
                  v-model="schema"
                  language="json"
                  path="args.json"
                  fill
                  :bordered="false"
                  pad-line-numbers
                  :loader="loadMonaco"
                  :aria-label="copy.schemaEditor"
                />
              </div>
            </div>
          </div>
        </ResizablePane>
        <ResizableHandle :aria-label="copy.resizeSchema" />
        <ResizablePane :aria-label="copy.fields">
          <div
            v-if="draftFields.length === 0"
            class="flex min-h-0 flex-1 p-(--spacing-sm)"
          >
            <div class="flex min-h-0 flex-1">
              <EmptyState
                bordered
                icon="az az-circle-plus"
                :title="copy.emptyTitle"
                :description="copy.emptyDescription"
                class="w-full"
              >
                <template #actions>
                  <Button
                    :label="copy.addField"
                    variant="secondary"
                    size="medium"
                    icon="az az-plus"
                    @click="fields.addField"
                  />
                  <Link
                    :label="copy.readAboutArguments"
                    size="medium"
                    href="https://example.com/docs/arguments"
                    target="_blank"
                  />
                </template>
              </EmptyState>
            </div>
          </div>
          <div
            v-else
            class="min-h-0 flex-1 overflow-auto p-(--spacing-sm) pb-[calc(var(--spacing-sm)+var(--save-bar-inset,0rem))]"
          >
            <fieldset
              class="layout-column-form m-0 flex min-w-0 flex-col gap-(--spacing-sm) border-0 p-0"
              :disabled="saving"
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <FunctionFieldItem
                      v-for="(field, index) in draftFields"
                      :key="field.id"
                      :field="field"
                      @update:field="(next) => (draftFields[index] = next)"
                      :index="index"
                      :count="draftFields.length"
                      :form-id="formId"
                      :fields="fields"
                      :labels="labels"
                    />
                  </Item.List>
                </template>
              </Card>
            </fieldset>
          </div>
        </ResizablePane>
      </ResizableRoot>
    </div>
  </div>
</template>
