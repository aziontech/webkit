<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Select from '@aziontech/ui/select'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'

  import { workloadEnvironments } from '../lib/workloads'

  export interface WorkloadCrumbProps {
    /** The workload name, the crumb before the environment. */
    name: string
  }

  defineProps<WorkloadCrumbProps>()

  const environment = defineModel<string>('environment', { required: true })

  const ADD = '__add-environment__'

  const onPick = (value: unknown) => {
    if (value !== ADD) {
      environment.value = String(value)
      return
    }
    toast.info('Adding an environment is not part of this demo.', { closable: true })
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb
    :items="[
      { label: 'Workloads', href: '/app/workloads' },
      { label: name, href: `/app/workloads/${name}` }
    ]"
  >
    <Select
      :model-value="environment"
      :display-value="(value) => String(value ?? '')"
      variant="ghost"
      size="small"
      @update:model-value="onPick"
    >
      <Select.Trigger aria-label="Switch environment" />
      <Select.Content>
        <Select.Group label="Environments">
          <Select.Item
            v-for="option in workloadEnvironments"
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
            :value="ADD"
            class="w-full"
          >
            <span class="flex items-center gap-(--spacing-xs)">
              <i
                class="az az-circle-plus"
                aria-hidden="true"
              />
              Add environment
            </span>
          </Select.Item>
        </template>
      </Select.Content>
    </Select>
  </ConsoleLayout.Breadcrumb>
</template>
