<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import type { RuleBuilderPhase } from '../edit-rule-builder.vue'

  const props = defineProps<{
    phases: RuleBuilderPhase[]
    editing: boolean
    disabled: boolean
    nameError: boolean
  }>()

  const name = defineModel<string>('name', { required: true })
  const description = defineModel<string>('description', { required: true })
  const phase = defineModel<string>('phase', { required: true })

  const lockedPhase = computed(() =>
    props.editing || props.phases.length < 2
      ? (props.phases.find((option) => option.value === phase.value) ?? props.phases[0])
      : null
  )
</script>

<template>
  <SettingsGroup
    label="General"
    hint="Names the rule in the list and in the deployment log."
  >
    <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <Field
        :disabled="disabled"
        required
        :invalid="nameError"
      >
        <Field.Label for="rule-name">Name</Field.Label>
        <Input
          id="rule-name"
          v-model="name"
          size="large"
          placeholder="My rule"
        />
        <Field.Error v-if="nameError">Name is required.</Field.Error>
      </Field>

      <Field :disabled="disabled">
        <Field.Label for="rule-description">Description</Field.Label>
        <Input
          id="rule-description"
          v-model="description"
          size="large"
          placeholder="Optional"
        />
        <Field.Description
          >For whoever reads this rule next. It never affects what the rule does.</Field.Description
        >
      </Field>
    </div>
  </SettingsGroup>

  <SettingsGroup
    label="Phase"
    hint="When the rule runs. Each phase is a separate program, and rules in different phases never interleave."
  >
    <Card :padded="false">
      <template #default>
        <div class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)">
          <Item
            v-if="lockedPhase"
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
            aria-label="Phase"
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
          <FieldDescription v-if="editing && phases.length > 1"
            >A rule’s phase is set when it is created. Create a rule in another phase to run these
            behaviors there.</FieldDescription
          >
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
