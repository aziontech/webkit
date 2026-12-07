<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { computed, ref } from 'vue'

  const value = ref('')
  const open = ref(false)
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
    value.value = next.value
    search.value = ''
    open.value = false
  }
</script>

<template>
  <div class="w-full max-w-(--container-xs)">
    <Field>
      <Field.Label>Region</Field.Label>
      <Select
        v-model="value"
        v-model:open="open"
        placeholder="Select a region"
      >
        <Select.Trigger />
        <Select.Content>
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
          <Select.Item
            v-for="o in filtered"
            :key="o.value"
            :value="o.value"
            >{{ o.label }}</Select.Item
          >
          <template #footer>
            <Button
              label="Add region"
              icon="az az-circle-plus"
              variant="ghost"
              size="small"
              class="w-full"
              :disabled="!search.trim()"
              disabled-reason="Type the new region's name in the search first."
              @click="onCreate"
            />
          </template>
        </Select.Content>
      </Select>
    </Field>
  </div>
</template>
