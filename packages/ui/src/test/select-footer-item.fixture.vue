<script setup lang="ts">
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const origin = ref('')
</script>

<template>
  <Select v-model="origin">
    <Select.Trigger
      aria-label="Origin"
      placeholder="Select an origin"
    />
    <Select.Content>
      <Select.Item value="primary">Primary origin</Select.Item>
      <template #footer>
        <Select.Item
          value="create"
          icon="az az-circle-plus"
          class="w-full"
        >
          Create origin
        </Select.Item>
      </template>
    </Select.Content>
  </Select>
</template>
