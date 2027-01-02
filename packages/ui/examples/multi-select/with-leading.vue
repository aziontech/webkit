<script setup>
  import Avatar from '@aziontech/ui/avatar'
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const value = ref([])
  const people = [
    { value: 'jane', label: 'Jane Doe' },
    { value: 'john', label: 'John Smith' },
    { value: 'alex', label: 'Alex Morgan' },
    { value: 'priya', label: 'Priya Patel' }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Reviewers</Field.Label>
    <MultiSelect
      v-model="value"
      placeholder="Select reviewers"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content>
        <MultiSelect.Item
          v-for="person in people"
          :key="person.value"
          :value="person.value"
        >
          <template #leading>
            <Avatar
              :label="person.label"
              variant="circle"
              size="small"
              aria-hidden="true"
            />
          </template>
          {{ person.label }}
        </MultiSelect.Item>
      </MultiSelect.Content>
    </MultiSelect>
  </Field>
</template>
