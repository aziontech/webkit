<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Card from '@aziontech/ui/card'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, reactive } from 'vue'

  import type { RuleBehavior } from './edit-rule-builder.rule-behavior-data'
  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
  import {
    behaviorArgumentNote,
    behaviorArgumentText,
    behaviorLabel,
    behaviorsFor,
    isTerminalBehavior,
    type RuleCatalog
  } from './edit-rule-builder.rule-catalog'
  import { behaviorColumns } from './edit-rule-builder.rule-form'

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
  const behaviorsForPhase = computed(() => behaviorsFor(copy.value, props.phase))
  const behaviorQuery = reactive<Record<string, string>>({})
  const behaviorMatches = (id: string) => {
    const query = (behaviorQuery[id] ?? '').trim().toLowerCase()
    if (!query) return behaviorsForPhase.value
    return behaviorsForPhase.value.filter((option) => option.label.toLowerCase().includes(query))
  }
  const onBehaviorPanel = (id: string, isOpen: boolean) => {
    if (!isOpen) behaviorQuery[id] = ''
  }
  const optionsFor = (source: string) => props.catalog.behaviorOptions(source, props.phase)
  const optionLabelIn = (source: string, value: unknown) =>
    optionsFor(source).find((option) => option.value === value)?.label ?? ''
  const setBehaviorType = (index: number, type: string) => {
    const current = behaviors.value[index]
    if (!current || current.type === type) return
    behaviors.value[index] = { type, id: current.id }
  }
  const argumentMissing = (behavior: RuleBehavior, field: string) =>
    props.submitted && !String(behavior[field] ?? '').trim()
  const lastBehaviorEnds = computed(() =>
    isTerminalBehavior(behaviors.value[behaviors.value.length - 1]?.type)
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
          class="transition-[height] duration-moderate-02 ease-productive-entrance data-resizing:overflow-hidden motion-reduce:transition-none"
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
                  :display-value="(value) => behaviorLabel(copy, String(value))"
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
                <template
                  v-for="argument in [behaviorArgumentText(copy, item.type)]"
                  :key="item.type"
                >
                  <Input
                    key="input-1"
                    v-if="argument?.kind === 'text'"
                    v-model="item[argument.field]"
                    size="large"
                    class="w-full"
                    :aria-label="argument.label"
                    :placeholder="argument.placeholder"
                    :disabled="disabled"
                    required
                    :invalid="argumentMissing(item, argument.field)"
                  />
                  <div
                    v-else-if="argument?.kind === 'select'"
                    class="flex w-full flex-col gap-(--spacing-2xs)"
                  >
                    <Select
                      :options="optionsFor(argument.source)"
                      v-model="item[argument.field]"
                      size="large"
                      class="w-full"
                      :disabled="disabled"
                      :placeholder="argument.placeholder"
                      required
                      :invalid="argumentMissing(item, argument.field)"
                      :display-value="(value) => optionLabelIn(argument.source, value)"
                    >
                      <Select.Trigger :aria-label="argument.label" />
                      <Select.Content />
                    </Select>
                    <FieldDescription v-if="behaviorArgumentNote(copy, argument.source, phase)">
                      {{ behaviorArgumentNote(copy, argument.source, phase) }}
                    </FieldDescription>
                  </div>
                  <div
                    v-else-if="argument?.kind === 'group'"
                    class="flex w-full flex-col gap-(--spacing-xs)"
                  >
                    <Input
                      v-for="part in argument.fields"
                      :key="part.field"
                      v-model="item[part.field]"
                      size="large"
                      class="w-full"
                      :aria-label="part.label"
                      :placeholder="part.placeholder"
                      :disabled="disabled"
                      required
                      :invalid="argumentMissing(item, part.field)"
                    />
                  </div>
                  <Input
                    key="input-2"
                    v-else
                    model-value=""
                    size="large"
                    class="w-full"
                    :placeholder="copy.noArgument"
                    disabled
                  />
                </template>
              </template>
              <template
                v-if="lastBehaviorEnds"
                #info
              >
                {{ copy.endsRule(behaviorLabel(copy, behaviors.at(-1)?.type ?? '')) }}
              </template>
            </AttributeEditor>
          </div>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
