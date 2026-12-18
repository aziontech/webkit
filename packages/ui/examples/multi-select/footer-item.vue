<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const value = ref([])
  const options = [
    { value: 'us-east-1', label: 'US East (us-east-1)' },
    { value: 'us-west-2', label: 'US West (us-west-2)' },
    { value: 'sa-east-1', label: 'South America (sa-east-1)' },
    { value: 'eu-central-1', label: 'Europe Central (eu-central-1)' },
    { value: 'eu-west-1', label: 'Europe West (eu-west-1)' },
    { value: 'eu-north-1', label: 'Europe North (eu-north-1)' },
    { value: 'ap-south-1', label: 'Asia Pacific South (ap-south-1)' },
    { value: 'ap-northeast-1', label: 'Asia Pacific Northeast (ap-northeast-1)' },
    { value: 'ap-southeast-2', label: 'Asia Pacific Southeast (ap-southeast-2)' },
    { value: 'ca-central-1', label: 'Canada Central (ca-central-1)' },
    { value: 'me-central-1', label: 'Middle East Central (me-central-1)' },
    { value: 'af-south-1', label: 'Africa South (af-south-1)' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-xs)">
    <Field>
      <Field.Label>Regions</Field.Label>
      <MultiSelect
        v-model="value"
        :options="options"
        placeholder="Select regions"
      >
        <MultiSelect.Trigger />
        <MultiSelect.Content action-label="Add region">
          <template #footer>
            <MultiSelect.Item value="archived">Include archived regions</MultiSelect.Item>
          </template>
        </MultiSelect.Content>
      </MultiSelect>
    </Field>
  </div>
</template>
