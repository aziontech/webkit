<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import type { DeployableEnvironment } from './edit-resource.use-deployable-settings'

  export interface DeployableEnvironmentSwitcherProps {
    /** The resource name in the trail. */
    name: string
    /** The environments the switcher lists; left out, the trail ends on the resource. */
    environments?: DeployableEnvironment[]
    /** Where the resources list links. */
    listHref?: string
    /** Where the resource itself links. */
    resourceHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableEnvironmentSwitcherProps>(), {
    environments: () => [],
    listHref: '/resources',
    resourceHref: '/resources/1020655',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }>()

  const environment = defineModel<string>('environment', { default: '' })
  const shownEnvironment = computed(() => environment.value || (props.environments[0]?.name ?? ''))
  const environmentQuery = ref('')
  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    if (!needle) return props.environments
    return props.environments.filter((option) => option.name.toLowerCase().includes(needle))
  })
</script>

<template>
  <ConsoleLayout.Breadcrumb
    :items="[
      { label: copy.breadcrumbResources, href: listHref },
      { label: name, href: resourceHref }
    ]"
  >
    <Select
      v-if="environments.length"
      :model-value="shownEnvironment"
      :display-value="(value) => String(value ?? '')"
      variant="ghost"
      size="small"
      @update:model-value="
        (value) => {
          environment = String(value)
        }
      "
      @update:open="
        (open) => {
          if (!open) environmentQuery = ''
        }
      "
    >
      <Select.Trigger :aria-label="copy.switchEnvironment" />
      <Select.Content
        :no-match="copy.environmentNoMatch(environmentQuery)"
        :action-label="copy.addEnvironment"
        action-icon="az az-circle-plus"
        @action="(event: MouseEvent | KeyboardEvent) => emit('add-environment', event)"
      >
        <template #search>
          <Input
            v-model="environmentQuery"
            size="small"
            :placeholder="copy.searchEnvironments"
            :aria-label="copy.searchEnvironments"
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
      </Select.Content>
    </Select>
  </ConsoleLayout.Breadcrumb>
</template>
