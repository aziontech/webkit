<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import MultiSelectContent from '@aziontech/ui/multi-select-content'
  import MultiSelectItem from '@aziontech/ui/multi-select-item'
  import MultiSelectRoot from '@aziontech/ui/multi-select-root'
  import MultiSelectTrigger from '@aziontech/ui/multi-select-trigger'
  import { computed, ref } from 'vue'

  const value = ref([])
  const search = ref('')
  const options = ref([
    { value: 'us-east-1', label: 'US East (us-east-1)' },
    { value: 'us-west-2', label: 'US West (us-west-2)' },
    { value: 'sa-east-1', label: 'South America (sa-east-1)' },
    { value: 'eu-central-1', label: 'Europe Central (eu-central-1)' }
  ])
  const filtered = computed(() => {
    const q = search.value.trim().toLowerCase()
    if (!q) return options.value
    return options.value.filter((o) => o.label.toLowerCase().includes(q))
  })
  const onCreate = () => {
    const label = search.value.trim()
    if (!label) return
    const next = { value: label.toLowerCase().replace(/\s+/g, '-'), label }
    options.value = [...options.value, next]
    value.value = [...value.value, next.value]
    search.value = ''
  }
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Regions</Field.Label>
    <MultiSelectRoot
      v-model="value"
      placeholder="Select regions"
    >
      <MultiSelectTrigger />
      <MultiSelectContent>
        <template #search>
          <Input
            v-model="search"
            size="small"
            placeholder="Search"
            aria-label="Search regions"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </template>
        <MultiSelectItem
          v-for="o in filtered"
          :key="o.value"
          :value="o.value"
          >{{ o.label }}</MultiSelectItem
        >
        <template #footer>
          <Button
            label="Add region"
            icon="az az-circle-plus"
            variant="ghost"
            size="small"
            class="w-full"
            @click="onCreate"
          />
        </template>
      </MultiSelectContent>
    </MultiSelectRoot>
  </Field>
</template>
