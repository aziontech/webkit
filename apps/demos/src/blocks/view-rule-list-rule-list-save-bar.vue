<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'

  export interface RuleListSaveBarProps {
    /** How many moves and switches are not saved. */
    changeCount: number
    /** The save is in flight. */
    saving: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleListSaveBarProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    discard: [event: MouseEvent]
    review: [event: MouseEvent]
    shortcut: []
  }>()

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <SaveBar
    shortcut="meta+s"
    @save="emit('shortcut')"
  >
    {{ copy.unsavedChanges(changeCount) }}
    <template #actions>
      <Button
        type="button"
        :label="copy.discard"
        variant="outline"
        size="medium"
        :disabled="saving"
        @click="(event: MouseEvent) => emit('discard', event)"
      />
      <Button
        type="button"
        variant="primary"
        size="medium"
        :disabled="saving"
        @click="(event: MouseEvent) => emit('review', event)"
        :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
      >
        {{ copy.reviewChanges }}
        <span
          v-if="shortcutsEnabled"
          class="pointer-coarse:hidden"
          aria-hidden="true"
          data-testid="shortcut-hint"
        >
          <Kbd
            meta
            size="small"
            >S</Kbd
          >
        </span>
      </Button>
    </template>
  </SaveBar>
</template>
