<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Wizard from '@aziontech/ui/wizard'
  import { ref } from 'vue'

  const step = ref(0)
  const region = ref('')
  const name = ref('')

  const regions = [
    { value: 'north-america', label: 'North America' },
    { value: 'south-america', label: 'South America' },
    { value: 'europe', label: 'Europe' }
  ]
  const labelOf = (value) => regions.find((option) => option.value === value)?.label ?? 'Not set'

  const pick = (value) => {
    region.value = value
    step.value = 1
  }
</script>

<template>
  <div class="h-160">
    <Wizard
      v-model="step"
      aria-label="Create resource"
      submit-label="Create"
    >
      <template #header>
        <PageHeader
          title="Create resource"
          description="Name it, choose where it runs, then review and create it."
        />
      </template>
      <Wizard.Step
        title="Region"
        description="Choose where the resource runs."
        type="choice"
      >
        <section
          class="mx-auto flex w-full max-w-(--container-md) flex-col gap-(--spacing-md)"
          aria-labelledby="choice-region-title"
        >
          <h1
            id="choice-region-title"
            class="text-center text-heading-xs text-(--text-default)"
          >
            Choose a region to continue
          </h1>
          <div
            role="radiogroup"
            aria-label="Regions"
            class="flex flex-col"
          >
            <Item
              v-for="option in regions"
              :key="option.value"
              variant="option"
              clickable
              role="radio"
              :aria-checked="region === option.value"
              @click="pick(option.value)"
            >
              <Item.Content>
                <Item.Title>{{ option.label }}</Item.Title>
              </Item.Content>
              <Item.Actions>
                <i
                  v-if="region === option.value"
                  class="az az-check text-body-sm leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </Item.Actions>
            </Item>
          </div>
        </section>
      </Wizard.Step>
      <Wizard.Step
        title="Configure"
        description="Name the resource."
      >
        <Field required>
          <Field.Label> Name </Field.Label>
          <Input v-model="name" />
        </Field>
      </Wizard.Step>
      <Wizard.Step
        title="Review"
        description="Check every answer before creating."
      >
        <dl class="grid grid-cols-2 gap-(--spacing-xs) text-body-sm">
          <dt class="text-(--text-muted)">Region</dt>
          <dd class="text-(--text-default)">{{ labelOf(region) }}</dd>
          <dt class="text-(--text-muted)">Name</dt>
          <dd class="text-(--text-default)">{{ name }}</dd>
        </dl>
      </Wizard.Step>
    </Wizard>
  </div>
</template>
