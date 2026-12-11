<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'
  import { serviceEnvironments as environments } from './resource-detail.sample'

  export interface ServiceEnvironmentSwitchProps {
    /** The service name, the last crumb before the environment. */
    service: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceEnvironmentSwitchProps>(), { labels: () => ({}) })

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const environmentQuery = ref('')
  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    if (!needle) return environments
    return environments.filter((option) => option.name.toLowerCase().includes(needle))
  })
</script>

<template>
  <ConsoleLayout.Breadcrumb
    :items="[
      { label: copy.breadcrumbServices, href: '/services' },
      { label: service, href: '/services/1020655' }
    ]"
  >
    <Select
      :model-value="environment"
      :display-value="(value) => String(value ?? '')"
      variant="ghost"
      size="small"
      @update:model-value="
        (value) => {
          if (value !== '__add-environment__') environment = String(value)
        }
      "
      @update:open="
        (open) => {
          if (!open) environmentQuery = ''
        }
      "
    >
      <Select.Trigger :aria-label="copy.switchEnvironment" />
      <Select.Content :no-match="copy.environmentNoMatch(environmentQuery)">
        <template #search>
          <Input
            v-model="environmentQuery"
            size="small"
            :placeholder="copy.searchEnvironments"
            :aria-label="copy.searchEnvironments"
            @keydown.home.stop
            @keydown.end.stop
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </template>
        <Select.Group
          v-if="environmentMatches.length"
          :label="copy.environmentsGroup"
        >
          <Select.Item
            v-for="option in environmentMatches"
            :key="option.name"
            :value="option.name"
          >
            {{ option.name }}
            <template #tag>
              <Tag
                :label="option.policy"
                severity="neutral"
                size="small"
              />
            </template>
          </Select.Item>
        </Select.Group>
        <template #footer>
          <Select.Item
            value="__add-environment__"
            class="w-full"
          >
            <span class="flex items-center gap-(--spacing-xs)">
              <i
                class="az az-circle-plus"
                aria-hidden="true"
              />
              {{ copy.addEnvironment }}
            </span>
          </Select.Item>
        </template>
      </Select.Content>
    </Select>
  </ConsoleLayout.Breadcrumb>
</template>
