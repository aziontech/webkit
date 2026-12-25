<script setup lang="ts">
  import RadioGroup from '@aziontech/ui/radio-group'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import type { DeployDrawerEnvironment } from './create-deploy-drawer.types'

  export interface EnvironmentChoicesProps {
    /** The environments to go live in. */
    environments: DeployDrawerEnvironment[]
    /** The name of the radio group. */
    name: string
    /** What a target is called, naming the radio group; empty reads Environment. */
    label?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<EnvironmentChoicesProps>(), {
    label: '',
    labels: () => ({})
  })

  /** The environment it goes live in. */
  const environment = defineModel<string>({ required: true })

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))
</script>

<template>
  <RadioGroup
    v-model="environment"
    variant="card"
    :name="name"
    :aria-label="label || copy.environment"
  >
    <template
      v-for="entry in environments"
      :key="entry.name"
    >
      <RadioGroup.Item
        :value="entry.name"
        :description="entry.disabled ? '' : entry.description"
        :disabled="entry.disabled"
      >
        {{ entry.name }}
        <template
          v-if="entry.tag && !entry.disabled"
          #tag
        >
          <Tag
            :label="entry.tag"
            :severity="entry.tagSeverity ?? 'info'"
            size="small"
          />
        </template>
      </RadioGroup.Item>
      <p
        v-if="entry.disabled && entry.description"
        class="flex items-start gap-(--spacing-xs) px-(--spacing-sm) text-body-xs text-(--text-muted)"
      >
        <Tag
          v-if="entry.tag"
          :label="entry.tag"
          :severity="entry.tagSeverity ?? 'info'"
          size="small"
        />
        <span class="min-w-0 pt-px">{{ entry.description }}</span>
      </p>
    </template>
  </RadioGroup>
</template>
