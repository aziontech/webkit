<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const value = ref(['email'])
  const channels = [
    { value: 'email', label: 'Email', icon: 'az az-mail' },
    { value: 'slack', label: 'Slack', icon: 'az az-slack' },
    { value: 'webhook', label: 'Webhook', icon: 'az az-webhook' },
    { value: 'sms', label: 'SMS', icon: 'az az-phone' }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Alert channels</Field.Label>
    <MultiSelect
      v-model="value"
      placeholder="Select channels"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content>
        <MultiSelect.Item
          v-for="channel in channels"
          :key="channel.value"
          :value="channel.value"
          :icon="channel.icon"
          >{{ channel.label }}</MultiSelect.Item
        >
      </MultiSelect.Content>
    </MultiSelect>
  </Field>
</template>
