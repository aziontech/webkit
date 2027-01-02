<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
  import type { RuleBuilderPhase } from './edit-rule-builder.vue'

  const props = withDefaults(
    defineProps<{
      phases: RuleBuilderPhase[]
      editing: boolean
      disabled: boolean
      nameError: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<RuleBuilderCopy>
    }>(),
    { labels: () => ({}) }
  )

  const name = defineModel<string>('name', { required: true })
  const description = defineModel<string>('description', { required: true })
  const phase = defineModel<string>('phase', { required: true })

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const lockedPhase = computed(() =>
    props.editing || props.phases.length < 2
      ? (props.phases.find((option) => option.value === phase.value) ?? props.phases[0])
      : null
  )
</script>

<template>
  <SettingsGroup
    :label="copy.generalLabel"
    :hint="copy.generalHint"
  >
    <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Field
        :disabled="disabled"
        required
        :invalid="nameError"
      >
        <Field.Label for="rule-name">{{ copy.nameLabel }}</Field.Label>
        <Input
          id="rule-name"
          v-model="name"
          size="large"
          :placeholder="copy.namePlaceholder"
        />
        <Field.Error v-if="nameError">{{ copy.nameRequired }}</Field.Error>
      </Field>

      <Field :disabled="disabled">
        <Field.Label for="rule-description">{{ copy.descriptionLabel }}</Field.Label>
        <Input
          id="rule-description"
          v-model="description"
          size="large"
          :placeholder="copy.descriptionPlaceholder"
        />
        <Field.Description>{{ copy.descriptionHelp }}</Field.Description>
      </Field>
    </div>
  </SettingsGroup>

  <SettingsGroup
    v-if="phases.length"
    :label="copy.phaseLabel"
    :hint="copy.phaseHint"
  >
    <Card :padded="false">
      <template #default>
        <div class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)">
          <Item
            v-if="lockedPhase"
            variant="inline"
            data-testid="edit-rule-builder__phase"
          >
            <Item.Content>
              <Item.Title>{{ lockedPhase.label }}</Item.Title>
              <Item.Description>{{ lockedPhase.description }}</Item.Description>
            </Item.Content>
          </Item>
          <RadioGroup
            v-else
            v-model="phase"
            variant="card"
            name="rule-phase"
            :aria-label="copy.phaseLabel"
            :disabled="disabled"
          >
            <RadioGroup.Item
              v-for="option in phases"
              :key="option.value"
              :value="option.value"
              :description="option.description"
              >{{ option.label }}</RadioGroup.Item
            >
          </RadioGroup>
          <FieldDescription v-if="editing && phases.length > 1">{{
            copy.phaseLocked
          }}</FieldDescription>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
