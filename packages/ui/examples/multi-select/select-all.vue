<script setup>
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { computed, ref } from 'vue'

  const products = [
    { value: 'applications', label: 'Applications' },
    { value: 'functions', label: 'Functions' },
    { value: 'firewall', label: 'Firewall' },
    { value: 'object-storage', label: 'Object Storage' },
    { value: 'sql-database', label: 'SQL Database' },
    { value: 'edge-dns', label: 'Edge DNS' },
    { value: 'real-time-metrics', label: 'Real-Time Metrics' }
  ]
  const value = ref(['applications', 'functions'])

  const allSelected = computed(() => value.value.length === products.length)
  const someSelected = computed(() => value.value.length > 0 && !allSelected.value)

  const toggleAll = (checked) => {
    value.value = checked ? products.map((permission) => permission.value) : []
  }
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Products</Field.Label>
    <MultiSelect
      v-model="value"
      :options="products"
      :display-value="(selected) => `${selected.length} of ${products.length} products`"
      placeholder="Select products"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content>
        <template #search>
          <div class="flex h-(--height-row-md) w-full items-center px-(--spacing-xs)">
            <Field orientation="horizontal">
              <Checkbox
                :model-value="allSelected"
                :indeterminate="someSelected"
                name="all-products"
                @update:model-value="toggleAll"
              />
              <Field.Label>Select all</Field.Label>
            </Field>
          </div>
        </template>
      </MultiSelect.Content>
    </MultiSelect>
  </Field>
</template>
