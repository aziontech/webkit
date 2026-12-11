<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  export interface BuildCommandRowProps {
    /** The setting name; the field takes it as its accessible name. */
    title: string
    /** What the command does, in the click-open note beside the title. */
    hint?: string
    /** The command the CLI runs while the setting is not overridden, shown in the empty field. */
    defaultCommand: string
  }

  withDefaults(defineProps<BuildCommandRowProps>(), {
    hint: ''
  })

  const command = defineModel<string>({ default: '' })
  const override = defineModel<boolean>('override', { default: false })
</script>

<template>
  <SettingsRow
    :title="title"
    :hint="hint"
    variant="stacked"
  >
    <div class="flex w-full min-w-0 items-center gap-(--spacing-sm)">
      <Input
        :model-value="override ? command : ''"
        size="large"
        class="min-w-0 flex-1"
        :aria-label="title"
        :placeholder="defaultCommand"
        :disabled="!override"
        :spellcheck="false"
        autocomplete="off"
        @update:model-value="command = $event"
      />
      <label
        class="flex shrink-0 cursor-pointer items-center gap-(--spacing-xs) text-label-sm text-(--text-default)"
      >
        Override
        <Switch
          v-model="override"
          :aria-label="`Override ${title.toLowerCase()}`"
        />
      </label>
    </div>
  </SettingsRow>
</template>
