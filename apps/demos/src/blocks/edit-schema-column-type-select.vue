<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { columnTypes, filterTypes, glyphOf } from './edit-schema.column-types'
  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'

  const props = withDefaults(
    defineProps<{
      searchable?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { searchable: false, labels: () => ({}) }
  )

  const type = defineModel<string>('type', { required: true })
  const query = defineModel<string>('query', { default: '' })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const typeName = (value: string) => value

  const types = computed(() =>
    props.searchable ? filterTypes(copy.value, query.value) : columnTypes(copy.value)
  )
</script>

<template>
  <Select
    v-model="type"
    size="large"
    class="w-full"
    :display-value="typeName"
  >
    <Select.Trigger>
      <template #leading>
        <span
          class="shrink-0 text-label-code-sm text-(--text-muted)"
          aria-hidden="true"
          >{{ glyphOf(type) }}</span
        >
      </template>
    </Select.Trigger>
    <Select.Content>
      <template
        v-if="searchable"
        #search
      >
        <Input
          v-model="query"
          size="medium"
          class="w-full"
          :placeholder="copy.searchTypes"
          :aria-label="copy.searchTypes"
          @keydown.home.stop
          @keydown.end.stop
        />
      </template>
      <Select.Group :label="copy.dataTypes">
        <Select.Item
          v-for="item in types"
          :key="item.value"
          :value="item.value"
        >
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <span class="text-label-code-sm">{{ item.value }}</span>
            <span class="truncate text-body-xs text-(--text-muted)">{{ item.description }}</span>
          </span>
        </Select.Item>
      </Select.Group>
    </Select.Content>
  </Select>
</template>
