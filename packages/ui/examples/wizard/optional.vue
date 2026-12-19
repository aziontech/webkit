<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import Wizard from '@aziontech/ui/wizard'
  import { ref } from 'vue'

  const step = ref(0)
  const name = ref('')
  const region = ref('')
  const logging = ref(true)

  const regions = [
    { value: 'north-america', label: 'North America' },
    { value: 'south-america', label: 'South America' },
    { value: 'europe', label: 'Europe' }
  ]
  const labelOf = (options, value) =>
    options.find((option) => option.value === value)?.label ?? 'Not set'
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
        title="Configure"
        description="Name the resource and choose where it runs."
      >
        <div class="flex flex-col gap-(--spacing-md)">
          <Field required>
            <Field.Label> Name </Field.Label>
            <Input v-model="name" />
          </Field>
          <Field>
            <Field.Label> Region </Field.Label>
            <Select
              v-model="region"
              placeholder="Choose a region"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in regions"
                  :key="String(option.value)"
                  :value="option.value"
                  :disabled="option.disabled"
                >
                  {{ option.label }}
                </Select.Item>
              </Select.Content>
            </Select>
          </Field>
        </div>
      </Wizard.Step>
      <Wizard.Step
        title="Settings"
        description="Fine-tune the defaults, or skip to keep them."
        optional
      >
        <Field orientation="horizontal">
          <Switch v-model="logging" />
          <Field.Content>
            <Field.Label> Enable logging </Field.Label>
            <Field.Description>
              Keep a record of every request this resource handles.
            </Field.Description>
          </Field.Content>
        </Field>
      </Wizard.Step>
      <Wizard.Step
        title="Review"
        description="Check every answer before creating."
      >
        <dl class="grid grid-cols-2 gap-(--spacing-xs) text-body-sm">
          <dt class="text-(--text-muted)">Name</dt>
          <dd class="text-(--text-default)">{{ name }}</dd>
          <dt class="text-(--text-muted)">Region</dt>
          <dd class="text-(--text-default)">{{ labelOf(regions, region) }}</dd>
          <dt class="text-(--text-muted)">Logging</dt>
          <dd class="text-(--text-default)">{{ logging ? 'On' : 'Off' }}</dd>
        </dl>
      </Wizard.Step>
    </Wizard>
  </div>
</template>
