<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, reactive } from 'vue'

  import type { RuleBehavior } from './edit-rule-builder.rule-behavior-data'
  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
  import { behaviorArgumentNote, type RuleCatalog } from './edit-rule-builder.rule-catalog'
  import { behaviorColumns, fieldInvalid } from './edit-rule-builder.rule-form'
  import type { RuleBuilderBehaviorField } from './edit-rule-builder.vue'
  import RuleBehaviorField from './edit-rule-builder-rule-behavior-field.vue'

  const props = withDefaults(
    defineProps<{
      phase: string
      disabled: boolean
      submitted: boolean
      newItem: () => RuleBehavior
      catalog: RuleCatalog
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<RuleBuilderCopy>
    }>(),
    { labels: () => ({}) }
  )

  const behaviors = defineModel<RuleBehavior[]>('behaviors', { required: true })

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const columns = computed(() => behaviorColumns(copy.value))
  const behaviorsForPhase = computed(() => props.catalog.behaviorsFor(props.phase))
  const behaviorQuery = reactive<Record<string, string>>({})
  const behaviorMatches = (id: string) => {
    const query = (behaviorQuery[id] ?? '').trim().toLowerCase()
    if (!query) return behaviorsForPhase.value
    return behaviorsForPhase.value.filter((option) => option.label.toLowerCase().includes(query))
  }
  const onBehaviorPanel = (id: string, isOpen: boolean) => {
    if (!isOpen) behaviorQuery[id] = ''
  }
  const optionsFor = (field: RuleBuilderBehaviorField) =>
    props.catalog.fieldOptions(field, props.phase)
  const noteFor = (item: RuleBehavior) =>
    behaviorArgumentNote(copy.value, props.catalog.fieldsOf(item)[0]?.source ?? '', props.phase)
  const setBehaviorType = (index: number, type: string) => {
    const current = behaviors.value[index]
    if (!current || current.type === type) return
    behaviors.value[index] = { ...props.catalog.startOf(type), id: current.id }
  }
  const invalidIn = (behavior: RuleBehavior, field: RuleBuilderBehaviorField) =>
    props.submitted && fieldInvalid(field, behavior[field.field])
  const lastBehaviorEnds = computed(() =>
    props.catalog.endsRule(behaviors.value[behaviors.value.length - 1]?.type)
  )
</script>

<template>
  <SettingsGroup
    :label="copy.behaviorsLabel"
    :hint="copy.behaviorsHint"
  >
    <Card :padded="false">
      <template #default>
        <div
          class="transition-all duration-moderate-02 ease-productive-entrance data-resizing:overflow-hidden motion-reduce:transition-none"
        >
          <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
            <div class="flex items-center gap-(--spacing-xs)">
              <span class="text-overline-sm text-(--text-muted)">{{ copy.then }}</span>
              <span class="h-px flex-1 bg-(--border-default)" />
            </div>

            <AttributeEditor
              v-model:items="behaviors"
              :definition="columns"
              :new-item="newItem"
              :limit="10"
              :min-items="1"
              :add-disabled="lastBehaviorEnds"
              :disabled="disabled"
              reorderable
              size="large"
              :add-button-label="copy.addBehavior"
              :remove-button-label="copy.removeBehavior"
              :aria-label="copy.behaviorsLabel"
            >
              <template #cell-type="{ item, index }">
                <Select
                  :model-value="item.type"
                  size="large"
                  class="w-full"
                  :disabled="disabled"
                  :display-value="(value) => catalog.labelOf(String(value))"
                  @update:model-value="setBehaviorType(index, $event)"
                  @update:open="onBehaviorPanel(item.id, $event)"
                >
                  <Select.Trigger />
                  <Select.Content>
                    <template #search>
                      <Input
                        v-model="behaviorQuery[item.id]"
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
                      v-for="option in behaviorMatches(item.id)"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </Select.Item>
                    <p
                      v-if="!behaviorMatches(item.id).length"
                      class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
                    >
                      {{ copy.behaviorNoMatch(behaviorQuery[item.id] ?? '') }}
                    </p>
                  </Select.Content>
                </Select>
              </template>
              <template #cell-argument="{ item }">
                <RuleBehaviorField
                  v-if="catalog.fieldsOf(item)[0]"
                  :key="item.type"
                  v-model="item[catalog.fieldsOf(item)[0]!.field]"
                  :field="catalog.fieldsOf(item)[0]!"
                  :options="optionsFor(catalog.fieldsOf(item)[0]!)"
                  :disabled="disabled"
                  :invalid="invalidIn(item, catalog.fieldsOf(item)[0]!)"
                />
                <Input
                  v-else
                  key="no-argument"
                  model-value=""
                  size="large"
                  class="w-full"
                  :placeholder="copy.noArgument"
                  disabled
                />
              </template>
              <template #row-details="{ item, update }">
                <div
                  v-if="catalog.fieldsOf(item).length > 1 || noteFor(item)"
                  class="grid min-w-0 grid-cols-1 gap-(--spacing-sm) @md/attribute-editor:grid-cols-2"
                >
                  <Field
                    v-for="field in catalog.fieldsOf(item).slice(1)"
                    :key="field.field"
                    :disabled="disabled"
                    :required="!field.optional"
                    :invalid="invalidIn(item, field)"
                  >
                    <Field.Label :for="`${item.id}-${field.field}`">{{ field.label }}</Field.Label>
                    <RuleBehaviorField
                      :id="`${item.id}-${field.field}`"
                      :model-value="item[field.field]"
                      :field="field"
                      :options="optionsFor(field)"
                      :disabled="disabled"
                      :invalid="invalidIn(item, field)"
                      @update:model-value="(value) => update(field.field, value)"
                    />
                  </Field>
                  <FieldDescription v-if="noteFor(item)">{{ noteFor(item) }}</FieldDescription>
                </div>
              </template>
              <template
                v-if="lastBehaviorEnds"
                #info
              >
                {{ copy.endsRule(catalog.labelOf(behaviors.at(-1)?.type ?? '')) }}
              </template>
            </AttributeEditor>
          </div>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
