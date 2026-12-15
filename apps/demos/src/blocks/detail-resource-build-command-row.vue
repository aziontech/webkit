<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed, useId } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface BuildCommandRowProps {
    /** The setting name; the field takes it as its accessible name. */
    title: string
    /** What the command does, in the click-open note beside the title. */
    hint?: string
    /** The command the CLI runs while the setting is not overridden, shown in the empty field. */
    defaultCommand: string
    /** The accessible name of the Override switch, such as Override the build command. */
    overrideLabel: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<BuildCommandRowProps>(), {
    hint: '',
    labels: () => ({})
  })

  const command = defineModel<string>({ default: '' })
  const override = defineModel<boolean>('override', { default: false })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const switchId = useId()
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
      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <label
          :for="switchId"
          class="cursor-pointer text-label-sm text-(--text-default)"
        >
          {{ copy.override }}
        </label>
        <Switch
          :id="switchId"
          v-model="override"
          :aria-label="overrideLabel"
        />
      </div>
    </div>
  </SettingsRow>
</template>
