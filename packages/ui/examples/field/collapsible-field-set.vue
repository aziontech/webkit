<script setup>
  import Field from '@aziontech/ui/field'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import { computed, ref } from 'vue'

  const open = ref(false)
  const timeout = ref(3000)
  const retries = ref('3')
  const debug = ref(false)

  const summary = computed(() =>
    [
      `Timeout ${timeout.value ?? 0} ms`,
      `${retries.value} ${retries.value === '1' ? 'retry' : 'retries'}`,
      `debug headers ${debug.value ? 'on' : 'off'}`
    ].join(', ')
  )
</script>

<template>
  <Field.Set
    v-model:open="open"
    collapsible
    class="max-w-(--container-sm)"
  >
    <Field.Legend>Advanced settings</Field.Legend>
    <Field.Description>{{ summary }}</Field.Description>
    <Field.Group>
      <Field>
        <Field.Label>Timeout (ms)</Field.Label>
        <NumberInput
          v-model="timeout"
          :min="100"
          :max="30000"
          :step="100"
        />
        <Field.Description>How long the function waits for its origin.</Field.Description>
      </Field>
      <Field>
        <Field.Label>Retries</Field.Label>
        <Select v-model="retries">
          <Select.Trigger />
          <Select.Content>
            <Select.Item
              v-for="count in ['0', '1', '3', '5']"
              :key="count"
              :value="count"
              >{{ count }}</Select.Item
            >
          </Select.Content>
        </Select>
      </Field>
      <Field orientation="horizontal">
        <Switch v-model="debug" />
        <Field.Content>
          <Field.Label>Debug headers</Field.Label>
          <Field.Description>Adds timing headers to every response.</Field.Description>
        </Field.Content>
      </Field>
    </Field.Group>
  </Field.Set>
</template>
