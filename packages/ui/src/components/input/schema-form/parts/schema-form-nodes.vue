<script setup lang="ts">
  import { inject, useId } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import FieldDescription from '../../field/field-description/field-description.vue'
  import FieldGroup from '../../field/field-group/field-group.vue'
  import FieldLegend from '../../field/field-legend/field-legend.vue'
  import FieldSet from '../../field/field-set/field-set.vue'
  import { SchemaFormInjectionKey } from '../injection-key'
  import type { SchemaFormNode } from '../schema'
  import SchemaFormCollection from './schema-form-collection.vue'
  import SchemaFormField from './schema-form-field.vue'
  import SchemaFormNodes from './schema-form-nodes.vue'

  defineOptions({ name: 'SchemaFormNodes', inheritAttrs: false })

  defineProps<{ nodes: SchemaFormNode[] }>()

  const ctx = inject(SchemaFormInjectionKey)
  if (!ctx) throw new Error('SchemaFormNodes must be used inside SchemaForm.')
  const { testId, openSections, valueAt } = ctx
  const { t } = useTranslate({ schemaForm: en.schemaForm })

  const baseId = `schema-form-nodes-${useId()}`
  const descriptionId = (node: SchemaFormNode) =>
    node.description ? `${baseId}-${node.path}-description` : undefined

  const panelId = (node: SchemaFormNode) => `${baseId}-${node.path}-panel`
  const summaryId = (node: SchemaFormNode) => `${baseId}-${node.path}-summary`

  const toggleSection = (node: SchemaFormNode) => {
    if (openSections.has(node.path)) openSections.delete(node.path)
    else openSections.add(node.path)
  }

  const SUMMARY_SKIP = new Set([
    'fieldset',
    'section',
    'repeat',
    'map',
    'json',
    'list',
    'multiselect'
  ])

  const plainFields = (nodes: SchemaFormNode[]): SchemaFormNode[] =>
    nodes.flatMap((node) => (node.widget === 'row' ? plainFields(node.children) : [node]))

  const summaryOf = (node: SchemaFormNode): string =>
    plainFields(node.children)
      .filter((field) => !SUMMARY_SKIP.has(field.widget) && !field.writeOnly)
      .flatMap((field) => {
        const value = valueAt(field.path)
        if (typeof value === 'boolean')
          return [`${field.label}: ${t(value ? 'schemaForm.summaryOn' : 'schemaForm.summaryOff')}`]
        if (typeof value === 'number' || (typeof value === 'string' && value !== ''))
          return [`${field.label}: ${field.optionLabels[String(value)] ?? value}`]
        return []
      })
      .join(', ')

  const TRIGGER_CLASS =
    'group relative inline-flex min-h-6 items-center gap-(--spacing-2xs) rounded-(--shape-control) text-start focus-ring'

  const CHEVRON_CLASS =
    'az az-chevron-right text-body-xs text-(--text-muted) transition-[rotate,color] duration-fast-02 ease-productive-entrance ' +
    'group-hover:text-(--text-default) data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90 motion-reduce:transition-none'
</script>

<template>
  <template
    v-for="node in nodes"
    :key="node.path"
  >
    <FieldSet
      key="fieldset"
      v-if="node.widget === 'fieldset'"
      :data-path="node.path"
      :data-testid="`${testId}__set`"
      :aria-describedby="descriptionId(node)"
    >
      <FieldLegend>{{ node.label }}</FieldLegend>
      <FieldDescription
        v-if="node.description"
        :id="descriptionId(node)"
        >{{ node.description }}</FieldDescription
      >
      <FieldGroup>
        <SchemaFormNodes :nodes="node.children" />
      </FieldGroup>
    </FieldSet>
    <FieldSet
      key="section"
      v-else-if="node.widget === 'section' && !node.collapsed"
      :data-path="node.path"
      data-widget="section"
      :data-testid="`${testId}__section`"
      :aria-describedby="descriptionId(node)"
    >
      <FieldLegend>{{ node.label || t('schemaForm.advanced') }}</FieldLegend>
      <FieldDescription
        v-if="node.description"
        :id="descriptionId(node)"
        >{{ node.description }}</FieldDescription
      >
      <FieldGroup>
        <SchemaFormNodes :nodes="node.children" />
      </FieldGroup>
    </FieldSet>
    <FieldSet
      key="disclosure"
      v-else-if="node.widget === 'section'"
      :data-path="node.path"
      data-widget="section"
      :data-state="openSections.has(node.path) ? 'open' : 'closed'"
      :data-testid="`${testId}__section`"
      :aria-describedby="openSections.has(node.path) ? descriptionId(node) : undefined"
    >
      <FieldLegend>
        <button
          type="button"
          :aria-expanded="openSections.has(node.path) ? 'true' : 'false'"
          :aria-controls="panelId(node)"
          :aria-describedby="summaryOf(node) ? summaryId(node) : undefined"
          :data-testid="`${testId}__section-trigger`"
          :class="TRIGGER_CLASS"
          @click="toggleSection(node)"
        >
          <span
            class="flex size-4 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            <i
              :data-state="openSections.has(node.path) ? 'open' : 'closed'"
              :class="CHEVRON_CLASS"
            />
          </span>
          <span>{{ node.label || t('schemaForm.advanced') }}</span>
          <span
            aria-hidden="true"
            data-slot="touch-target"
            class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
          />
        </button>
      </FieldLegend>
      <FieldDescription
        v-if="summaryOf(node)"
        :id="summaryId(node)"
        :data-testid="`${testId}__section-summary`"
        >{{ summaryOf(node) }}</FieldDescription
      >
      <Transition
        enter-active-class="
          transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none *:transition-opacity *:duration-fast-02
          *:ease-productive-entrance *:motion-reduce:transition-none
        "
        enter-from-class="grid-rows-[0fr] *:opacity-0"
        enter-to-class="grid-rows-[1fr] *:opacity-100"
        leave-active-class="
          transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none *:transition-opacity *:duration-fast-02
          *:ease-productive-exit *:motion-reduce:transition-none
        "
        leave-from-class="grid-rows-[1fr] *:opacity-100"
        leave-to-class="grid-rows-[0fr] *:opacity-0"
      >
        <div
          v-if="openSections.has(node.path)"
          :id="panelId(node)"
          :data-testid="`${testId}__section-content`"
          :data-summary="summaryOf(node) ? '' : null"
          class="group/panel -mt-(--spacing-md) grid data-[summary]:-mt-(--spacing-sm)"
        >
          <div class="min-h-0 overflow-hidden">
            <div
              class="flex min-w-0 flex-col gap-(--spacing-md) group-data-[summary]/panel:pt-(--spacing-sm)"
            >
              <p
                v-if="node.description"
                :id="descriptionId(node)"
                class="m-0 text-label-sm text-(--text-muted)"
              >
                {{ node.description }}
              </p>
              <FieldGroup>
                <SchemaFormNodes :nodes="node.children" />
              </FieldGroup>
            </div>
          </div>
        </div>
      </Transition>
    </FieldSet>
    <div
      key="row"
      v-else-if="node.widget === 'row'"
      :data-path="node.path"
      data-widget="row"
      :data-testid="`${testId}__row`"
      class="grid min-w-0 grid-cols-1 items-start gap-(--spacing-lg) @sm/schema-form:auto-cols-fr @sm/schema-form:grid-flow-col @sm/schema-form:gap-x-(--spacing-md)"
    >
      <SchemaFormNodes :nodes="node.children" />
    </div>
    <SchemaFormCollection
      key="collection"
      v-else-if="node.widget === 'repeat' || node.widget === 'map'"
      :node="node"
    />
    <SchemaFormField
      v-else
      :node="node"
    />
  </template>
</template>
