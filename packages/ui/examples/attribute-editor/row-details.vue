<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { computed, ref } from 'vue'

  const definition = [
    { key: 'path', label: 'Path', placeholder: '/login', required: true },
    { key: 'period', label: 'Limit' }
  ]

  const periods = [
    { value: 'second', label: 'Requests per second' },
    { value: 'minute', label: 'Requests per minute' }
  ]

  const limits = ref([
    { path: '/api/', period: 'second', rate: '50', burst: '100' },
    { path: '/login', period: 'minute', rate: '', burst: '' }
  ])

  const newItem = () => ({ path: '', period: 'second', rate: '', burst: '' })

  const isNumber = (value) => /^[1-9]\d*$/.test(value)

  const errors = computed(() =>
    limits.value.map((limit) => ({
      path: limit.path.trim() ? undefined : 'Enter the path to limit.',
      rate: isNumber(limit.rate) ? undefined : 'Enter a whole number of requests.',
      burst:
        limit.period === 'minute' || isNumber(limit.burst)
          ? undefined
          : 'Enter a whole number of requests.'
    }))
  )
</script>

<template>
  <AttributeEditor
    v-model:items="limits"
    :definition="definition"
    :new-item="newItem"
    :errors="errors"
    :min-items="1"
    add-button-label="Add limit"
    remove-button-label="Remove limit"
    aria-label="Rate limits"
  >
    <template #cell-period="{ value, update }">
      <Select
        :model-value="value"
        :options="periods"
        size="medium"
        @update:model-value="update"
      >
        <Select.Trigger />
        <Select.Content />
      </Select>
    </template>
    <template #row-details="{ item, errors: rowErrors, update }">
      <div class="grid grid-cols-1 gap-(--spacing-sm) @md/attribute-editor:grid-cols-2">
        <Field
          required
          :invalid="!!rowErrors.rate"
        >
          <Field.Label>Average rate</Field.Label>
          <Input
            :model-value="item.rate"
            inputmode="numeric"
            autocomplete="off"
            @update:model-value="(value) => update('rate', value)"
          />
          <Field.Error v-if="rowErrors.rate">{{ rowErrors.rate }}</Field.Error>
        </Field>
        <Field
          v-if="item.period === 'second'"
          required
          :invalid="!!rowErrors.burst"
        >
          <Field.Label>Burst size</Field.Label>
          <Input
            :model-value="item.burst"
            inputmode="numeric"
            autocomplete="off"
            @update:model-value="(value) => update('burst', value)"
          />
          <Field.Error v-if="rowErrors.burst">{{ rowErrors.burst }}</Field.Error>
        </Field>
      </div>
    </template>
  </AttributeEditor>
</template>
