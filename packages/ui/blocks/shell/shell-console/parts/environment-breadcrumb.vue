<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from '../console-copy'

  export interface EnvironmentBreadcrumbProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ConsoleCopy>
  }

  const props = withDefaults(defineProps<EnvironmentBreadcrumbProps>(), { labels: () => ({}) })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const applicationName = 'azion-site'

  const leadingCrumbs = computed(() => [
    { label: copy.value.pageTitle, href: '/applications' },
    { label: applicationName, href: `/applications/${applicationName}` }
  ])

  const environments = computed(() => [
    { name: 'Production', policy: copy.value.policySingle },
    { name: 'Preview', policy: copy.value.policyVersioned }
  ])
  const environment = ref('Production')
  const environmentQuery = ref('')

  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    if (!needle) return environments.value
    return environments.value.filter((entry) => entry.name.toLowerCase().includes(needle))
  })

  const environmentLabel = (value: string) => value

  const pickEnvironment = (value: string) => {
    if (value !== '__create-environment__') environment.value = value
  }

  const onEnvironmentOpen = (open: boolean) => {
    if (!open) environmentQuery.value = ''
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="leadingCrumbs">
    <Select
      :model-value="environment"
      :display-value="environmentLabel"
      variant="ghost"
      size="small"
      @update:model-value="pickEnvironment"
      @update:open="onEnvironmentOpen"
    >
      <Select.Trigger :aria-label="copy.switchEnvironment" />
      <Select.Content :no-match="copy.noEnvironments(environmentQuery)">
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
          :label="copy.environments"
        >
          <Select.Item
            v-for="entry in environmentMatches"
            :key="entry.name"
            :value="entry.name"
          >
            {{ entry.name }}
            <template #tag>
              <Tag
                :label="entry.policy"
                severity="neutral"
                size="small"
              />
            </template>
          </Select.Item>
        </Select.Group>
        <template #footer>
          <Select.Item
            value="__create-environment__"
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
