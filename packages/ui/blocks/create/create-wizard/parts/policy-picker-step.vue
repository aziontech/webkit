<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Tag from '@aziontech/ui/tag'
  import { onRadioListKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { computed, ref } from 'vue'

  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'
  import type { CreateWizardPolicy } from '../types'

  export interface PolicyPickerStepProps {
    /** The policies the list can run in. */
    policies: CreateWizardPolicy[]
    /** The policy picked, empty for none. */
    choice: string
    /** Next was pressed with no answer: the step says to pick one. */
    missing?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<PolicyPickerStepProps>(), {
    missing: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A policy was picked, or Continue without a policy pressed (an empty value). */
    answer: [value: string]
  }>()

  const VISIBLE = 5

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))

  const query = ref('')

  const matches = computed(() => {
    const term = query.value.trim().toLowerCase()
    if (!term) return props.policies
    return props.policies.filter((option) =>
      [option.label, option.description].some((field) => field.toLowerCase().includes(term))
    )
  })
  const visible = computed(() => {
    const head = matches.value.slice(0, VISIBLE)
    if (!props.choice || head.some((option) => option.value === props.choice)) return head
    const picked = matches.value.find((option) => option.value === props.choice)
    return picked ? [picked, ...head.slice(0, VISIBLE - 1)] : head
  })
  const hidden = computed(() => Math.max(0, matches.value.length - visible.value.length))

  const choose = (option: CreateWizardPolicy) => emit('answer', option.value)

  const skip = () => emit('answer', '')

  const onSearchEnter = () => {
    const [first] = matches.value
    if (first) choose(first)
  }
</script>

<template>
  <section class="flex w-full flex-col gap-(--spacing-lg)">
    <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
      <Input
        v-model="query"
        size="large"
        class="w-full"
        :placeholder="copy.searchPolicies"
        :aria-label="copy.searchPolicies"
        autocomplete="off"
        @keydown.enter.prevent="onSearchEnter"
      />

      <div
        class="flex flex-col"
        role="radiogroup"
        :aria-label="copy.policies"
      >
        <Item
          v-for="option in visible"
          :key="option.value"
          size="small"
          clickable
          role="radio"
          @keydown="onRadioListKeydown"
          :aria-checked="choice === option.value"
          :tabindex="
            radioListTabIndex(
              option.value,
              choice,
              visible.map((entry) => entry.value)
            )
          "
          @click="choose(option)"
        >
          <Item.Media>
            <i
              class="az az-shield text-body-md leading-none text-(--text-muted)"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ option.label }}</Item.Title>
          </Item.Content>
          <Item.Actions>
            <Tag
              v-if="!option.ready"
              :label="copy.moduleOffTag"
              severity="warning"
              size="small"
            />
            <i
              v-if="choice === option.value"
              class="az az-circle-on text-body-sm leading-none text-(--text-default)"
              aria-hidden="true"
            />
            <i
              v-else
              class="az az-circle text-body-sm leading-none text-(--text-muted)"
              aria-hidden="true"
            />
          </Item.Actions>
        </Item>

        <p
          v-if="hidden"
          class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
        >
          {{ copy.morePolicies(hidden) }}
        </p>
        <p
          v-else-if="!matches.length"
          class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
        >
          {{ copy.noPolicyMatch(query.trim()) }}
        </p>
      </div>
      <FieldError v-if="missing">{{ copy.policyMissing }}</FieldError>
    </div>

    <div class="flex flex-col items-start gap-(--spacing-2xs)">
      <Button
        type="button"
        :label="copy.createPolicy"
        variant="ghost"
        size="small"
      />
      <Button
        type="button"
        :label="copy.continueWithoutPolicy"
        variant="ghost"
        size="small"
        @click="skip"
      />
    </div>
  </section>
</template>
