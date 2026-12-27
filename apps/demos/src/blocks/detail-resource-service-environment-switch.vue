<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  /** One environment the switch lists. */
  export interface ServiceEnvironmentOption {
    /** The environment name. */
    name: string
    /** Its deployment policy, shown as a tag. */
    policy: string
  }

  export interface ServiceEnvironmentSwitchProps {
    /** The environments the menu lists. */
    environments?: ServiceEnvironmentOption[]
    /** The service name, the last crumb before the environment. */
    service: string
    /** Where the Services crumb links. */
    listHref?: string
    /** Where the service crumb links; empty, the crumb is text. */
    serviceHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceEnvironmentSwitchProps>(), {
    environments: () => [],
    listHref: '/services',
    serviceHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Add environment was picked at the foot of the menu. */
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }>()

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const environmentQuery = ref('')
  const environmentMatches = computed(() => {
    const needle = environmentQuery.value.trim().toLowerCase()
    if (!needle) return props.environments
    return props.environments.filter((option) => option.name.toLowerCase().includes(needle))
  })
</script>

<template>
  <ConsoleLayout.Breadcrumb
    :items="[
      { label: copy.breadcrumbServices, href: listHref },
      { label: service, href: serviceHref || undefined }
    ]"
  >
    <Select
      :model-value="environment"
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
      </Select.Content>
    </Select>
  </ConsoleLayout.Breadcrumb>
</template>
