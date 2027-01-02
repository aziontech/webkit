<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Tag from '@aziontech/ui/tag'
  import { onRadioListFocusKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { computed, ref, useId } from 'vue'

  import type { CreateWizardPolicy } from './create-wizard.types'
  import { WIZARD_COPY, type WizardCopy } from './create-wizard.wizard-copy'

  export interface PolicyPickerStepProps {
    /** The create this choice opens, shown as the heading above the chooser. */
    title: string
    /** The policies the list can run in. */
    policies: CreateWizardPolicy[]
    /** The policy picked, empty for none. */
    choice: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<PolicyPickerStepProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A policy was picked, or Continue without a policy pressed (an empty value). */
    answer: [value: string]
    /** Create policy was pressed. */
    'create-policy': [event: MouseEvent]
  }>()

  const VISIBLE = 6

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))

  const titleId = useId()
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
  <section
    class="mx-auto flex w-full max-w-(--container-md) flex-col items-center gap-(--spacing-lg)"
    :aria-labelledby="titleId"
  >
    <header class="flex flex-col items-center gap-(--spacing-xs) text-center">
      <span
        class="flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
      >
        <i
          class="az az-shield text-body-lg leading-none text-(--text-default)"
          aria-hidden="true"
        />
      </span>
      <h1
        :id="titleId"
        class="text-heading-xs text-(--text-default)"
      >
        {{ title }}
      </h1>
      <p class="text-body-sm text-(--text-muted)">{{ copy.choosePolicy }}</p>
    </header>

    <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
      <Input
        v-model="query"
        size="large"
        class="w-full"
        :placeholder="copy.findPolicy"
        :aria-label="copy.findPolicy"
        role="searchbox"
        enterkeyhint="search"
        autocomplete="off"
        @keydown.enter.prevent="onSearchEnter"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>

      <div class="flex flex-col">
        <div
          class="flex flex-col"
          role="radiogroup"
          :aria-label="copy.policies"
        >
          <Item
            v-for="option in visible"
            :key="option.value"
            variant="option"
            clickable
            role="radio"
            :aria-checked="choice === option.value"
            :tabindex="
              radioListTabIndex(
                option.value,
                choice,
                visible.map((entry) => entry.value)
              )
            "
            @keydown="onRadioListFocusKeydown"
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
                class="az az-check text-body-sm leading-none text-(--text-default)"
                aria-hidden="true"
              />
            </Item.Actions>
          </Item>
        </div>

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
          {{ query.trim() ? copy.noPolicyMatch(query.trim()) : copy.noPolicies }}
        </p>

        <Item
          variant="option"
          clickable
          @click="(event: MouseEvent) => emit('create-policy', event)"
        >
          <Item.Media>
            <i
              class="az az-plus text-body-md leading-none text-(--text-muted)"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ copy.createPolicy }}</Item.Title>
          </Item.Content>
        </Item>
      </div>
    </div>

    <Button
      type="button"
      :label="copy.continueWithoutPolicy"
      variant="ghost"
      size="small"
      @click="skip"
    />
  </section>
</template>
