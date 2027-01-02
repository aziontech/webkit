<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import InputGroup from '@aziontech/ui/input-group'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  /** How a pushed branch name is compared with the value. */
  export type BuildBranchRowMatch = 'is' | 'starts-with' | 'matches'

  export interface BuildBranchRowProps {
    /** The setting name; the branch field takes it as its accessible name. */
    title: string
    /** What a push to the matching branches does, in the click-open note beside the title. */
    hint?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<BuildBranchRowProps>(), {
    hint: '',
    labels: () => ({})
  })

  const branch = defineModel<string>({ default: '' })
  const match = defineModel<BuildBranchRowMatch>('match', { default: 'is' })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const matchOptions = computed<{ value: BuildBranchRowMatch; label: string }[]>(() => [
    { value: 'is', label: copy.value.branchIs },
    { value: 'starts-with', label: copy.value.branchStartsWith },
    { value: 'matches', label: copy.value.branchMatches }
  ])
</script>

<template>
  <SettingsRow
    :title="title"
    :hint="hint"
    variant="stacked"
  >
    <InputGroup
      size="large"
      class="w-full"
    >
      <InputGroup.Addon aria-hidden="true">
        <i class="az az-git-branch" />
      </InputGroup.Addon>
      <Select
        v-model="match"
        :options="matchOptions"
        size="large"
        :aria-label="copy.branchMatch(title)"
        class="max-w-44 shrink-0"
      >
        <Select.Trigger />
        <Select.Content />
      </Select>
      <Input
        v-model="branch"
        size="large"
        class="min-w-0 flex-1"
        :aria-label="title"
        :spellcheck="false"
        autocomplete="off"
      />
    </InputGroup>
  </SettingsRow>
</template>
