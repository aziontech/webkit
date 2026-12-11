<script setup>
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { ref } from 'vue'

  const value = ref('')
  const options = [
    { value: 'heart', label: 'With icon', icon: 'az az-heart' },
    { value: 'leading', label: 'With leading slot', leadingIcon: 'az az-star' },
    { value: 'tag', label: 'With tag', tag: 'Label' }
  ]
</script>

<template>
  <div class="w-[280px]">
    <Select
      aria-label="Option"
      v-model="value"
      placeholder="Select an option"
    >
      <Select.Trigger />
      <Select.Content>
        <Select.Item
          v-for="o in options"
          :key="o.value"
          :value="o.value"
          :icon="o.icon"
        >
          <template
            v-if="o.leadingIcon"
            #leading
          >
            <i
              :class="o.leadingIcon"
              aria-hidden="true"
            />
          </template>
          {{ o.label }}
          <template
            v-if="o.tag"
            #tag
          >
            <Tag
              :label="o.tag"
              severity="info"
              size="small"
            />
          </template>
        </Select.Item>
      </Select.Content>
    </Select>
  </div>
</template>
