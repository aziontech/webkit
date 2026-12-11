<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import InputGroup from '@aziontech/ui/input-group'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'

  /** How a pushed branch name is compared with the value. */
  export type BuildBranchRowMatch = 'is' | 'starts-with' | 'matches'

  export interface BuildBranchRowProps {
    /** The setting name; the branch field takes it as its accessible name. */
    title: string
    /** What a push to the matching branches does, in the click-open note beside the title. */
    hint?: string
  }

  withDefaults(defineProps<BuildBranchRowProps>(), {
    hint: ''
  })

  const branch = defineModel<string>({ default: '' })
  const match = defineModel<BuildBranchRowMatch>('match', { default: 'is' })

  const matchOptions: { value: BuildBranchRowMatch; label: string }[] = [
    { value: 'is', label: 'Branch is' },
    { value: 'starts-with', label: 'Branch starts with' },
    { value: 'matches', label: 'Branch matches' }
  ]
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
        :aria-label="`${title} match`"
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
