<script setup>
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import { computed, ref } from 'vue'

  const domains = ['example.com', 'app.example.com', 'api.example.com']
  const selected = ref(['example.com'])

  const allSelected = computed(() => selected.value.length === domains.length)
  const someSelected = computed(() => selected.value.length > 0 && !allSelected.value)

  const toggleAll = (next) => {
    selected.value = next ? [...domains] : []
  }
  const toggleDomain = (domain, next) => {
    selected.value = next
      ? [...selected.value, domain]
      : selected.value.filter((item) => item !== domain)
  }
</script>

<template>
  <Field.Group class="max-w-(--container-xs)">
    <Field orientation="horizontal">
      <Checkbox
        :model-value="allSelected"
        :indeterminate="someSelected"
        name="all-domains"
        @update:model-value="toggleAll"
      />
      <Field.Label>Select all domains</Field.Label>
    </Field>
    <div class="flex flex-col gap-(--spacing-sm) ps-(--spacing-lg)">
      <Field
        v-for="domain in domains"
        :key="domain"
        orientation="horizontal"
      >
        <Checkbox
          :model-value="selected.includes(domain)"
          :name="domain"
          @update:model-value="(next) => toggleDomain(domain, next)"
        />
        <Field.Label>{{ domain }}</Field.Label>
      </Field>
    </div>
  </Field.Group>
</template>
