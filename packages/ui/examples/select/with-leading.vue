<script setup>
  import Avatar from '@aziontech/ui/avatar'
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('')
  const people = [
    { value: 'jane', label: 'Jane Doe' },
    { value: 'john', label: 'John Smith' },
    { value: 'alex', label: 'Alex Morgan' },
    { value: 'priya', label: 'Priya Patel' }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Owner</Field.Label>
    <Select
      v-model="value"
      placeholder="Select an owner"
    >
      <Select.Trigger />
      <Select.Content>
        <Select.Item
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
        </Select.Item>
      </Select.Content>
    </Select>
  </Field>
</template>
